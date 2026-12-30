/// <reference path="./runtime.d.ts" />
/* Cracktro micro-simulators: computational models that run in dedicated Web Workers and publish state to slides.
 *
 * One ES module serves both sides of a strict gRPC-style contract (cracktro.sim.v1.Simulator, see sim.proto):
 *   - Window (slide authors):  CracktroSim.create(), CracktroSim.attach(slide, ...), CracktroSim.diagnostics().
 *   - Worker (simulator authors): CracktroSim.simulator({ service, types, state, init, step, publicState, ... }).
 * The window side never runs simulation code: it only spawns workers, sends typed RPCs and delivers snapshots.
 * Transport: correlated envelopes over postMessage with deadlines, cancellation, gRPC status codes and credit-based
 * server streaming (WatchState). Every frame is JSON text and payloads use the proto3 JSON mapping (no binary
 * encoding); they are validated against message descriptors on both sides. No dependencies.
 *
 * Browser: window.CracktroSim (load after runtime.js as a module). Worker: this same file, started by
 * create() as a module worker; it imports the slide's same-origin .js model before serving RPCs.
 * Cracktro never runs inline code: no function models, Blob or data: workers, eval or code strings.
 * Node: ESM (tests and tools; see ../sim.mjs). Types: CracktroDeck.Sim in runtime.d.ts.
 * Authoring guide: simulator.md beside this skill (skills/cracktro/simulator.md in the Cracktro repository).
 */
const CracktroSim = (function (root) {
  "use strict";

  const now = () => (typeof performance === "object" && performance && performance.now ? performance.now() : Date.now());
  /**
   * User Timing measure ("cracktro-sim …") from `start` to now: shows up in the DevTools Performance panel (main
   * thread and the worker's own track) and in performance.getEntriesByType("measure"). Only called when instrumented.
   * @param {string} name @param {number} start @param {any} [detail]
   */
  const perfMeasure = (name, start, detail) => {
    if (typeof performance !== "object" || !performance || typeof performance.measure !== "function") return;
    try { performance.measure(`cracktro-sim ${name}`, { start, end: now(), detail }); } catch { /* older engines: no options form */ }
  };

  // Node callers resolve model filenames against their own installed runtime.
  const SELF_URL = root.location ? import.meta.url : "";
  const WORKER_PREFIX = "cracktro-sim:";

  // ---------- status codes (canonical gRPC) ----------
  const CODES = ["OK", "CANCELLED", "UNKNOWN", "INVALID_ARGUMENT", "DEADLINE_EXCEEDED", "NOT_FOUND", "ALREADY_EXISTS",
    "PERMISSION_DENIED", "RESOURCE_EXHAUSTED", "FAILED_PRECONDITION", "ABORTED", "OUT_OF_RANGE", "UNIMPLEMENTED",
    "INTERNAL", "UNAVAILABLE", "DATA_LOSS", "UNAUTHENTICATED"];
  /** @type {Record<string, number>} */
  const Code = {};
  CODES.forEach((name, i) => (Code[name] = i));

  class SimError extends Error {
    /** @param {number} code @param {string} message @param {any} [details] */
    constructor(code, message, details) {
      super(message);
      this.name = "SimError";
      this.code = code;
      this.codeName = CODES[code] || "UNKNOWN";
      if (details !== undefined) this.details = details;
    }
  }
  const fail = (/** @type {string} */ name, /** @type {string} */ message, /** @type {any} */ details = undefined) => new SimError(Code[name], message, details);
  /** @param {any} e @returns {{ code: number, message: string, details?: any }} */
  const toStatus = e => e instanceof SimError || (e && typeof e.code === "number" && e.name === "SimError")
    ? { code: e.code, message: e.message, ...(e.details !== undefined ? { details: e.details } : {}) }
    : { code: Code.INTERNAL, message: String((e && e.message) || e) };
  const fromStatus = (/** @type {{ code: number, message: string, details?: any }} */ s) => new SimError(s.code, s.message, s.details);

  // ---------- message descriptors ----------
  // A schema is { package, enums: { Name: ["ZERO", ...] }, messages: { Name: { field: [number, type, label?] } } }.
  // Types: double float int32 uint32 int64 uint64 bool string bytes, an enum or message name (package-local), or
  // "google.protobuf.Any" (a domain message chosen by context). Labels: "repeated" or "optional". JS field names are
  // lowerCamelCase (proto3 JSON names); generated .proto uses snake_case.
  const SCALARS = new Set(["double", "float", "int32", "uint32", "int64", "uint64", "bool", "string", "bytes"]);
  const ANY = "google.protobuf.Any";
  const TYPED = { double: root.Float64Array, float: root.Float32Array, int32: root.Int32Array, uint32: root.Uint32Array };

  /** @param {any} schema */
  function compile(schema) {
    const enums = schema.enums || {}, messages = schema.messages || {};
    for (const [name, values] of Object.entries(enums)) {
      if (!Array.isArray(values) || !values.length || values.some(v => typeof v !== "string" || !/^[A-Z][A-Z0-9_]*$/.test(v)))
        throw fail("INVALID_ARGUMENT", `enum ${name}: values must be UPPER_SNAKE names`);
    }
    for (const [name, fields] of Object.entries(messages)) {
      if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) throw fail("INVALID_ARGUMENT", `message ${name}: use PascalCase`);
      const numbers = new Set();
      for (const [field, spec] of Object.entries(fields)) {
        if (!Array.isArray(spec)) throw fail("INVALID_ARGUMENT", `${name}.${field}: expected [number, type, label?]`);
        const [n, type, label] = spec;
        if (!/^[a-z][A-Za-z0-9]*$/.test(field)) throw fail("INVALID_ARGUMENT", `${name}.${field}: use lowerCamelCase`);
        if (!Number.isInteger(n) || n < 1 || n > 536870911 || (n >= 19000 && n <= 19999) || numbers.has(n))
          throw fail("INVALID_ARGUMENT", `${name}.${field}: invalid or duplicate field number ${n}`);
        numbers.add(n);
        if (!SCALARS.has(type) && type !== ANY && !enums[type] && !messages[type])
          throw fail("INVALID_ARGUMENT", `${name}.${field}: unknown type ${type}`);
        if (label !== undefined && label !== "repeated" && label !== "optional")
          throw fail("INVALID_ARGUMENT", `${name}.${field}: unknown label ${label}`);
      }
    }
    return { package: schema.package || "", enums, messages };
  }

  const defaultOf = (/** @type {any} */ s, /** @type {string} */ type) =>
    type === "string" ? "" : type === "bool" ? false : type === "bytes" ? new Uint8Array(0) : s.enums[type] ? s.enums[type][0] : 0;

  /**
   * Strictly checks `value` against message `type` and returns a normalized copy with proto3 defaults filled in.
   * `any` maps "Message.field" to the domain message type carried by a google.protobuf.Any field.
   * @param {any} s @param {string} type @param {any} value @param {Record<string, [any, string]>} [any] @param {string} [path]
   */
  function coerce(s, type, value, any, path = type) {
    const fields = s.messages[type];
    if (!fields) throw fail("INTERNAL", `${path}: unknown message type ${type}`);
    if (value === undefined || value === null) value = {};
    if (typeof value !== "object" || Array.isArray(value) || ArrayBuffer.isView(value))
      throw fail("INVALID_ARGUMENT", `${path}: expected ${type} object`);
    for (const key of Object.keys(value))
      if (!(key in fields) && value[key] !== undefined) throw fail("INVALID_ARGUMENT", `${path}: unknown field "${key}" in ${type}`);
    /** @type {any} */
    const out = {};
    for (const [field, [, ftype, label]] of Object.entries(fields)) {
      const v = value[field], at = `${path}.${field}`;
      if (label === "repeated") {
        if (v === undefined) out[field] = [];
        else if (TYPED[ftype] && v instanceof TYPED[ftype]) out[field] = v;
        else if (!Array.isArray(v)) throw fail("INVALID_ARGUMENT", `${at}: expected repeated ${ftype}`);
        else out[field] = v.map((x, i) => coerceOne(s, ftype, x, any, `${at}[${i}]`, type, field));
      } else if (v === undefined) {
        if (label !== "optional" && !s.messages[ftype] && ftype !== ANY) out[field] = defaultOf(s, ftype);
      } else out[field] = coerceOne(s, ftype, v, any, at, type, field);
    }
    return out;
  }
  /** @param {any} s @param {string} t @param {any} v @param {any} any @param {string} at @param {string} owner @param {string} field */
  function coerceOne(s, t, v, any, at, owner, field) {
    const bad = (/** @type {string} */ what) => { throw fail("INVALID_ARGUMENT", `${at}: expected ${what}`); };
    switch (t) {
      case "double": case "float": return typeof v === "number" ? v : bad(t);
      case "int32": return Number.isInteger(v) && v >= -2147483648 && v <= 2147483647 ? v : bad("int32");
      case "uint32": return Number.isInteger(v) && v >= 0 && v <= 4294967295 ? v : bad("uint32");
      case "int64": return Number.isSafeInteger(v) ? v : bad("int64 (a safe integer)");
      case "uint64": return Number.isSafeInteger(v) && v >= 0 ? v : bad("uint64 (a non-negative safe integer)");
      case "bool": return typeof v === "boolean" ? v : bad("bool");
      case "string": return typeof v === "string" ? v : bad("string");
      case "bytes": return v instanceof Uint8Array ? v : v instanceof ArrayBuffer ? new Uint8Array(v) : bad("bytes (Uint8Array)");
      case ANY: {
        const target = any && any[`${owner}.${field}`];
        if (!target) throw fail("INVALID_ARGUMENT", `${at}: no type is registered for this Any field`);
        // "*": a domain message whose schema is not known yet on this side (checked by the worker, which owns it)
        if (target[1] === "*") return v && typeof v === "object" && !Array.isArray(v) && !ArrayBuffer.isView(v) ? v : bad("message object");
        return coerce(target[0], target[1], v, any, at);
      }
    }
    if (s.enums[t]) return typeof v === "string" && s.enums[t].includes(v) ? v : bad(`${t} (one of ${s.enums[t].join(", ")})`);
    return coerce(s, t, v, any, at);
  }

  // ---------- proto3 JSON mapping: the only wire format ----------
  // Every frame is JSON text. Payloads use the canonical proto3 JSON mapping (what gRPC JSON transcoding uses):
  // lowerCamelCase field names, enums by name, 64-bit integers as decimal strings, bytes as base64, non-finite
  // doubles as "NaN"/"Infinity"/"-Infinity", google.protobuf.Any as { "@type": url, ...fields }.
  const typeUrl = (/** @type {any} */ s, /** @type {string} */ t) => `type.googleapis.com/${s.package ? s.package + "." : ""}${t}`;
  const b64 = (/** @type {Uint8Array} */ u8) => {
    let str = "";
    for (let i = 0; i < u8.length; i += 0x8000) str += String.fromCharCode.apply(null, /** @type {any} */ (u8.subarray(i, i + 0x8000)));
    return btoa(str);
  };
  const unb64 = (/** @type {string} */ str) => {
    const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/")), u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return u8;
  };
  const numOut = (/** @type {number} */ v) => Number.isFinite(v) ? v : Number.isNaN(v) ? "NaN" : v > 0 ? "Infinity" : "-Infinity";
  /** JSON-safe copy of a domain payload whose message type is not known on this side yet (checked by the receiver). @param {any} v @returns {any} */
  const plainJson = v => v instanceof Uint8Array ? b64(v)
    : ArrayBuffer.isView(v) ? Array.from(/** @type {any} */ (v), numOut)
    : Array.isArray(v) ? v.map(plainJson)
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, plainJson(x)]))
    : typeof v === "number" ? numOut(v) : v;

  /**
   * Renders a coerced message in the proto3 JSON mapping.
   * @param {any} s @param {string} type @param {any} value @param {Record<string, [any, string]>} [any] @returns {any}
   */
  function toJson(s, type, value, any) {
    /** @type {any} */
    const out = {};
    for (const [field, [, t, label]] of Object.entries(s.messages[type])) {
      const v = value[field];
      if (v === undefined) continue;
      out[field] = label === "repeated" ? Array.from(v, x => jsonOne(s, t, x, any, type, field)) : jsonOne(s, t, v, any, type, field);
    }
    return out;
  }
  /** @param {any} s @param {string} t @param {any} v @param {any} any @param {string} owner @param {string} field @returns {any} */
  function jsonOne(s, t, v, any, owner, field) {
    if (t === "double" || t === "float") return numOut(v);
    if (t === "int64" || t === "uint64") return String(v);
    if (t === "bytes") return b64(v);
    if (t === ANY) {
      const target = any && any[`${owner}.${field}`];
      if (!target || target[1] === "*") return plainJson(v);
      return { "@type": typeUrl(target[0], target[1]), ...toJson(target[0], target[1], v, any) };
    }
    if (s.messages[t]) return toJson(s, t, v, any);
    return v;
  }
  /**
   * Parses a proto3 JSON message strictly (unknown fields, wrong types and a mismatched Any "@type" are
   * INVALID_ARGUMENT) and returns the coerced value. An Any without "@type" is read as the expected type.
   * @param {any} s @param {string} type @param {any} json @param {Record<string, [any, string]>} [any]
   */
  const fromJson = (s, type, json, any) => coerce(s, type, parseMsg(s, type, json, any, type), any);
  /** @param {any} s @param {string} type @param {any} json @param {any} any @param {string} path @returns {any} */
  function parseMsg(s, type, json, any, path) {
    const fields = s.messages[type];
    if (!fields) throw fail("INTERNAL", `${path}: unknown message type ${type}`);
    if (json === undefined || json === null) return {};
    if (typeof json !== "object" || Array.isArray(json)) throw fail("INVALID_ARGUMENT", `${path}: expected ${type} JSON object`);
    /** @type {any} */
    const out = {};
    for (const [key, v] of Object.entries(json)) {
      const f = fields[key];
      if (!f) throw fail("INVALID_ARGUMENT", `${path}: unknown field "${key}" in ${type}`);
      if (v === null) continue;
      const [, t, label] = f, at = `${path}.${key}`;
      if (label !== "repeated") out[key] = parseOne(s, t, v, any, at, type, key);
      else if (!Array.isArray(v)) throw fail("INVALID_ARGUMENT", `${at}: expected repeated ${t} (JSON array)`);
      else out[key] = v.map((x, i) => parseOne(s, t, x, any, `${at}[${i}]`, type, key));
    }
    return out;
  }
  /** @param {any} s @param {string} t @param {any} v @param {any} any @param {string} at @param {string} owner @param {string} field @returns {any} */
  function parseOne(s, t, v, any, at, owner, field) {
    const bad = (/** @type {string} */ what) => { throw fail("INVALID_ARGUMENT", `${at}: expected ${what} (proto3 JSON)`); };
    switch (t) {
      case "double": case "float":
        if (typeof v === "number") return v;
        if (v === "NaN") return NaN;
        if (v === "Infinity") return Infinity;
        if (v === "-Infinity") return -Infinity;
        return typeof v === "string" && v.trim() !== "" && Number.isFinite(+v) ? +v : bad(t);
      case "int32": case "uint32": case "int64": case "uint64": {
        if (typeof v !== "string") return v;
        if (!/^-?\d+$/.test(v) || !Number.isSafeInteger(+v)) bad(`${t} (a safe integer)`);
        return +v;
      }
      case "bytes": return typeof v === "string" ? unb64(v) : bad("bytes (base64 string)");
      case ANY: {
        const target = any && any[`${owner}.${field}`];
        if (!target) throw fail("INVALID_ARGUMENT", `${at}: no type is registered for this Any field`);
        if (target[1] === "*") return v;
        if (!v || typeof v !== "object" || Array.isArray(v)) bad("google.protobuf.Any object");
        const { "@type": url, ...rest } = v, expected = typeUrl(target[0], target[1]);
        if (url !== undefined && url !== expected) throw fail("INVALID_ARGUMENT", `${at}: expected @type ${expected}, got ${url}`);
        return parseMsg(target[0], target[1], rest, any, at);
      }
    }
    if (s.enums[t]) return typeof v === "number" && Number.isInteger(v) && s.enums[t][v] ? s.enums[t][v] : v;
    if (s.messages[t]) return parseMsg(s, t, v, any, at);
    return v;
  }

  // ---------- the cracktro.sim.v1 contract (mirrors sim.proto; a test keeps them identical) ----------
  const STATUS = ["STATUS_UNSPECIFIED", "CREATED", "INITIALIZING", "READY", "RUNNING", "PAUSED", "COMPLETED", "CANCELLED", "FAILED", "DISPOSED"];
  const CONTRACT = compile({
    package: "cracktro.sim.v1",
    enums: {
      Status: STATUS,
      Model: ["MODEL_UNSPECIFIED", "FIXED_STEP", "DISCRETE_EVENT", "EVENT_DRIVEN", "MONTE_CARLO"],
      Delivery: ["DELIVERY_UNSPECIFIED", "COALESCE", "QUEUE"],
      InputKind: ["INPUT_KIND_UNSPECIFIED", "RANGE", "TOGGLE", "CHOICE", "TRIGGER"],
    },
    messages: {
      Position: { time: [1, "double"], step: [2, "uint64"] },
      Capabilities: {
        model: [1, "Model"], backwardSeek: [2, "bool"], checkpointing: [3, "bool"], deterministic: [4, "bool"],
        replay: [5, "bool"], maxSpeed: [6, "double"], dt: [7, "double", "optional"],
      },
      MethodDescriptor: { name: [1, "string"], requestType: [2, "string"], responseType: [3, "string"] },
      InputDescriptor: {
        name: [1, "string"], label: [2, "string"], kind: [3, "InputKind"], min: [4, "double"], max: [5, "double"], step: [6, "double"],
        defaultValue: [7, "double"], unit: [8, "string"], help: [9, "string"], choices: [10, "string", "repeated"],
        control: [11, "string"],
      },
      InitializeRequest: { instanceId: [1, "string"], config: [2, ANY], seed: [3, "uint32", "optional"], recordLimit: [4, "uint32"], marks: [5, "bool"] },
      InitializeResponse: {
        runId: [1, "string"], service: [2, "string"], capabilities: [3, "Capabilities"], position: [4, "Position"],
        status: [5, "Status"], methods: [6, "MethodDescriptor", "repeated"], seed: [7, "uint32"], speed: [8, "double"], initMs: [9, "double"],
        descriptor: [10, "string"], stateType: [11, "string"], configType: [12, "string"],
        inputType: [13, "string"], inputs: [14, "InputDescriptor", "repeated"],
      },
      StartRequest: {}, PauseRequest: {}, ResumeRequest: {}, DisposeRequest: {},
      ResetRequest: { config: [1, ANY], seed: [2, "uint32", "optional"], reseed: [3, "bool"] },
      StepRequest: { count: [1, "uint32"] },
      SeekRequest: { time: [1, "double", "optional"], step: [2, "uint64", "optional"] },
      SeekResponse: {
        reached: [1, "Position"], exact: [2, "bool"], reproducible: [3, "bool"], reason: [4, "string"],
        status: [5, "Status"], runId: [6, "string"],
      },
      SetSpeedRequest: { speed: [1, "double"] },
      CancelRequest: { reason: [1, "string"] },
      ControlResponse: { status: [1, "Status"], position: [2, "Position"], runId: [3, "string"], speed: [4, "double"] },
      InputRequest: { input: [1, ANY] },
      InputResponse: { applied: [1, ANY], status: [2, "Status"], position: [3, "Position"], runId: [4, "string"] },
      WatchStateRequest: { delivery: [1, "Delivery"], window: [2, "uint32"], maxQueue: [3, "uint32"], maxRateHz: [4, "double"] },
      StateSnapshot: {
        instanceId: [1, "string"], runId: [2, "string"], sequence: [3, "uint64"], position: [4, "Position"], status: [5, "Status"],
        state: [6, ANY], coalesced: [7, "uint32"], dropped: [8, "uint32"], computeMs: [9, "double"], error: [10, "string"],
        inputs: [11, ANY],
      },
      InspectRequest: { recording: [1, "bool"] },
      WatcherStats: {
        inFlight: [1, "uint32"], pending: [2, "uint32"], sent: [3, "uint64"], coalesced: [4, "uint64"], dropped: [5, "uint64"],
      },
      RecordEntry: { at: [1, "double"], kind: [2, "string"], method: [3, "string"], sequence: [4, "uint64"], position: [5, "Position"], detail: [6, "string"] },
      InspectResponse: {
        status: [1, "Status"], position: [2, "Position"], runId: [3, "string"], speed: [4, "double"], computeMs: [5, "double"],
        steps: [6, "uint64"], checkpoints: [7, "uint32"], watchers: [8, "WatcherStats", "repeated"], recording: [9, "RecordEntry", "repeated"],
        recordLimit: [10, "uint32"],
      },
    },
  });
  const SERVICE = "cracktro.sim.v1.Simulator";
  /** Base RPCs: name -> [request, response, server streaming]. */
  const METHODS = {
    Initialize: ["InitializeRequest", "InitializeResponse"], Start: ["StartRequest", "ControlResponse"],
    Pause: ["PauseRequest", "ControlResponse"], Resume: ["ResumeRequest", "ControlResponse"], Reset: ["ResetRequest", "ControlResponse"],
    Step: ["StepRequest", "ControlResponse"], Seek: ["SeekRequest", "SeekResponse"], SetSpeed: ["SetSpeedRequest", "ControlResponse"],
    Cancel: ["CancelRequest", "ControlResponse"], Dispose: ["DisposeRequest", "ControlResponse"],
    WatchState: ["WatchStateRequest", "StateSnapshot", true], Inspect: ["InspectRequest", "InspectResponse"],
    Input: ["InputRequest", "InputResponse"],
  };

  const snake = (/** @type {string} */ s) => s.replace(/[A-Z]/g, c => "_" + c.toLowerCase());
  /**
   * Renders a schema (and optional service) as a proto3 file: the descriptor is the source of truth, the .proto is the
   * reviewable contract. `service` is { name, methods: { Name: [request, response, stream?] } }.
   * @param {any} schema @param {{ name: string, methods: Record<string, any[]> }} [service] @param {string[]} [imports]
   */
  function toProto(schema, service, imports = []) {
    const s = compile(schema), lines = ["syntax = \"proto3\";", "", `package ${s.package};`, ""];
    const usesAny = Object.values(s.messages).some(f => Object.values(f).some(([, t]) => t === ANY));
    const all = [...(usesAny ? ["google/protobuf/any.proto"] : []), ...imports];
    if (all.length) lines.push(...all.map(i => `import "${i}";`), "");
    if (service) {
      lines.push(`service ${service.name} {`);
      for (const [name, [req, res, stream]] of Object.entries(service.methods))
        lines.push(`  rpc ${name}(${req}) returns (${stream ? "stream " : ""}${res});`);
      lines.push("}", "");
    }
    for (const [name, values] of Object.entries(s.enums)) {
      lines.push(`enum ${name} {`, ...values.map((v, i) => `  ${v} = ${i};`), "}", "");
    }
    for (const [name, fields] of Object.entries(s.messages)) {
      const body = Object.entries(fields).map(([f, [n, t, label]]) => `  ${label ? label + " " : ""}${t} ${snake(f)} = ${n};`);
      lines.push(body.length ? `message ${name} {` : `message ${name} {}`, ...(body.length ? [...body, "}"] : []), "");
    }
    return lines.join("\n").replace(/\n+$/, "\n");
  }

  // ---------- cancellation ----------
  class CancelToken {
    /** @param {CancelToken[]} [parents] */
    constructor(parents = []) {
      this.cancelled = false;
      /** @type {SimError | null} */
      this.reason = null;
      /** @type {Set<(e: SimError) => void>} */
      this.handlers = new Set();
      this.unlink = parents.map(p => p.onCancel(e => this.cancel(e)));
    }
    /** @param {SimError | string} [reason] */
    cancel(reason = "cancelled") {
      if (this.cancelled) return;
      this.cancelled = true;
      this.reason = reason instanceof SimError ? reason : fail("CANCELLED", String(reason));
      for (const fn of [...this.handlers]) try { fn(this.reason); } catch { /* handlers must not break cancellation */ }
      this.handlers.clear();
    }
    /** @param {(e: SimError) => void} fn @returns {() => void} */
    onCancel(fn) {
      if (this.cancelled) { fn(/** @type {SimError} */ (this.reason)); return () => {}; }
      this.handlers.add(fn);
      return () => this.handlers.delete(fn);
    }
    throwIfCancelled() { if (this.cancelled) throw this.reason; }
    release() { for (const u of this.unlink) u(); this.handlers.clear(); }
  }

  // A macrotask yield that lets queued messages (Cancel, Dispose, deadlines) run between computation slices.
  const yieldTask = (() => {
    if (typeof root.setImmediate === "function") return () => new Promise(r => root.setImmediate(r));
    if (typeof root.MessageChannel === "function") {
      const ch = new root.MessageChannel(), queue = /** @type {(() => void)[]} */ ([]);
      ch.port1.onmessage = () => { const r = queue.shift(); if (r) r(); };
      return () => new Promise(r => { queue.push(/** @type {() => void} */ (r)); ch.port2.postMessage(0); });
    }
    return () => new Promise(r => setTimeout(r, 0));
  })();

  // ---------- transport: correlated JSON frames over a MessagePort-like endpoint ----------
  // Every frame is a JSON text string { "cs": 1, "k": kind, "id": n, ... }; payloads `p` are proto3 JSON.
  //   call   { m: "/pkg.Service/Method", t: timeoutMs, p }  request (HEADERS + DATA)        client -> server
  //   msg    { p }                    one streamed response message                        server -> client
  //   end    { p?, s: status }        unary response (p) or stream trailer (grpc-status)   server -> client
  //   cancel {}                       client cancels call id (RST_STREAM)                  client -> server
  //   ack    { n }                    stream credit (WINDOW_UPDATE)                        client -> server
  //   fatal  { s }                    worker-level failure                                 server -> client
  //   ready  {}                       the worker is listening                              server -> client
  //   load   { file }                 first frame: the model file the worker imports       client -> server
  const frame = (/** @type {any} */ env) => JSON.stringify({ cs: 1, ...env });
  /** @param {any} d @returns {any} */
  const parseFrame = d => {
    if (typeof d !== "string" || !d.startsWith('{"cs":1')) return null;
    try { const m = JSON.parse(d); return m && m.cs === 1 && typeof m.k === "string" ? m : null; } catch { return null; }
  };

  /**
   * Serves typed RPCs on an endpoint ({ post(frame), listen(fn) }) that carries JSON text frames.
   * `resolveMethod(path)` returns { request, response, stream, schema, any, handler } or null.
   * @param {{ post: (m: string) => void, listen: (fn: (m: any) => void) => () => void }} endpoint
   * @param {(path: string) => any} resolveMethod
   */
  function serve(endpoint, resolveMethod) {
    /** @type {Map<number, { token: CancelToken, stream?: any }>} */
    const calls = new Map();
    const post = (/** @type {any} */ msg) => endpoint.post(frame(msg));
    const finish = (/** @type {number} */ id, /** @type {any} */ status, /** @type {any} */ payload) => {
      const call = calls.get(id);
      if (!call) return;
      calls.delete(id);
      call.token.release();
      post(payload === undefined ? { k: "end", id, s: status } : { k: "end", id, s: status, p: payload });
    };
    const unlisten = endpoint.listen(async (/** @type {any} */ raw) => {
      const msg = parseFrame(raw);
      if (!msg) return;
      const { id } = msg;
      if (msg.k === "cancel") { calls.get(id)?.token.cancel(fail("CANCELLED", "call cancelled by client")); return; }
      if (msg.k === "ack") { calls.get(id)?.stream?.ack(msg.n || 1); return; }
      if (msg.k !== "call" || typeof id !== "number" || calls.has(id)) return;
      const token = new CancelToken();
      calls.set(id, { token });
      /** @type {any} */
      let timer;
      if (msg.t > 0) timer = setTimeout(() => token.cancel(fail("DEADLINE_EXCEEDED", `deadline of ${msg.t}ms exceeded`)), msg.t);
      const done = (/** @type {any} */ status, /** @type {any} */ payload = undefined) => {
        clearTimeout(timer);
        finish(id, status, payload);
      };
      const m = resolveMethod(msg.m);
      if (!m) return done({ code: Code.UNIMPLEMENTED, message: `unknown method ${msg.m}` });
      let request;
      try {
        request = fromJson(m.schema, m.request, msg.p, m.any);
      } catch (e) { return done(toStatus(e)); }
      const pack = (/** @type {any} */ value) => toJson(m.schema, m.response, coerce(m.schema, m.response, value, m.any), m.any);
      try {
        if (m.stream) {
          const stream = {
            /** @param {any} value */
            send(value) {
              if (!calls.has(id)) return false;
              post({ k: "msg", id, p: pack(value) });
              return true;
            },
            /** @param {number} n */
            ack(n) { this.onAck?.(n); },
            /** @type {((n: number) => void) | undefined} */
            onAck: undefined,
            end(/** @type {any} */ status = { code: Code.OK, message: "" }) { done(status); },
          };
          /** @type {any} */ (calls.get(id)).stream = stream;
          token.onCancel(e => { done(toStatus(e)); });
          await m.handler(request, { token, deadline: msg.t, stream, id });
        } else {
          const result = await m.handler(request, { token, deadline: msg.t, id });
          token.throwIfCancelled();
          done({ code: Code.OK, message: "" }, pack(result));
        }
      } catch (e) {
        done(toStatus(token.cancelled && !(e instanceof SimError && e.code !== Code.CANCELLED) ? token.reason : e));
      }
    });
    return {
      calls,
      fatal(/** @type {any} */ e) { post({ k: "fatal", id: 0, s: toStatus(e) }); },
      close() { unlisten(); for (const c of calls.values()) c.token.cancel(); calls.clear(); },
    };
  }

  /**
   * Client half of the transport. `types(path)` resolves { schema, request, response, any, stream }.
   * @param {{ post: (m: string) => void, listen: (fn: (m: any) => void) => () => void }} endpoint
   */
  function channel(endpoint, { onStale = (/** @type {any} */ _m) => {}, onFatal = (/** @type {any} */ _e) => {} } = {}) {
    let serial = 0, closed = /** @type {SimError | null} */ (null);
    /** @type {Map<number, any>} */
    const pending = new Map();
    const unlisten = endpoint.listen((/** @type {any} */ raw) => {
      const msg = parseFrame(raw);
      if (!msg) return;
      if (msg.k === "fatal") { onFatal(fromStatus(msg.s)); return; }
      const call = pending.get(msg.id);
      if (!call) { if (msg.k === "msg") onStale(msg); return; }
      try {
        if (msg.k === "msg" && call.stream) {
          call.onMessage(fromJson(call.m.schema, call.m.response, msg.p, call.m.any), raw.length);
          // Credit is returned from a later task so timers and input interleave with a busy stream (a synchronous
          // ack lets the next snapshot arrive inside the same message drain and starve everything else).
          const id = msg.id;
          setTimeout(() => { if (pending.has(id)) endpoint.post(frame({ k: "ack", id, n: 1 })); }, 0);
        } else if (msg.k === "end") {
          pending.delete(msg.id);
          clearTimeout(call.timer);
          call.unlink?.();
          if (msg.s.code !== Code.OK) call.reject(fromStatus(msg.s));
          else if (call.stream) call.resolve(undefined);
          else call.resolve(fromJson(call.m.schema, call.m.response, msg.p, call.m.any));
        }
      } catch (e) {
        // A response that breaks the contract fails the call (INTERNAL) instead of reaching the slide.
        pending.delete(msg.id);
        clearTimeout(call.timer);
        endpoint.post(frame({ k: "cancel", id: msg.id }));
        call.reject(e instanceof SimError ? fail("INTERNAL", `invalid response from simulator: ${e.message}`) : e);
      }
    });
    /**
     * @param {string} path @param {any} m @param {any} request
     * @param {{ timeout?: number, signal?: AbortSignal, onMessage?: (v: any, chars: number) => void }} [opts]
     */
    function call(path, m, request, opts = {}) {
      if (closed) return Promise.reject(closed);
      let payload;
      try { payload = toJson(m.schema, m.request, coerce(m.schema, m.request, request, m.any), m.any); } catch (e) { return Promise.reject(e); }
      const id = ++serial;
      return new Promise((resolve, reject) => {
        const entry = { m, resolve, reject, stream: !!m.stream, onMessage: opts.onMessage, timer: /** @type {any} */ (undefined), unlink: /** @type {any} */ (undefined) };
        pending.set(id, entry);
        const abort = (/** @type {SimError} */ e) => {
          if (!pending.has(id)) return;
          pending.delete(id);
          clearTimeout(entry.timer);
          entry.unlink?.();
          if (!closed) endpoint.post(frame({ k: "cancel", id }));
          reject(e);
        };
        const timeout = opts.timeout ?? 0;
        if (timeout > 0) entry.timer = setTimeout(() => abort(fail("DEADLINE_EXCEEDED", `${path}: deadline of ${timeout}ms exceeded`)), timeout);
        if (opts.signal) {
          if (opts.signal.aborted) return abort(fail("CANCELLED", `${path}: aborted`));
          const on = () => abort(fail("CANCELLED", `${path}: aborted`));
          opts.signal.addEventListener("abort", on, { once: true });
          entry.unlink = () => opts.signal?.removeEventListener("abort", on);
        }
        /** @type {any} */ (entry).abort = abort;
        endpoint.post(frame({ k: "call", id, m: path, t: timeout > 0 ? timeout : 0, p: payload }));
      });
    }
    return {
      call,
      pending,
      /** Rejects every pending call (worker failure or disposal); later calls fail with the same status. @param {SimError} e */
      close(e) {
        if (closed) return;
        closed = e;
        unlisten();
        for (const c of pending.values()) { clearTimeout(c.timer); c.unlink?.(); c.reject(e); }
        pending.clear();
      },
    };
  }

  // ---------- seeded randomness ----------
  /** mulberry32: a small, fast seeded PRNG for reproducible runs. @param {number} seed */
  const prng = seed => {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    // The generator position is part of a checkpoint, so restored runs draw the same numbers again.
    Object.defineProperty(next, "state", { get: () => a, set: v => { a = v >>> 0; } });
    return /** @type {(() => number) & { state: number }} */ (next);
  };
  const randomSeed = () => (Math.random() * 4294967296) >>> 0;
  const newId = (/** @type {string} */ prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

  /** Shared wire shape; validate the active variant once, not in the sampling loop.
   * @type {Record<string, CracktroDeck.Sim.Field>} */
  const distributionType = {
    kind: [1, "string"], value: [2, "double", "optional"], min: [3, "double", "optional"],
    max: [4, "double", "optional"], rate: [5, "double", "optional"], mean: [6, "double", "optional"],
    sd: [7, "double", "optional"], mode: [8, "double", "optional"], p: [9, "double", "optional"],
  };
  const invalidStat = message => { throw fail("INVALID_ARGUMENT", message); };
  const operators = new Map([
    ["add", (x, y) => x + y], ["sub", (x, y) => x - y],
    ["mul", (x, y) => x * y], ["div", (x, y) => x / y],
    ["min", Math.min], ["max", Math.max],
  ]);
  function operator(op) {
    const fn = operators.get(op);
    if (!fn) throw fail("INVALID_ARGUMENT", `unknown operator ${op}`);
    return fn;
  }
  /** @type {CracktroDeck.Sim.API["statistics"]} */
  const statistics = {
    invalid: invalidStat,
    catalog: {
      population: {
        purpose: "Generate or import individuals and select a sample.",
        inputs: ["Population", "Dataset", "Distribution"], outputs: ["Sample", "Dataset", "bias"],
        next: ["inference", "bayes", "regression", "causal"],
        limits: { rows: 10000, cells: 50000, columns: 32, cohorts: 128 },
        assumptions: ["Rows identify individuals; repeated indices represent repeated draws."],
        limitations: ["Selection weights are not analysis weights."],
        example: { population: { size: 50 }, attributes: [{ name: "x", distribution: { kind: "uniform", min: 0, max: 1 } }], outcome: "x", count: 20 },
        deterministic: true, replay: true,
      },
      monteCarlo: {
        purpose: "Replicate paired scalar experiments using common random numbers.",
        inputs: ["Distribution"], outputs: ["means", "paired deltas", "quantiles", "histograms"], next: ["inference"],
        limits: { batch: 1000000000, inputDraws: 1000000000, experiments: 8, inputs: 32, bins: 128, reservoir: 2048 },
        assumptions: ["Independent trials; corresponding input slots share uniforms across experiments."],
        limitations: ["Reservoir quantiles are approximate. Mean intervals use a normal approximation."],
        example: { experiments: [{ name: "baseline", inputs: [{ kind: "constant", value: 0 }] },
          { name: "policy", inputs: [{ kind: "normal", mean: 0.5, sd: 1 }] }] },
        deterministic: true, replay: true,
      },
      inference: {
        purpose: "Estimate sampling uncertainty, compare arms or simulate test power.",
        inputs: ["Dataset", "Sample", "Population", "standardized effect"], outputs: ["interval", "test", "power"], next: [],
        limits: { batch: 100000, work: 1000000, comparisons: 100, size: 10000 },
        assumptions: ["Permutation requires exchangeability under the null. Power assumes a known variance z test."],
        limitations: ["Resampling does not undo selection bias."],
        example: { method: "paired", a: "a", b: "b", data: { columns: [{ name: "a", values: [1, 2, 3] }, { name: "b", values: [1, 4, 4] }] } },
        deterministic: true, replay: true,
      },
      bayes: {
        purpose: "Update a prior one observation at a time and predict the next observation.",
        inputs: ["Dataset", "Sample", "Population", "prior", "truth"], outputs: ["posterior", "predictive"], next: [],
        limits: { observations: 10000, betaShape: 1000 }, assumptions: ["Observations are conditionally independent."],
        limitations: ["Conjugate or binary families only; beta shapes are positive integers."],
        example: { family: "beta", alpha: 1, beta: 1, truth: 0.6, count: 20 },
        deterministic: true, replay: true,
      },
      regression: {
        purpose: "Split observations, fit linear or logistic models and score predictions.",
        inputs: ["Dataset", "Sample", "Population", "optional fixed partition"], outputs: ["coefficients", "residuals", "prediction"], next: [],
        limits: { rows: 512, predictors: 8 }, assumptions: ["Rows are independent; the chosen link and predictors specify the conditional mean."],
        limitations: ["Regression alone does not identify a causal effect."],
        example: { predictors: ["x"], response: "y", data: { columns: [{ name: "x", values: [1, 2, 3, 4] }, { name: "y", values: [2, 4, 5, 9] }] } },
        deterministic: true, replay: true,
      },
      causal: {
        purpose: "Compare factual associations to paired interventions in an ordered structural model.",
        inputs: ["Dataset", "Sample", "Population", "DAG"], outputs: ["Dataset", "association", "paired effect"],
        next: ["inference", "bayes", "regression"], limits: { batch: 1024, nodes: 24, retainedRows: 128 },
        assumptions: ["Intervention worlds reuse each individual's exogenous noise."],
        limitations: ["Inputs cycle in row order. Categorical identifiers and cohorts are metadata, not equation inputs. Only the first 128 units are published as data; group estimates use all units. Identification depends on the declared equations and assumptions."],
        example: { nodes: [{ name: "A", draw: { kind: "bernoulli", p: 0.5 } }, { name: "Y", equation: { ref: "A" } }],
          treatment: "A", outcome: "Y", assumptions: "Random assignment, no interference." },
        deterministic: true, replay: true,
      },
    },
    register(engine, { summarize, ...def }) {
      const { deterministic, replay, assumptions } = statistics.catalog[engine];
      let seed;
      simulator({
        ...def,
        capabilities: { deterministic, replay, checkpointing: true, backwardSeek: true },
        types: {
          ...statistics.types, ...def.types,
          StatisticalReport: {
            ...statistics.types.StatisticalOrigin,
            assumptions: [5, "string", "repeated"], warnings: [6, "string", "repeated"],
            diagnostics: [7, "string", "repeated"], estimates: [8, "StatisticalResult", "repeated"],
            design: [9, "SamplingDesign"], model: [10, "FittedModel"], source: [11, "StatisticalOrigin"],
          },
          [def.state]: { ...def.types[def.state], report: [100, "StatisticalReport"] },
        },
        init(config, ctx) {
          if (config.data?.source) statistics.checkRows(config.data.source.engine, engine);
          seed = ctx.seed;
          return def.init(config, ctx);
        },
        publicState(internal, at) {
          const state = def.publicState(internal, at);
          const design = state.sample?.design ?? at.config.data?.design;
          const summary = summarize(state, at.config);
          if (design?.weight && !state.sample)
            summary.warnings = [...(summary.warnings ?? []), "Selection weights do not adjust this analysis."];
          return { ...state, report: {
            engine, seed, step: at.step, algorithm: "mulberry32",
            assumptions: state.assumptions ? [...assumptions, state.assumptions] : assumptions,
            design, source: at.config.data?.source ?? at.config.pilot, ...summary,
          } };
        },
      });
    },
    checkRows(origin, target) {
      const entry = Object.hasOwn(statistics.catalog, origin) && statistics.catalog[origin];
      if (!entry || !entry.outputs.includes("Dataset") || !entry.next.includes(target))
        invalidStat(`cannot pass ${origin} rows to ${target}; check the statistical catalog`);
    },
    dataFrom(state, target) {
      const report = state?.report;
      statistics.checkRows(report?.engine, target);
      const { engine, seed, step, algorithm, design } = report;
      if (!step) invalidStat(`step ${engine} before composing its observations`);
      const data = "sample" in state ? statistics.dataset(state.sample) : statistics.dataset(state.data);
      return Object.freeze({ ...data, ...(design && { design: Object.freeze({ ...design }) }),
        source: Object.freeze({ engine, seed, step, algorithm }) });
    },
    splitFrom(state, validation, test, seed) {
      const data = statistics.dataFrom(state, "regression");
      const rows = statistics.validate(data);
      const partition = statistics.partition(rows, validation, test, statistics.stream(seed, "regression.split"));
      for (const group of Object.values(partition)) Object.freeze(group);
      return Object.freeze({ data, partition: Object.freeze(partition) });
    },
    partition(rows, validation, test, random) {
      const { limits } = statistics.catalog.regression;
      if (![rows, validation, test].every(Number.isInteger) || rows > limits.rows ||
          validation < 0 || test < 0 || validation + test >= rows)
        invalidStat(`expected 1–${limits.rows} rows and nonnegative holdout counts leaving training rows`);
      const order = Array.from({ length: rows }, (_, i) => i);
      if (validation || test) {
        for (let i = rows - 1; i > 0; i--) {
          const j = Math.floor(random() * (i + 1));
          [order[i], order[j]] = [order[j], order[i]];
        }
      }
      const n = rows - test - validation;
      return { train: order.slice(0, n), validation: order.slice(n, n + validation), test: order.slice(n + validation) };
    },
    powerFrom(state, experiment, size) {
      if (!Number.isInteger(size) || size < 1 || size > statistics.catalog.inference.limits.size)
        invalidStat("powerFrom requires an integer study size within the inference limit");
      if (state?.report?.engine !== "monteCarlo" || !state.report.step || !Array.isArray(state.results) || !(state.samples >= 2))
        invalidStat("powerFrom requires at least two completed Monte Carlo trials");
      const result = state.results.find(r => r.name === experiment);
      if (!result || !(result.deltaStderr > 0))
        invalidStat("choose a non-baseline experiment with nonzero paired variance");
      const effect = result.deltaMean / (result.deltaStderr * Math.sqrt(state.samples));
      if (!Number.isFinite(effect) || !effect || Math.abs(effect) > 100)
        invalidStat("paired standardized effect must be nonzero with magnitude at most 100");
      const { engine, seed, step, algorithm } = state.report;
      return { method: "power", effect, size, pilot: { engine, seed, step, algorithm } };
    },
    types: {
      Distribution: distributionType,
      Expression: {
        value: [1, "double", "optional"], ref: [2, "string", "optional"], lag: [3, "uint32", "optional"],
        op: [4, "string", "optional"], args: [5, "Expression", "repeated"],
      },
      Variable: {
        name: [1, "string"], values: [2, "double", "repeated"], labels: [3, "string", "repeated"],
        booleans: [4, "bool", "repeated"], missing: [5, "uint32", "repeated"],
      },
      Individual: { id: [1, "string"] },
      Observation: { individual: [1, "Individual"], row: [2, "uint32"] },
      SamplingDesign: {
        method: [1, "string"], replacement: [2, "bool"], count: [3, "uint32"],
        strata: [4, "string", "optional"], cohort: [5, "string", "optional"], weight: [6, "string", "optional"],
      },
      StatisticalOrigin: { engine: [1, "string"], seed: [2, "uint32"], step: [3, "uint64"], algorithm: [4, "string"] },
      Dataset: {
        columns: [1, "Variable", "repeated"], individual: [2, "string", "optional"],
        arm: [3, "string", "optional"], pair: [4, "string", "optional"], design: [5, "SamplingDesign"],
        source: [6, "StatisticalOrigin"],
      },
      Population: { size: [1, "uint32"], data: [2, "Dataset"] },
      Sample: { data: [1, "Dataset"], indices: [2, "uint32", "repeated"], design: [3, "SamplingDesign"] },
      Partition: { train: [1, "uint32", "repeated"], validation: [2, "uint32", "repeated"], test: [3, "uint32", "repeated"] },
      Interval: { low: [1, "double"], high: [2, "double"], level: [3, "double"], kind: [4, "string"] },
      HypothesisTest: { statistic: [1, "double"], pValue: [2, "double"], alpha: [3, "double"], reject: [4, "bool"] },
      FittedModel: {
        family: [1, "string"], coefficients: [2, "StatisticalResult", "repeated"], prediction: [3, "StatisticalResult"],
      },
      StatisticalResult: {
        name: [1, "string"], estimate: [2, "double"], stderr: [3, "double", "optional"],
        low: [4, "double", "optional"], high: [5, "double", "optional"],
        interval: [20, "Interval"], test: [21, "HypothesisTest"],
      },
    },
    validate(data) {
      const cols = data?.columns, { limits } = statistics.catalog.population;
      if (!Array.isArray(cols) || !cols.length || cols.length > limits.columns) invalidStat(`expected 1–${limits.columns} columns`);
      const names = new Set();
      let rows = 0;
      for (const col of cols) {
        const { name, values = [], labels = [], booleans = [], missing = [] } = col ?? {};
        if (typeof name !== "string" || name.length > 64 || !name.trim() || names.has(name) ||
            ![values, labels, booleans, missing].every(Array.isArray))
          invalidStat("expected unique column names and arrays of observations");
        // The wire fills inactive repeated fields with empty arrays.
        const n = values.length || labels.length || booleans.length;
        if (!n || n > limits.rows || (rows && rows !== n) || n * cols.length > limits.cells ||
            n !== values.length + labels.length + booleans.length)
          invalidStat(`invalid dataset column ${name}: require aligned rows of one kind within dataset limits`);
        for (let i = 0; i < n; i++) {
          if (values.length ? !Number.isFinite(values[i]) : labels.length
            ? typeof labels[i] !== "string" || labels[i].length > 64 : typeof booleans[i] !== "boolean")
            invalidStat(`invalid observation in ${name} at row ${i}: expected finite numbers, labels or booleans`);
        }
        if (missing.length > n || new Set(missing).size !== missing.length ||
            Array.from(missing).some(i => !Number.isInteger(i) || i < 0 || i >= n))
          invalidStat(`invalid missing row indices in ${name}`);
        names.add(name);
        rows = n;
      }
      const { individual, arm, pair, design, source } = data;
      if (source !== undefined && (!source || !Object.hasOwn(statistics.catalog, source.engine) ||
          !Number.isSafeInteger(source.step) || source.step < 1 || (source.seed >>> 0) !== source.seed ||
          source.algorithm !== "mulberry32")) invalidStat("invalid statistical source metadata");
      if (design !== undefined && (!design || !["random", "weighted", "biased", "cluster", "stratified"].includes(design.method) ||
          typeof design.replacement !== "boolean" || !Number.isInteger(design.count) || design.count < 1 || design.count > limits.rows))
        invalidStat("invalid sampling design");
      for (const ref of [individual, arm, pair, design?.strata, design?.cohort, design?.weight])
        if (ref !== undefined && !names.has(ref)) invalidStat("unknown dataset column reference");
      return rows;
    },
    column(data, name) {
      const col = data.columns.find(c => c.name === name);
      if (col?.missing?.length) invalidStat(`column ${name} contains missing observations`);
      if (col?.booleans?.length) return col.booleans.map(Number);
      if (!col?.values?.length) invalidStat(`expected numeric column ${name}`);
      return col.values;
    },
    // Input frames are validated once, before repeated selection or publication.
    subset(data, indices) {
      const { limits } = statistics.catalog.population;
      const first = data.columns[0];
      const rows = first?.values?.length || first?.labels?.length || first?.booleans?.length;
      if (!rows || !Array.isArray(indices) || indices.length > limits.rows || indices.length * data.columns.length > limits.cells)
        invalidStat("selection requires a populated dataset and indices within dataset limits");
      for (const i of indices) if (!Number.isInteger(i) || i < 0 || i >= rows) invalidStat("invalid selection index");
      return { ...data, columns: data.columns.map(column => {
        const kind = column.values?.length ? "values" : column.labels?.length ? "labels" : "booleans";
        const selected = { ...column, [kind]: indices.map(i => column[kind][i]) };
        if (column.missing?.length) {
          const missing = new Set(column.missing);
          selected.missing = indices.flatMap((row, i) => missing.has(row) ? [i] : []);
        }
        return selected;
      }) };
    },
    dataset(source) {
      if (!source || typeof source !== "object") invalidStat("expected a dataset, sample or population");
      const data = "columns" in source ? source : source.data;
      if (!data) invalidStat("expected a materialized population or sample with data");
      const rows = statistics.validate(data);
      let design = data.design;
      if ("indices" in source) {
        if (!Array.isArray(source.indices) || source.indices.length !== rows ||
            Array.from(source.indices).some(i => !Number.isInteger(i) || i < 0 || i >= statistics.catalog.population.limits.rows))
          invalidStat("expected one zero-based population index per sample row");
        if (source.design !== undefined) {
          design = source.design;
          statistics.validate({ ...data, design });
        }
      } else if ("size" in source && source.size !== rows) invalidStat("population size must match data rows");
      // Enforce the same strict fields as the worker before stripping wire defaults.
      const type = "columns" in source ? "Dataset" : "indices" in source ? "Sample" : "Population";
      if (type === "Population" && !("size" in source)) invalidStat("expected population size or sample indices");
      const copy = coerce({ messages: statistics.types, enums: {} }, type, source);
      const result = type === "Dataset" ? copy : copy.data;
      for (const col of result.columns) {
        for (const key of ["values", "labels", "booleans", "missing"]) {
          if (col[key].length) Object.freeze(col[key]);
          else delete col[key];
        }
        Object.freeze(col);
      }
      if (design) result.design = Object.freeze(copy.design ?? result.design);
      if (result.source) Object.freeze(result.source);
      Object.freeze(result.columns);
      return Object.freeze(result);
    },
    serialize(value) {
      // Emit JSON directly: no toJSON hooks, lossy coercions or unbounded expansion of shared subtrees.
      const parts = [];
      let remaining = 4 * 1024 * 1024, nodes = 200000;
      function append(text) {
        if ((remaining -= text.length) < 0) invalidStat("statistical JSON exceeds size limit");
        parts.push(text);
      }
      function string(text) {
        if (text.length > remaining) invalidStat("statistical JSON exceeds size limit");
        append(JSON.stringify(text));
      }
      function write(x, depth) {
        if (depth > 32 || --nodes < 0) invalidStat("statistical JSON exceeds depth or node limit");
        if (typeof x === "string") return string(x);
        if (x === null || typeof x === "boolean" || Number.isFinite(x)) return append(JSON.stringify(x));
        const array = Array.isArray(x);
        if (typeof x !== "object" || (!array && ![null, Object.prototype].includes(Object.getPrototypeOf(x))))
          invalidStat("expected plain JSON with finite numbers");
        const keys = Object.keys(x);
        if (keys.length > nodes || (array && keys.length !== x.length)) invalidStat("invalid or oversized statistical JSON");
        if (!array) keys.sort();
        append(array ? "[" : "{");
        for (let i = 0; i < keys.length; i++) {
          if (i) append(",");
          const key = keys[i], field = Object.getOwnPropertyDescriptor(x, key);
          if (!field || !("value" in field) || (array && key !== String(i))) invalidStat("expected plain JSON fields");
          if (!array) { string(key); append(":"); }
          write(field.value, depth + 1);
        }
        append(array ? "]" : "}");
      }
      write(value, 0);
      return parts.join("");
    },
    // Welford's recurrence for streaming observations and indexed subsets.
    update(m, x, n) {
      const d = x - m.mean;
      m.mean += d / n;
      m.m2 += d * (x - m.mean);
      if (!Number.isFinite(m.m2)) invalidStat("non-finite moments; reduce the scale of the experiment");
    },
    moments(values, indices) {
      const m = { mean: 0, m2: 0 };
      const n = indices ? indices.length : values.length;
      for (let i = 0; i < n; i++) statistics.update(m, values[indices ? indices[i] : i], i + 1);
      return m;
    },
    stream(seed, name) {
      if ((seed >>> 0) !== seed || typeof name !== "string" || !name.trim())
        statistics.invalid("expected a uint32 seed and a nonempty stream name");
      // Derive a seed from the name without drawing from the worker's checkpointed generator.
      let hash = 0x811c9dc5;
      for (let i = 0; i < name.length; i++) hash = Math.imul(hash ^ name.charCodeAt(i), 0x01000193);
      return prng(seed ^ hash);
    },
    async replicate(ctx, pending, target, trial, work = 4) {
      if (!Number.isSafeInteger(pending.samples) || pending.samples < 0 ||
          !Number.isSafeInteger(target) || target < pending.samples || !Number.isSafeInteger(work) || work < 1)
        statistics.invalid("expected a valid trial range and positive integer work per trial");
      let budget = 1024;
      while (pending.samples < target) {
        trial(++pending.samples);
        budget -= work;
        if (budget <= 0) {
          budget = 1024;
          if (ctx.shouldYield()) await ctx.yield();
        }
      }
    },
    // Algorithm R: share a slot across paired results, ignoring slots outside the reservoir.
    get reservoirSize() { return statistics.catalog.monteCarlo.limits.reservoir; },
    slot(n, random) {
      return n <= statistics.reservoirSize ? n - 1 : Math.floor(random() * n);
    },
    record(moments, reservoir, slot, value, n) {
      statistics.update(moments, value, n);
      if (slot < reservoir.length) reservoir[slot] = value;
    },
    histogram(counts, { min, max, bins }, value) {
      // Underflow, then equal-width [left, right) buckets, then overflow (including max).
      const bin = value < min ? 0 : value >= max ? bins + 1 : Math.min(bins, 1 + Math.floor((value - min) / (max - min) * bins));
      counts[bin]++;
    },
    quantile(sorted, p) {
      if (!sorted.length || !(p >= 0 && p <= 1)) invalidStat("expected observations and probability in [0, 1]");
      return sorted[Math.max(0, Math.ceil(p * sorted.length) - 1)];
    },
    normalQuantile(p) {
      if (!(p > 0 && p < 1)) invalidStat("expected probability in (0, 1)");
      // Invert the normal survival function (Abramowitz & Stegun 26.2.17).
      let lo = 0, hi = 40;
      for (let i = 0; i < 55; i++) {
        const x = (lo + hi) / 2, t = 1 / (1 + 0.2316419 * x);
        const q = Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) * t *
          (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
        if (q > Math.min(p, 1 - p)) lo = x; else hi = x;
      }
      return p === 0.5 ? 0 : p < 0.5 ? -hi : hi;
    },
    validateExpression(expr, limit, visit) {
      let size = 0;
      function check(e, depth) {
        if (!e || ++size > limit || depth > 12 || e.lag !== undefined ||
            [e.ref, e.value, e.op].filter(v => v !== undefined).length !== 1 ||
            (e.args?.length ?? 0) !== (e.op === undefined ? 0 : 2)) invalidStat("invalid or oversized statistical expression");
        if (e.ref !== undefined) visit(e.ref);
        else if (e.op !== undefined) {
          operator(e.op);
          for (const arg of e.args) check(arg, depth + 1);
        } else if (!Number.isFinite(e.value)) invalidStat("non-finite constant");
      }
      check(expr, 1);
      return size;
    },
    // Worker models validate once before evaluating a tree for many rows.
    expression(expr, resolve) {
      function read(e) {
        const x = e.ref !== undefined ? resolve(e.ref) : e.value !== undefined ? e.value :
          operator(e.op)(read(e.args[0]), read(e.args[1]));
        if (!Number.isFinite(x)) invalidStat("non-finite expression");
        return x;
      }
      return read(expr);
    },
  };
  /** @param {CracktroDeck.Sim.Distribution} d */
  function validateDistribution(d) {
    const fields = Object.keys(d).length;
    switch (d.kind) {
      case "constant": if (fields === 2 && Number.isFinite(d.value)) return; break;
      case "bernoulli": if (fields === 2 && Number.isFinite(d.p) && d.p >= 0 && d.p <= 1) return; break;
      case "exponential": if (fields === 2 && Number.isFinite(d.rate) && d.rate > 0) return; break;
      case "normal": case "lognormal":
        if (fields === 3 && Number.isFinite(d.mean) && Number.isFinite(d.sd) && d.sd >= 0) return;
        break;
      case "uniform": case "triangular":
        if (!(Number.isFinite(d.min) && Number.isFinite(d.max) && d.min < d.max && Number.isFinite(d.max - d.min))) break;
        if (d.kind === "uniform" ? fields === 3 : fields === 4 && Number.isFinite(d.mode) && d.min <= d.mode && d.mode <= d.max) return;
        break;
    }
    throw fail("INVALID_ARGUMENT", `invalid distribution: ${d.kind}`);
  }

  /** @param {CracktroDeck.Sim.Distribution} d @param {() => number} random */
  function sample(d, random) {
    switch (d.kind) {
      case "constant": return d.value;
      case "bernoulli": return Number(random() < d.p);
      case "uniform": return d.min + (d.max - d.min) * random();
      case "exponential": return -Math.log(1 - random()) / d.rate;
      case "normal": case "lognormal": {
        // Box-Muller without a cached spare: the host PRNG is the entire replay state.
        const z = Math.sqrt(-2 * Math.log1p(-random())) * Math.cos(2 * Math.PI * random());
        const x = d.mean + d.sd * z;
        return d.kind === "normal" ? x : Math.exp(x);
      }
      case "triangular": {
        const u = random(), width = d.max - d.min, mode = (d.mode - d.min) / width;
        return u < mode ? d.min + width * Math.sqrt(u * mode) : d.max - width * Math.sqrt((1 - u) * (1 - mode));
      }
    }
  }

  // ---------- worker host ----------
  const MODELS = { "fixed-step": "FIXED_STEP", "discrete-event": "DISCRETE_EVENT", "event-driven": "EVENT_DRIVEN", "monte-carlo": "MONTE_CARLO" };

  const NUMERIC = new Set(["double", "float", "int32", "uint32", "int64", "uint64"]);
  // Presentation hints a model may give each input (`inputs.x.control`), rendered by knobs.js; "" lets the slide choose.
  /** @type {Record<string, string[]>} */
  const CONTROLS = {
    RANGE: ["slider", "knob", "dial", "fader"],
    TOGGLE: ["checkbox", "switch"],
    CHOICE: ["select", "knob", "switch"],
    TRIGGER: ["button"],
  };
  /**
   * Checks `def.input`/`def.inputs`/`def.onInput` and derives one InputDescriptor per input field (plus its initial
   * value): numbers are RANGE, bools TOGGLE, enums CHOICE; `trigger: true` makes a bool or number a one-shot TRIGGER.
   * An optional `control` hint (CONTROLS[kind]) suggests how slides render it.
   * @param {any} def @param {any} schema
   */
  function inputDescriptors(def, schema) {
    if (!def.input) {
      if (def.inputs || def.onInput) throw fail("INVALID_ARGUMENT", "inputs and onInput need an input message type");
      return [];
    }
    const fields = schema.messages[def.input];
    if (!fields) throw fail("INVALID_ARGUMENT", `input type "${def.input}" is not declared in types`);
    if (typeof def.onInput !== "function") throw fail("INVALID_ARGUMENT", "an input type needs onInput()");
    const meta = def.inputs || {};
    for (const name of Object.keys(meta)) if (!fields[name]) throw fail("INVALID_ARGUMENT", `inputs.${name} is not a field of ${def.input}`);
    return Object.entries(fields).map(([name, [, type, label]]) => {
      const m = meta[name];
      if (!m) throw fail("INVALID_ARGUMENT", `${def.input}.${name} needs an inputs entry (label, range, default)`);
      if (label === "repeated") throw fail("INVALID_ARGUMENT", `${def.input}.${name}: inputs cannot be repeated`);
      const numeric = NUMERIC.has(type), integer = numeric && type !== "double" && type !== "float";
      const choices = schema.enums[type];
      if (!numeric && type !== "bool" && !choices) throw fail("INVALID_ARGUMENT", `${def.input}.${name}: inputs are numbers, bools or enums, not ${type}`);
      const kind = m.trigger ? "TRIGGER" : numeric ? "RANGE" : type === "bool" ? "TOGGLE" : "CHOICE";
      if (m.trigger && !numeric && type !== "bool") throw fail("INVALID_ARGUMENT", `${def.input}.${name}: a trigger is a bool or a number`);
      const min = m.min ?? (kind === "RANGE" ? NaN : -Infinity), max = m.max ?? (kind === "RANGE" ? NaN : Infinity);
      if (numeric && !(min < max)) throw fail("INVALID_ARGUMENT", `inputs.${name}: a numeric input needs min < max`);
      const initial = m.default ?? (kind === "TRIGGER" ? (numeric ? 1 : true) : numeric ? min : type === "bool" ? false : choices[0]);
      if (numeric && !(initial >= min && initial <= max)) throw fail("INVALID_ARGUMENT", `inputs.${name}: default is outside [min, max]`);
      if (choices && !choices.includes(initial)) throw fail("INVALID_ARGUMENT", `inputs.${name}: default is not a ${type} value`);
      const control = m.control || "";
      if (control && !CONTROLS[kind].includes(control))
        throw fail("INVALID_ARGUMENT", `inputs.${name}: control "${control}" does not fit a ${kind} input (use ${CONTROLS[kind].join(", ")})`);
      return {
        name, label: m.label || name, kind, min: numeric ? min : 0, max: numeric ? max : 0,
        step: numeric ? m.step ?? (integer ? 1 : (max - min) / 100) : 0,
        defaultValue: numeric ? initial : choices ? choices.indexOf(initial) : initial ? 1 : 0,
        unit: m.unit || "", help: m.help || "", choices: choices ? choices.slice() : [], control, initial,
      };
    });
  }

  /**
   * Validates a simulator definition and returns the host (without binding it to an endpoint).
   * @param {any} def
   */
  function host(def) {
    if (!def || typeof def !== "object") throw fail("INVALID_ARGUMENT", "simulator definition must be an object");
    const qualified = String(def.service || "");
    const dot = qualified.lastIndexOf(".");
    if (dot < 1 || !/^[A-Z][A-Za-z0-9]*$/.test(qualified.slice(dot + 1)))
      throw fail("INVALID_ARGUMENT", "service must be a qualified name such as \"acme.sim.v1.WorkQueue\"");
    const pkg = qualified.slice(0, dot), serviceName = qualified.slice(dot + 1);
    // Input fields carry presence (proto3 `optional`) so an Input request may update any subset of them.
    const types = { ...(def.types || {}) };
    if (def.input && types[def.input]) types[def.input] = Object.fromEntries(Object.entries(types[def.input])
      .map(([f, spec]) => [f, Array.isArray(spec) && spec[2] === undefined ? [spec[0], spec[1], "optional"] : spec]));
    const schema = compile({ package: pkg, enums: def.enums, messages: types });
    for (const fn of ["init", "step", "publicState"]) if (typeof def[fn] !== "function") throw fail("INVALID_ARGUMENT", `simulator needs ${fn}()`);
    if (!schema.messages[def.state]) throw fail("INVALID_ARGUMENT", `state type "${def.state}" is not declared in types`);
    if (def.config && !schema.messages[def.config]) throw fail("INVALID_ARGUMENT", `config type "${def.config}" is not declared in types`);
    const model = MODELS[/** @type {"fixed-step"} */ (def.model || "fixed-step")];
    if (!model) throw fail("INVALID_ARGUMENT", `model must be one of ${Object.keys(MODELS).join(", ")}`);
    const declared = def.capabilities || {};
    const dt = def.dt ?? 1;
    if (!(dt > 0)) throw fail("INVALID_ARGUMENT", "dt must be positive");
    const caps = {
      model, backwardSeek: !!declared.backwardSeek, checkpointing: !!declared.checkpointing,
      deterministic: !!declared.deterministic, replay: !!declared.replay, maxSpeed: declared.maxSpeed ?? Infinity,
      ...(model === "FIXED_STEP" ? { dt } : {}),
    };
    if (caps.checkpointing && (typeof def.checkpoint !== "function" || typeof def.restore !== "function"))
      throw fail("INVALID_ARGUMENT", "checkpointing requires checkpoint() and restore()");
    if (caps.backwardSeek && !caps.checkpointing && !caps.replay)
      throw fail("INVALID_ARGUMENT", "backwardSeek requires checkpointing or replay");
    const commands = def.commands || {};
    for (const [name, c] of Object.entries(commands)) {
      if (!/^[A-Z][A-Za-z0-9]*$/.test(name) || name in METHODS) throw fail("INVALID_ARGUMENT", `command ${name}: use a PascalCase name that is not a base RPC`);
      if (!schema.messages[c.request] || !schema.messages[c.response] || typeof c.handle !== "function")
        throw fail("INVALID_ARGUMENT", `command ${name}: needs declared request/response types and handle()`);
    }
    const inputs = inputDescriptors(def, schema);
    const slice = def.sliceMs ?? 8, hz = def.publishHz ?? 30, checkpointEvery = def.checkpointEvery ?? 64, maxCheckpoints = def.maxCheckpoints ?? 32;

    /** @type {Record<string, [any, string]>} */
    const domainAny = {
      "InitializeRequest.config": [schema, def.config || "_Empty"], "ResetRequest.config": [schema, def.config || "_Empty"],
      "StateSnapshot.state": [schema, def.state],
      ...(def.input ? { "InputRequest.input": [schema, def.input], "InputResponse.applied": [schema, def.input], "StateSnapshot.inputs": [schema, def.input] } : {}),
    };
    if (!def.config) schema.messages._Empty = {};

    let status = "CREATED", runId = "", instanceId = "", sequence = 0, speed = def.speed ?? 1, steps = 0;
    let time = 0, computeMs = 0, initMs = 0, seed = 0, recordLimit = 0, marks = false;
    /** @type {any} */
    let internal = null, config = {}, inputValues = /** @type {any} */ ({});
    /** @type {(() => number) & { state?: number }} */
    let random = Math.random;
    let runToken = new CancelToken();
    /** @type {{ step: number, time: number, rng: number | undefined, data: any, inputs?: any }[]} */
    let checkpoints = [];
    /** @type {any[]} */
    const recording = [];
    /** @type {Set<any>} */
    const watchers = new Set();
    /**
     * State-changing commands on this run's timeline. Replay and checkpoint restore re-apply them at the step and
     * time they ran, so a deterministic simulator reproduces interactive runs; a new command truncates the future.
     * @type {{ step: number, time: number, name: string, req: any }[]}
     */
    let journal = [];
    let applied = 0;
    let loop = /** @type {any} */ (null), busy = /** @type {Promise<any> | null} */ (null), lastPublish = 0, born = now();

    const position = () => ({ time, step: steps });
    const record = (/** @type {string} */ kind, /** @type {string} */ method, /** @type {any} */ detail) => {
      if (!recordLimit) return;
      let text = "";
      try { text = JSON.stringify(detail, (_, v) => ArrayBuffer.isView(v) ? Array.from(/** @type {any} */ (v)) : v) ?? ""; } catch { text = String(detail); }
      recording.push({ at: now() - born, kind, method, sequence, position: position(), detail: text });
      while (recording.length > recordLimit) recording.shift();
    };
    const ctxFor = (/** @type {CancelToken} */ token) => {
      let sliceStart = now();
      return {
        get time() { return time; }, get step() { return steps; }, dt, config, seed, random, token,
        /** True once the current computation slice is used up: call ctx.yield() then. */
        shouldYield: () => now() - sliceStart > slice,
        /** Yields to the worker event loop so Cancel/Dispose/deadlines can run, then throws if cancelled. */
        async yield() { await yieldTask(); token.throwIfCancelled(); sliceStart = now(); },
        resetSlice() { sliceStart = now(); },
      };
    };

    // ---- snapshots ----
    const snapshot = (/** @type {string} */ error = "") => {
      const state = internal == null ? {} : def.publicState(internal, { time, step: steps, config });
      return { instanceId, runId, sequence: ++sequence, position: position(), status, state, coalesced: 0, dropped: 0, computeMs, error,
        ...(def.input && internal != null ? { inputs: inputValues } : {}) };
    };
    const publish = (force = false) => {
      if (!watchers.size) return;
      const t = now();
      if (!force && t - lastPublish < 1000 / Math.max(1, Math.min(hz, ...[...watchers].map(w => w.maxRateHz || hz)))) return;
      lastPublish = t;
      let snap;
      try { snap = coerce(CONTRACT, "StateSnapshot", snapshot(), domainAny); } catch (e) {
        status = "FAILED";
        snap = { instanceId, runId, sequence: ++sequence, position: position(), status, coalesced: 0, dropped: 0, computeMs, error: `publicState: ${/** @type {any} */ (e).message}` };
      }
      record("snapshot", "", snap.state ?? null);
      for (const w of watchers) w.offer(snap);
    };

    // ---- clock ----
    const setStatus = (/** @type {string} */ s) => { if (status !== s) { status = s; record("status", "", s); } };
    const stopLoop = () => { if (loop) { clearTimeout(loop); loop = null; } };
    const failWith = (/** @type {any} */ e) => {
      stopLoop();
      setStatus("FAILED");
      record("error", "", String(e && e.message));
      if (watchers.size) {
        const snap = { instanceId, runId, sequence: ++sequence, position: position(), status, coalesced: 0, dropped: 0, computeMs, error: String((e && e.message) || e) };
        for (const w of watchers) w.offer(snap);
      }
    };
    /**
     * Advances the clock under one token. Stops at untilStep/untilTime/maxSteps, on completion, or (with budget) when
     * the time slice is used; otherwise yields between slices. Returns why it stopped.
     * @param {{ untilTime?: number, untilStep?: number, maxSteps?: number, budget?: number, token: CancelToken }} o
     */
    async function advance(o) {
      const { untilTime = Infinity, untilStep = Infinity, maxSteps = Infinity, budget, token } = o;
      const ctx = ctxFor(token);
      let n = 0;
      const start = now();
      for (;;) {
        token.throwIfCancelled();
        while (applied < journal.length && journal[applied].step <= steps) {
          const e = journal[applied];
          if (e.time > time) { if (e.time > untilTime) break; time = e.time; }
          applied++;
          if (e.name === "Input") await applyInput(e.req, ctx);
          else await commands[e.name].handle(internal, e.req, ctx);
        }
        if (n >= maxSteps || steps >= untilStep) return "target";
        if (time >= untilTime) return "target";
        let next = typeof def.peek === "function" ? def.peek(internal, ctx) : model === "FIXED_STEP" || model === "MONTE_CARLO" ? time + dt : undefined;
        if (next === null || next === Infinity) {
          if (untilTime !== Infinity) { time = untilTime; return "idle"; }
          return "idle";
        }
        if (typeof next === "number" && next > untilTime) {
          if (model === "DISCRETE_EVENT" || model === "EVENT_DRIVEN") time = untilTime;
          return "target";
        }
        const t0 = now();
        let r = def.step(internal, ctx);
        if (r && typeof r.then === "function") r = await r;
        computeMs += now() - t0;
        if (r === false) { setStatus("COMPLETED"); return "completed"; }
        const nt = typeof r === "number" ? r : typeof next === "number" ? next : time + dt;
        if (!(nt >= time)) throw fail("INTERNAL", `step() moved the clock backwards (${time} -> ${nt})`);
        time = nt; steps++; n++;
        if (caps.checkpointing && steps % checkpointEvery === 0) {
          checkpoints.push({ step: steps, time, rng: random.state, data: def.checkpoint(internal), inputs: { ...inputValues } });
          if (checkpoints.length > maxCheckpoints) checkpoints.splice(1, 1); // keep the initial checkpoint
        }
        if (now() - (budget !== undefined ? start : t0) > (budget ?? slice) || ctx.shouldYield()) {
          if (budget !== undefined) return "budget";
          await ctx.yield();
        }
      }
    }
    const tick = async () => {
      loop = null;
      if (status !== "RUNNING" || busy) return;
      const token = runToken, t = now(), wall = Math.min(0.25, (t - lastTick) / 1000);
      lastTick = t;
      const effective = Math.min(speed, caps.maxSpeed);
      try {
        // Logical time owed by the wall clock accumulates across ticks, so fixed steps longer than one tick still
        // fire; the backlog is capped so a model that cannot keep up does not try to catch up indefinitely.
        target = effective === Infinity ? Infinity : Math.min(Math.max(target, time) + effective * wall, time + Math.max(effective * 0.25, dt));
        const t0 = now(), s0 = steps;
        busy = advance({ untilTime: target, budget: slice, token });
        await busy;
        if (marks) perfMeasure(`${serviceName} slice`, t0, { steps: steps - s0, time });
      } catch (e) {
        busy = null;
        if (token.cancelled) return;
        return failWith(e);
      }
      busy = null;
      publish(status !== "RUNNING");
      if (status === "RUNNING" && !token.cancelled) loop = setTimeout(tick, effective === Infinity ? 0 : 16);
    };
    let lastTick = 0, target = 0;
    const startLoop = () => { stopLoop(); lastTick = now(); target = time; loop = setTimeout(tick, 0); };
    const settle = async () => { if (busy) try { await busy; } catch { /* reported by its owner */ } };

    /** Range-checks and applies input values through onInput(); remembers the persistent ones. Returns what was applied. */
    const applyInput = async (/** @type {any} */ values, /** @type {any} */ ctx) => {
      for (const [name, v] of Object.entries(values)) {
        const d = inputs.find(x => x.name === name);
        if (!d) throw fail("INVALID_ARGUMENT", `input ${name} is not declared in inputs`);
        if (typeof v === "number" && (v < d.min || v > d.max)) throw fail("OUT_OF_RANGE", `input ${name}=${v} is outside [${d.min}, ${d.max}]`);
      }
      const t0 = now();
      const r = await def.onInput(internal, { ...values }, ctx);
      computeMs += now() - t0;
      const applied = r && typeof r === "object" ? { ...values, ...r } : { ...values };
      for (const d of inputs) if (d.kind !== "TRIGGER" && applied[d.name] !== undefined) inputValues[d.name] = applied[d.name];
      return applied;
    };
    const doInit = async (/** @type {any} */ cfg, /** @type {number | undefined} */ requestedSeed, /** @type {CancelToken} */ callToken, keepJournal = false) => {
      runToken.cancel(fail("CANCELLED", "superseded by a new run"));
      stopLoop();
      await settle();
      if (internal != null && typeof def.dispose === "function") { try { await def.dispose(internal); } catch { /* best effort */ } }
      runToken = new CancelToken();
      const token = new CancelToken([runToken, callToken]);
      setStatus("INITIALIZING");
      config = cfg; seed = requestedSeed ?? randomSeed(); random = prng(seed);
      time = 0; steps = 0; checkpoints = []; applied = 0; internal = null; runId = newId("run");
      if (!keepJournal) journal = [];
      const t0 = now();
      try {
        const ctx = ctxFor(token);
        internal = await def.init(config, ctx);
        token.throwIfCancelled();
        inputValues = {};
        const defaults = Object.fromEntries(inputs.filter(d => d.kind !== "TRIGGER").map(d => [d.name, d.initial]));
        if (Object.keys(defaults).length) await applyInput(defaults, ctx);
      } catch (e) {
        token.release();
        if (token.cancelled) { setStatus("CANCELLED"); throw token.reason; }
        failWith(e);
        throw e instanceof SimError ? e : fail("INTERNAL", `init: ${/** @type {any} */ (e).message || e}`);
      }
      token.release();
      initMs = now() - t0;
      if (marks) perfMeasure(`${serviceName} init`, t0);
      if (caps.checkpointing) checkpoints.push({ step: 0, time: 0, rng: random.state, data: def.checkpoint(internal), inputs: { ...inputValues } });
      setStatus("READY");
    };
    const control = () => ({ status, position: position(), runId, speed });
    const need = (/** @type {string[]} */ allowed, /** @type {string} */ op) => {
      if (!allowed.includes(status)) throw fail("FAILED_PRECONDITION", `${op} is not allowed while ${status}`);
    };
    const LIVE = ["READY", "RUNNING", "PAUSED", "COMPLETED", "CANCELLED", "FAILED"];

    /** @type {Record<string, (req: any, call: any) => any>} */
    const handlers = {
      async Initialize(req, call) {
        if (status === "DISPOSED" || status === "INITIALIZING") need([], "Initialize");
        instanceId = req.instanceId || instanceId || newId("sim");
        recordLimit = Math.min(req.recordLimit || 0, 10000);
        marks = !!req.marks;
        record("command", "Initialize", req);
        await doInit(req.config || {}, req.seed, call.token);
        publish(true);
        return { runId, service: qualified, capabilities: caps, position: position(), status, seed, speed, initMs,
          descriptor: JSON.stringify({ package: pkg, enums: schema.enums, messages: schema.messages }), stateType: def.state, configType: def.config || "_Empty",
          inputType: def.input || "", inputs: inputs.map(({ initial, ...d }) => d),
          methods: Object.entries(commands).map(([name, c]) => ({ name, requestType: `${pkg}.${c.request}`, responseType: `${pkg}.${c.response}` })) };
      },
      Start(_, call) {
        record("command", "Start", {});
        if (status === "RUNNING") return control();
        need(["READY", "PAUSED"], "Start");
        void call;
        setStatus("RUNNING");
        startLoop();
        publish(true);
        return control();
      },
      Pause() {
        record("command", "Pause", {});
        if (status === "PAUSED") return control();
        need(["RUNNING", "READY"], "Pause");
        stopLoop();
        setStatus("PAUSED");
        publish(true);
        return control();
      },
      Resume() {
        record("command", "Resume", {});
        if (status === "RUNNING") return control();
        need(["PAUSED"], "Resume");
        setStatus("RUNNING");
        startLoop();
        publish(true);
        return control();
      },
      async Reset(req, call) {
        need([...LIVE, "CREATED"], "Reset");
        record("command", "Reset", req);
        await doInit(req.config && Object.keys(req.config).length ? req.config : config, req.reseed ? undefined : req.seed ?? seed, call.token);
        publish(true);
        return control();
      },
      async Step(req, call) {
        record("command", "Step", req);
        need(["READY", "PAUSED"], "Step");
        await settle();
        const token = new CancelToken([runToken, call.token]);
        try {
          busy = advance({ maxSteps: Math.max(1, req.count), token });
          await busy;
          if (status === "READY") setStatus("PAUSED");
        } catch (e) {
          if (!token.cancelled) failWith(e);
          throw token.cancelled ? token.reason : e;
        } finally { busy = null; token.release(); publish(true); }
        return control();
      },
      async Seek(req, call) {
        record("command", "Seek", req);
        if ((req.time === undefined) === (req.step === undefined)) throw fail("INVALID_ARGUMENT", "Seek needs exactly one of time or step");
        if (req.time !== undefined && !(req.time >= 0)) throw fail("INVALID_ARGUMENT", "Seek time must be >= 0");
        need(["READY", "RUNNING", "PAUSED", "COMPLETED"], "Seek");
        const wasRunning = status === "RUNNING";
        stopLoop();
        await settle();
        const backward = req.time !== undefined ? req.time < time : req.step < steps;
        let reason = "", reproducible = caps.deterministic;
        let token = new CancelToken([runToken, call.token]);
        try {
          if (backward) {
            if (!caps.backwardSeek) {
              reason = "backward seek is not supported by this simulator";
              return { reached: position(), exact: false, reproducible: false, reason, status, runId };
            }
            const usable = caps.checkpointing && checkpoints.filter(c => req.time !== undefined ? c.time <= req.time : c.step <= req.step).pop();
            if (usable) {
              internal = def.restore(usable.data, ctxFor(token));
              random.state = usable.rng;
              inputValues = { ...usable.inputs };
              applied = journal.findIndex(e => e.step >= usable.step);
              if (applied < 0) applied = journal.length;
              time = usable.time; steps = usable.step;
              checkpoints = checkpoints.filter(c => c.step <= usable.step);
              reason = `restored checkpoint at step ${usable.step}`;
            } else {
              const keepRun = runId;
              token.release();
              await doInit(config, seed, call.token, true);
              runId = keepRun;
              token = new CancelToken([runToken, call.token]);
              reason = "replayed from the start";
            }
            if (status === "COMPLETED" || status === "READY") setStatus("PAUSED");
          }
          busy = advance({ untilTime: req.time ?? Infinity, untilStep: req.step ?? Infinity, token });
          const why = await busy;
          if (why === "completed") reason = (reason ? reason + "; " : "") + "simulation completed before the target";
          else if (why === "idle" && req.step !== undefined) reason = (reason ? reason + "; " : "") + "no further events";
        } catch (e) {
          if (!token.cancelled) failWith(e);
          throw token.cancelled ? new SimError(token.reason?.code ?? Code.CANCELLED, token.reason?.message || "cancelled", { reached: position() }) : e;
        } finally { busy = null; token.release(); }
        const exact = req.time !== undefined ? time === req.time : steps === req.step;
        if (!exact && !reason) reason = req.time !== undefined
          ? `nearest reachable time is ${time} (the clock moves in steps of ${model === "FIXED_STEP" || model === "MONTE_CARLO" ? dt : "events"})`
          : `reached step ${steps}`;
        if (backward && !caps.deterministic) reproducible = false;
        if (status === "READY") setStatus("PAUSED");
        if (wasRunning && (status === "PAUSED" || status === "RUNNING")) { setStatus("RUNNING"); startLoop(); }
        publish(true);
        return { reached: position(), exact, reproducible, reason: reason || (caps.deterministic ? "" : "nondeterministic: state at this position may differ between runs"), status, runId };
      },
      SetSpeed(req) {
        record("command", "SetSpeed", req);
        if (!(req.speed > 0)) throw fail("INVALID_ARGUMENT", "speed must be > 0 (Infinity runs as fast as possible)");
        need([...LIVE, "CREATED"], "SetSpeed");
        speed = req.speed;
        publish(true);
        return control();
      },
      async Cancel(req) {
        record("command", "Cancel", req);
        need([...LIVE, "INITIALIZING"], "Cancel");
        runToken.cancel(fail("CANCELLED", req.reason || "cancelled"));
        stopLoop();
        await settle();
        if (!["COMPLETED", "FAILED"].includes(status)) setStatus("CANCELLED");
        runToken = new CancelToken();
        publish(true);
        return control();
      },
      async Dispose() {
        record("command", "Dispose", {});
        if (status !== "DISPOSED") {
          runToken.cancel(fail("CANCELLED", "disposed"));
          stopLoop();
          await settle();
          if (internal != null && typeof def.dispose === "function") { try { await def.dispose(internal); } catch { /* best effort */ } }
          internal = null;
          checkpoints = [];
          setStatus("DISPOSED");
          publish(true);
          for (const w of watchers) w.close();
        }
        return control();
      },
      WatchState(req, call) {
        if (status === "DISPOSED") throw fail("FAILED_PRECONDITION", "WatchState is not allowed while DISPOSED");
        const mode = req.delivery === "QUEUE" ? "QUEUE" : "COALESCE";
        const window = Math.max(1, Math.min(req.window || 2, 64)), maxQueue = Math.max(1, Math.min(req.maxQueue || 8, 1024));
        /** @type {any[]} */
        let queue = [];
        let inFlight = 0, pendingCoalesced = 0;
        const w = {
          maxRateHz: req.maxRateHz || 0,
          stats: { inFlight: 0, pending: 0, sent: 0, coalesced: 0, dropped: 0 },
          /** @param {any} snap */
          offer(snap) {
            if (inFlight < window && !queue.length) return this.send(snap, 0);
            if (mode === "COALESCE") {
              if (queue.length) { pendingCoalesced++; this.stats.coalesced++; }
              queue = [snap];
            } else {
              queue.push(snap);
              if (queue.length > maxQueue) { queue.shift(); this.stats.dropped++; pendingCoalesced++; }
            }
            this.stats.pending = queue.length;
          },
          /** @param {any} snap @param {number} skipped */
          send(snap, skipped) {
            inFlight++;
            this.stats.sent++;
            this.stats.inFlight = inFlight;
            const out = skipped ? { ...snap, coalesced: mode === "COALESCE" ? skipped : 0, dropped: mode === "QUEUE" ? skipped : 0 } : snap;
            call.stream.send(out);
          },
          close() { watchers.delete(w); call.stream.end(); },
        };
        call.stream.onAck = (/** @type {number} */ n) => {
          inFlight = Math.max(0, inFlight - n);
          w.stats.inFlight = inFlight;
          while (inFlight < window && queue.length) {
            const next = queue.shift(), skipped = pendingCoalesced;
            pendingCoalesced = 0;
            w.send(next, skipped);
          }
          w.stats.pending = queue.length;
        };
        call.token.onCancel(() => watchers.delete(w));
        watchers.add(w);
        if (status !== "CREATED") {
          try { w.offer(coerce(CONTRACT, "StateSnapshot", snapshot(), domainAny)); } catch (e) { failWith(e); }
        }
        return new Promise(() => {}); // the stream lives until cancelled or the simulator is disposed
      },
      async Input(req, call) {
        if (!def.input) throw fail("UNIMPLEMENTED", `${qualified} declares no inputs`);
        need(LIVE, "Input");
        const values = req.input || {};
        if (!Object.keys(values).length) throw fail("INVALID_ARGUMENT", "Input needs at least one value");
        record("command", "Input", values);
        await settle();
        const token = new CancelToken([runToken, call.token]);
        try {
          const at = { step: steps, time };
          const t0 = now();
          const result = await applyInput(values, ctxFor(token));
          if (marks) perfMeasure(`${serviceName} input`, t0, values);
          // Like a state-changing command: journaled so replay reproduces it, forking the timeline here.
          if (caps.backwardSeek) { journal.length = applied; journal.push({ ...at, name: "Input", req: values }); applied++; }
          return { applied: result, status, position: position(), runId };
        } finally { token.release(); publish(true); }
      },
      Inspect(req) {
        return {
          status, position: position(), runId, speed, computeMs, steps, checkpoints: checkpoints.length, recordLimit,
          watchers: [...watchers].map(w => ({ ...w.stats })), recording: req.recording ? recording.slice() : [],
        };
      },
    };

    /** @param {string} path */
    const resolveMethod = path => {
      const m = /^\/([\w.]+)\/(\w+)$/.exec(path || "");
      if (!m) return null;
      const [, svc, name] = m;
      if (svc === SERVICE && METHODS[/** @type {"Start"} */ (name)]) {
        const [request, response, stream] = METHODS[/** @type {"Start"} */ (name)];
        return { schema: CONTRACT, request, response, stream: !!stream, any: domainAny, handler: handlers[name] };
      }
      if (svc === qualified && commands[name]) {
        const c = commands[name];
        return {
          schema, request: c.request, response: c.response, any: {},
          handler: async (/** @type {any} */ req, /** @type {any} */ call) => {
            if (c.when) need(c.when, name);
            else need(LIVE, name);
            record("command", name, req);
            await settle();
            const token = new CancelToken([runToken, call.token]);
            try {
              const t0 = now(), at = { step: steps, time };
              const res = await c.handle(internal, req, ctxFor(token));
              computeMs += now() - t0;
              // A state change forks the timeline here: journaled commands that were not replayed yet are discarded.
              if (!c.readonly && caps.backwardSeek) { journal.length = applied; journal.push({ ...at, name, req }); applied++; }
              return res;
            } finally { token.release(); publish(true); }
          },
        };
      }
      return null;
    };
    return {
      schema, capabilities: caps, resolveMethod, handlers, service: qualified,
      proto: () => toProto({ package: pkg, enums: def.enums, messages: types }, {
        name: serviceName, methods: Object.fromEntries(Object.entries(commands).map(([n, c]) => [n, [c.request, c.response]])),
      }),
      get status() { return status; },
    };
  }

  /** Worker entry: defines this worker's simulator and serves it on the worker's own message port. @param {any} def */
  function simulator(def) {
    const h = host(def);
    const scope = /** @type {any} */ (root);
    if (typeof scope.postMessage !== "function" || typeof scope.addEventListener !== "function" || typeof scope.document !== "undefined")
      throw fail("FAILED_PRECONDITION", "CracktroSim.simulator() runs inside a simulator worker; use CracktroSim.create() from slides");
    const endpoint = {
      post: (/** @type {string} */ m) => scope.postMessage(m),
      listen: (/** @type {(m: any) => void} */ fn) => {
        const on = (/** @type {MessageEvent} */ e) => fn(e.data);
        scope.addEventListener("message", on);
        return () => scope.removeEventListener("message", on);
      },
    };
    const server = serve(endpoint, h.resolveMethod);
    const fatal = (/** @type {any} */ e) => server.fatal(e && (e.reason || e.error || e));
    scope.addEventListener("error", fatal);
    scope.addEventListener("unhandledrejection", fatal);
    scope.postMessage(frame({ k: "ready", id: 0 }));
    return h;
  }

  // ---------- window side ----------
  const debug = (/** @type {string} */ ns) => {
    const make = root.CracktroDebug;
    if (typeof make === "function") return make(ns);
    const off = /** @type {any} */ (() => {});
    off.enabled = false;
    return off;
  };
  const log = { life: debug("cracktro:sim:life"), rpc: debug("cracktro:sim:rpc"), snap: debug("cracktro:sim:snap") };
  let instrumentAll = false;
  const instrumented = () => instrumentAll || log.rpc.enabled || log.snap.enabled;

  /** Live simulator handles, addressable as "<slideId>/<name>". @type {Map<string, any>} */
  const registry = new Map();
  /** Bounded lifecycle event log (creation, initialization, cancellation, termination, failures). @type {any[]} */
  const events = [];
  const EVENT_LIMIT = 256;
  const event = (/** @type {any} */ e) => {
    events.push({ at: now(), ...e });
    if (events.length > EVENT_LIMIT) events.shift();
    log.life("%s %s %o", e.address, e.type, e.detail ?? "");
  };

  /**
   * Resolves a model to the absolute URL of a same-origin .js file, the only code a simulator worker loads.
   * @param {any} model @param {string} base
   */
  function modelFile(model, base) {
    if (typeof model !== "string" || !model)
      throw fail("INVALID_ARGUMENT", "a simulator model must be the URL of a .js file that calls CracktroSim.simulator(); inline function models are refused (Cracktro never runs inline code)");
    let url;
    try { url = new URL(model, base); } catch { url = null; }
    const origin = (() => { try { return new URL(base).origin; } catch { return ""; } })();
    if (!url || !/^(https?|file):$/.test(url.protocol) || url.origin !== origin || !/\.js$/.test(url.pathname))
      throw fail("INVALID_ARGUMENT", `a simulator model must be a same-origin .js file, not ${String(model).slice(0, 80)}`);
    return url.href;
  }
  /** @param {any} opts */
  function spawn(opts) {
    if (typeof opts.worker === "function") return opts.worker();
    if (!opts.model) throw fail("INVALID_ARGUMENT", "create() needs a model (the URL of a .js file) or a worker factory");
    if (typeof opts.model !== "string") modelFile(opts.model, "");
    if (typeof root.Worker !== "function") throw fail("UNAVAILABLE", "Web Workers are unavailable; simulators never run on the main thread");
    if (!SELF_URL) throw fail("UNAVAILABLE", "load engine/sim.js as a browser module so simulator workers can start from it");
    const file = modelFile(opts.model, root.location?.href || SELF_URL);
    if (new URL(file).origin !== new URL(SELF_URL).origin) throw fail("INVALID_ARGUMENT", "a simulator model must share engine/sim.js's origin");
    const url = new URL(SELF_URL);
    url.searchParams.set("model", file);
    return new root.Worker(url, { type: "module", name: `${WORKER_PREFIX}${opts.name || "sim"}` });
  }
  /**
   * Only the worker URL selects the reviewed model. Buffer early RPCs until it registers.
   * @param {any} scope
   */
  async function workerBoot(scope, load = (/** @type {string} */ file) => import(file)) {
    const pending = [];
    const enqueue = (/** @type {MessageEvent} */ e) => pending.push(e.data);
    scope.addEventListener("message", enqueue);
    try {
      const url = new URL(scope.location.href);
      await load(modelFile(url.searchParams.get("model"), url.href));
    } catch (err) {
      scope.postMessage(frame({ k: "fatal", s: toStatus(err) }));
      return;
    } finally {
      scope.removeEventListener("message", enqueue);
    }
    for (const data of pending) scope.dispatchEvent(new MessageEvent("message", { data }));
  }
  const raf = (/** @type {() => void} */ fn) => typeof root.requestAnimationFrame === "function" ? root.requestAnimationFrame(fn) : setTimeout(fn, 16);
  const caf = (/** @type {any} */ h) => typeof root.cancelAnimationFrame === "function" ? root.cancelAnimationFrame(h) : clearTimeout(h);
  /** @param {any} obj @param {string} path */
  const pick = (obj, path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);

  let serial = 0;
  let sliderSerial = 0;
  /**
   * Spawns one simulator worker, initializes it and starts watching its state. Every call gets its own worker,
   * state, clock and lifecycle; failures stay inside the instance.
   * @param {any} opts @param {ReturnType<typeof groupClock> | null} [sync]
   */
  function create(opts = {}, sync = null) {
    const name = opts.name || `sim${++serial}`, slideId = opts.slide || "";
    let address = slideId ? `${slideId}/${name}` : name;
    if (registry.has(address)) address = `${address}#${++serial}`;
    const timeout = opts.timeout ?? 5000, closeTimeout = opts.closeTimeout ?? 250;
    const instanceId = newId(name);
    const stats = {
      rpc: /** @type {Record<string, { count: number, errors: number, totalMs: number, maxMs: number }>} */ ({}),
      calls: /** @type {any[]} */ ([]),
      snapshots: { received: 0, delivered: 0, frames: 0, frameCoalesced: 0, stale: 0, coalesced: 0, dropped: 0, bytes: 0, lastBytes: 0, rateHz: 0 },
      computeMs: 0, terminated: /** @type {string | null} */ (null),
    };
    const recordCalls = opts.record ?? 0;
    let status = "CREATED", latest = /** @type {any} */ (null), runId = "", closed = false, closing = /** @type {Promise<void> | null} */ (null);
    /** @type {Set<string>} */
    const retired = new Set();
    let lastSeq = -1, lastAt = 0;
    /** @type {any} */
    let info = null;
    // Until Initialize returns the simulator's descriptor, domain payloads ("*") are checked by the worker alone.
    /** @type {Record<string, [any, string]>} */
    let anyTypes = {
      "InitializeRequest.config": [null, "*"], "ResetRequest.config": [null, "*"], "StateSnapshot.state": [null, "*"],
      "InputRequest.input": [null, "*"], "InputResponse.applied": [null, "*"], "StateSnapshot.inputs": [null, "*"],
    };
    /** @type {any} */
    let domain = null;
    /** @type {Set<(s: any) => void>} */
    const listeners = new Set();
    /** @type {Set<(s: any) => void>} */
    const frameListeners = new Set();
    let frame = /** @type {any} */ (null), frameDirty = false;

    let worker;
    try { worker = spawn({ ...opts, name }); } catch (e) {
      event({ address, type: "failed", detail: /** @type {any} */ (e).message });
      throw e;
    }
    /** @type {Set<(m: any) => void>} */
    const inbox = new Set();
    const onMessage = (/** @type {any} */ e) => { for (const fn of inbox) fn(e.data); };
    const onError = (/** @type {any} */ e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      crash(fail("UNAVAILABLE", `simulator worker failed: ${(e && (e.message || e.error?.message)) || "error"}`));
    };
    worker.addEventListener("message", onMessage);
    worker.addEventListener("error", onError);
    worker.addEventListener("messageerror", onError);
    const endpoint = {
      post: (/** @type {string} */ m) => { if (!stats.terminated) worker.postMessage(m); },
      listen: (/** @type {(m: any) => void} */ fn) => { inbox.add(fn); return () => inbox.delete(fn); },
    };
    const ch = channel(endpoint, { onStale: () => { stats.snapshots.stale++; }, onFatal: e => crash(e) });
    const base = (/** @type {string} */ m) => {
      const [request, response, stream] = METHODS[/** @type {"Start"} */ (m)];
      return { schema: CONTRACT, request, response, stream: !!stream, any: anyTypes };
    };

    const timed = async (/** @type {string} */ method, /** @type {() => Promise<any>} */ run) => {
      const t0 = now(), s = stats.rpc[method] || (stats.rpc[method] = { count: 0, errors: 0, totalMs: 0, maxMs: 0 });
      s.count++;
      let error = "";
      try {
        return await run();
      } catch (e) {
        s.errors++;
        error = /** @type {any} */ (e).codeName || /** @type {any} */ (e).message;
        log.rpc("%s %s failed: %s", address, method, /** @type {any} */ (e).message);
        throw e;
      } finally {
        const ms = now() - t0;
        s.totalMs += ms; s.maxMs = Math.max(s.maxMs, ms);
        if (instrumented()) perfMeasure(`${address} ${method}`, t0, error ? { error } : undefined);
        if (instrumented() || recordCalls) {
          stats.calls.push({ method, ms, at: t0, error });
          if (stats.calls.length > Math.max(64, recordCalls)) stats.calls.shift();
          log.rpc("%s %s %dms", address, method, Math.round(ms));
        }
      }
    };
    const track = (/** @type {any} */ res) => {
      if (res && typeof res.status === "string") status = res.status;
      if (res && res.runId && res.runId !== runId) { if (runId) retired.add(runId); runId = res.runId; }
      return res;
    };
    const unary = (/** @type {string} */ method, /** @type {any} */ req, /** @type {any} */ o = {}) => {
      if (closed) return Promise.reject(fail("FAILED_PRECONDITION", `${address} is closed`));
      return timed(method, () => ch.call(`/${SERVICE}/${method}`, base(method), req, { timeout, ...o })).then(track);
    };
    const control = sync ? () => Promise.reject(fail("FAILED_PRECONDITION", `${address}: use the synchronized group clock`)) : unary;

    const reportListenerError = (/** @type {any} */ e) => {
      event({ address, type: "listener-error", detail: e?.message || String(e) });
      setTimeout(() => { throw e; });
    };
    const flushFrame = (snap = latest) => {
      frame = null;
      if (!frameDirty || !snap || closed) return;
      frameDirty = false;
      stats.snapshots.frames++;
      const t0 = now();
      for (const fn of [...frameListeners]) try { fn(snap); } catch (e) { reportListenerError(e); }
      if (instrumented()) perfMeasure(`${address} frame`, t0, { sequence: snap.sequence });
    };
    const deliver = (/** @type {any} */ snap, /** @type {number} */ bytes) => {
      const sn = stats.snapshots;
      sn.received++;
      // stale: a closed handle, a retired run (Reset/Initialize superseded it) or an out-of-order sequence
      if (closed || retired.has(snap.runId) || snap.sequence <= lastSeq) { sn.stale++; return; }
      if (runId && snap.runId !== runId) retired.add(runId);
      runId = snap.runId;
      lastSeq = snap.sequence;
      status = snap.status;
      sn.coalesced += snap.coalesced; sn.dropped += snap.dropped;
      stats.computeMs = snap.computeMs;
      const t = now();
      if (lastAt) sn.rateHz = sn.rateHz * 0.8 + (1000 / Math.max(1, t - lastAt)) * 0.2;
      lastAt = t;
      // JSON frame length in UTF-16 code units (== bytes for ASCII payloads); free to measure, so always on
      sn.bytes += bytes; sn.lastBytes = bytes;
      latest = Object.freeze(snap);
      log.snap("%s #%d t=%d %s", address, snap.sequence, snap.position.time, snap.status);
      for (const fn of [...listeners]) { sn.delivered++; try { fn(latest); } catch (e) { reportListenerError(e); } }
      if (frameListeners.size) {
        if (frameDirty) sn.frameCoalesced++;
        frameDirty = true;
        if (!sync && !frame) frame = raf(() => flushFrame());
      }
      sync?.check();
      if (snap.error) event({ address, type: "error", detail: snap.error });
    };

    function terminate(/** @type {string} */ why) {
      if (stats.terminated) return;
      stats.terminated = why;
      closed = true;
      if (frame) { caf(frame); frame = null; }
      listeners.clear(); frameListeners.clear();
      worker.removeEventListener("message", onMessage);
      worker.removeEventListener("error", onError);
      worker.removeEventListener("messageerror", onError);
      try { worker.terminate(); } catch { /* already gone */ }
      inbox.clear();
      if (registry.get(address) === handle) registry.delete(address);
      event({ address, type: "terminated", detail: why });
    }
    function crash(/** @type {SimError} */ e) {
      if (closed) return;
      status = "FAILED";
      event({ address, type: "failed", detail: e.message });
      terminate("failed");
      ch.close(e);
      sync?.abort(e);
      try { opts.onError?.(e); } catch (err) { reportListenerError(err); }
    }

    // Input: latest-wins. While one Input RPC is in flight, later values merge into a single pending request
    // (a dragged slider sends its newest value, not every intermediate one). Triggers are never merged.
    /** @type {{ values: any, o: any, promise: Promise<any>, resolve: (v: any) => void, reject: (e: any) => void } | null} */
    let inputNext = null;
    let inputBusy = false;
    const sendInput = () => {
      const p = /** @type {NonNullable<typeof inputNext>} */ (inputNext);
      inputNext = null;
      inputBusy = true;
      handle.ready.then(() => unary("Input", { input: p.values }, p.o)).then(p.resolve, p.reject)
        .finally(() => { inputBusy = false; if (inputNext) sendInput(); });
    };
    const descriptor = (/** @type {string} */ name) => {
      const d = (info?.inputs || []).find((/** @type {any} */ x) => x.name === name);
      if (!d) throw fail("NOT_FOUND", `${address} declares no input ${name}`);
      return d;
    };
    const kit = (/** @type {string} */ what) => {
      if (!root.CracktroKnobs) throw fail("FAILED_PRECONDITION", `${what}() needs knobs.js: await CracktroSim.knobs() first`);
      return root.CracktroKnobs;
    };
    // Keys a focused control uses itself, kept from the deck's navigation.
    const OWN_KEYS = {
      range: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"],
      select: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown", " ", "Enter"],
      press: [" ", "Enter"],
    };

    const handle = {
      name, address, instanceId, slide: slideId, worker,
      get status() { return status; },
      get runId() { return runId; },
      get position() { return latest ? latest.position : { time: 0, step: 0 }; },
      get capabilities() { return info?.capabilities ?? null; },
      get info() { return info; },
      get closed() { return closed; },
      /** Resolves with the InitializeResponse once the worker is initialized. */
      ready: /** @type {Promise<any>} */ (/** @type {unknown} */ (null)),
      latest: () => latest,
      start: (/** @type {any} */ o) => control("Start", {}, o),
      pause: (/** @type {any} */ o) => control("Pause", {}, o),
      resume: (/** @type {any} */ o) => control("Resume", {}, o),
      reset: (/** @type {any} */ req = {}, /** @type {any} */ o) => control("Reset", req, o),
      step: (count = 1, /** @type {any} */ o) => control("Step", { count }, o),
      seek: (/** @type {{ time?: number, step?: number }} */ target, /** @type {any} */ o) => control("Seek", target, o),
      setSpeed: (/** @type {number} */ speed, /** @type {any} */ o) => control("SetSpeed", { speed }, o),
      cancel: (reason = "", /** @type {any} */ o) => unary("Cancel", { reason }, o).then(r => { event({ address, type: "cancelled", detail: reason }); return r; }),
      dispose: (/** @type {any} */ o) => unary("Dispose", {}, o),
      inspect: (recording = false, /** @type {any} */ o) => unary("Inspect", { recording }, o),
      /** Calls a simulator-specific RPC declared in its `commands`; request and response are checked against its types. */
      async call(/** @type {string} */ method, /** @type {any} */ req = {}, /** @type {any} */ o = {}) {
        if (closed) throw fail("FAILED_PRECONDITION", `${address} is closed`);
        await handle.ready;
        const d = info.methods.find((/** @type {any} */ m) => m.name === method);
        if (!d) throw fail("UNIMPLEMENTED", `${info.service} has no method ${method}`);
        const local = (/** @type {string} */ t) => t.slice(t.lastIndexOf(".") + 1);
        return timed(method, () => ch.call(`/${info.service}/${method}`,
          { schema: domain, request: local(d.requestType), response: local(d.responseType), any: {} }, req, { timeout, ...o }));
      },
      /** Typed client: handle.commands.Arrive(req) is handle.call("Arrive", req). */
      commands: /** @type {Record<string, (req?: any, o?: any) => Promise<any>>} */ ({}),
      /** Called with every accepted snapshot, synchronously on arrival. Returns an unsubscribe function. */
      subscribe(/** @type {(s: any) => void} */ fn) { listeners.add(fn); if (latest) fn(latest); return () => { listeners.delete(fn); }; },
      /** Called at most once per animation frame with the latest snapshot (requestAnimationFrame-aligned). */
      onFrame(/** @type {(s: any) => void} */ fn) {
        frameListeners.add(fn);
        if (latest && !closed) {
          frameDirty = true;
          if (sync) sync.scheduleFrame();
          else if (!frame) frame = raf(() => flushFrame());
        }
        return () => { frameListeners.delete(fn); };
      },
      /**
       * Writes one state field (dot path into snapshot.state, or a function of the snapshot) to an element each frame:
       * textContent by default, or an attribute (`attr`), a style or CSS custom property (`style`), or a DOM property (`prop`).
       */
      bind(/** @type {any} */ el, /** @type {string | ((s: any) => any)} */ path, /** @type {any} */ o = {}) {
        const read = typeof path === "function" ? path : (/** @type {any} */ s) => pick(s.state, path);
        let last = /** @type {any} */ (undefined);
        return handle.onFrame(s => {
          const raw = read(s), v = o.format ? o.format(raw, s) : raw;
          if (v === last) return;
          last = v;
          if (o.attr) el.setAttribute(o.attr, String(v));
          else if (o.style) el.style.setProperty(o.style, String(v));
          else if (o.prop) el[o.prop] = v;
          else el.textContent = v == null ? "" : String(v);
        });
      },
      /** The simulator's declared inputs (InputDescriptor[]), available once ready. */
      get inputs() { return info?.inputs ?? []; },
      /**
       * Sends user input (a partial Input message) to the simulator. Values are typed and range-checked by the worker,
       * which applies them through onInput(), journals them and publishes a snapshot whose `inputs` holds the current
       * values. Non-trigger values are coalesced latest-wins while a request is in flight.
       */
      input(/** @type {Record<string, any>} */ values, /** @type {any} */ o = {}) {
        if (closed) return Promise.reject(fail("FAILED_PRECONDITION", `${address} is closed`));
        const triggers = (info?.inputs || []).filter((/** @type {any} */ d) => d.kind === "TRIGGER").map((/** @type {any} */ d) => d.name);
        if (Object.keys(values).some(k => triggers.includes(k))) return handle.ready.then(() => unary("Input", { input: values }, o));
        if (inputNext) { Object.assign(inputNext.values, values); inputNext.o = o; return inputNext.promise; }
        /** @type {any} */
        let resolve, reject;
        const promise = new Promise((a, b) => { resolve = a; reject = b; });
        inputNext = { values: { ...values }, o, promise, resolve, reject };
        if (!inputBusy) sendInput();
        return promise;
      },
      /**
       * Wires an existing form element to input `name`: <input type=range|number> for RANGE, a checkbox for TOGGLE,
       * a <select> for CHOICE, a <button> for TRIGGER (sends `value` or the declared default). Copies min/max/step,
       * sends on user edits, reflects snapshot.inputs back each frame (not while the user is editing it), keeps the
       * control's own keys away from deck navigation, and returns a function that unwires it.
       */
      control(/** @type {any} */ el, /** @type {string} */ name, /** @type {{ value?: any, format?: (v: any) => string }} */ o = {}) {
        const d = descriptor(name);
        const type = (domain?.messages?.[info.inputType]?.[name] || [])[1];
        const fmt = o.format || ((/** @type {any} */ v) => d.unit ? `${v} ${d.unit}` : String(v));
        /** @type {(() => void)[]} */
        const off = [];
        const on = (/** @type {string} */ ev, /** @type {(e: any) => void} */ fn) => { el.addEventListener(ev, fn); off.push(() => el.removeEventListener(ev, fn)); };
        const keys = d.kind === "RANGE" ? OWN_KEYS.range : d.kind === "CHOICE" ? OWN_KEYS.select : OWN_KEYS.press;
        on("keydown", e => { if (keys.includes(e.key)) e.stopPropagation(); });
        const send = (/** @type {any} */ v) => handle.input({ [name]: v }).catch(e => event({ address, type: "input-error", detail: e.message }));
        let editedAt = 0;
        if (d.kind === "TRIGGER") {
          on("click", () => send(o.value ?? (type === "bool" ? true : d.defaultValue)));
        } else if (d.kind === "TOGGLE") {
          on("change", () => { editedAt = now(); send(!!el.checked); });
        } else if (d.kind === "CHOICE") {
          if (el.tagName === "SELECT" && !el.options.length) for (const c of d.choices) el.add(new Option(c, c));
          on("change", () => { editedAt = now(); send(el.value); });
        } else {
          for (const k of ["min", "max", "step"]) if (Number.isFinite(d[k])) el[k] = String(d[k]);
          on("input", () => {
            editedAt = now();
            const v = Number(el.value);
            el.setAttribute("aria-valuetext", fmt(v));
            send(v);
          });
        }
        if (d.kind !== "TRIGGER") {
          off.push(handle.onFrame(s => {
            const v = s.inputs?.[name];
            if (v === undefined || now() - editedAt < 500) return;
            if (d.kind === "TOGGLE") el.checked = !!v;
            else if (String(el.value) !== String(v)) {
              el.value = String(v);
              if (d.kind === "RANGE") el.setAttribute("aria-valuetext", fmt(v));
            }
          }));
        }
        return () => { for (const fn of off.splice(0)) fn(); };
      },
      /**
       * Builds an unstyled, labelled range control for a declared RANGE input.
       * Style its `.cr-sim-slider*` classes, or add `className` to the root.
       */
      slider(/** @type {string} */ name, /** @type {{ className?: string, format?: (v: number) => string, hint?: string, ticks?: boolean }} */ o = {}) {
        const d = descriptor(name);
        if (d.kind !== "RANGE") throw fail("INVALID_ARGUMENT", `${address} input ${name} is not a range`);
        if (!root.document?.createElement) throw fail("UNAVAILABLE", "slider() requires a document");
        const doc = root.document;
        const fmt = o.format || ((/** @type {number} */ v) => d.unit ? `${v} ${d.unit}` : String(v));
        const box = doc.createElement("div");
        box.className = `cr-sim-slider${o.className ? ` ${o.className}` : ""}`;
        const label = doc.createElement("label");
        label.className = "cr-sim-slider-label";
        label.textContent = d.label;
        const input = doc.createElement("input");
        input.className = "cr-sim-slider-input";
        input.type = "range";
        input.value = String(d.defaultValue);
        if (d.help) input.title = d.help;
        const id = `cr-sim-slider-hint-${++sliderSerial}`;
        if (o.hint) {
          const hint = doc.createElement("span");
          hint.className = "cr-sim-slider-hint";
          hint.id = id;
          hint.textContent = o.hint;
          input.setAttribute("aria-describedby", id);
          box.append(hint);
        }
        const output = doc.createElement("output");
        output.className = "cr-sim-slider-value";
        output.setAttribute("aria-live", "off");
        label.append(input, output);
        box.append(label);
        const tickBox = doc.createElement("div");
        tickBox.className = "cr-sim-slider-ticks";
        tickBox.setAttribute("aria-hidden", "true");
        /** @type {{ value: number, el: any }[]} */
        const stopEls = [];
        if (o.ticks !== false) {
          const steps = Math.floor((d.max - d.min) / d.step);
          const values = steps <= 20
            ? Array.from({ length: steps + 1 }, (_, i) => d.min + i * d.step)
            : [d.min, d.max];
          if (values.at(-1) !== d.max) values.push(d.max);
          for (const value of values) {
            const tick = doc.createElement("span");
            tick.className = "cr-sim-slider-tick";
            tick.textContent = fmt(value);
            tickBox.append(tick);
            stopEls.push({ value, el: tick });
          }
          box.append(tickBox);
        }
        const render = (/** @type {number} */ value) => {
          output.textContent = fmt(value);
          input.setAttribute("aria-valuetext", fmt(value));
          input.style?.setProperty("--cr-sim-slider-fill", String((value - d.min) / (d.max - d.min)));
          for (const stop of stopEls) stop.el.classList.toggle("selected", stop.value === value);
        };
        const changed = () => render(Number(input.value));
        input.addEventListener("input", changed);
        render(d.defaultValue);
        const unwire = handle.control(input, name, { format: fmt });
        const unframe = handle.onFrame(snapshot => {
          const value = snapshot.inputs?.[name];
          if (value !== undefined) render(value);
        });
        let closed = false;
        return {
          el: box, input, output, ticks: tickBox,
          close() {
            if (closed) return;
            closed = true;
            unwire();
            unframe();
            input.removeEventListener("input", changed);
          },
        };
      },
      /**
       * Builds a minimal, accessible panel of labelled controls for the declared inputs (all, or `names`), wired with
       * control(). Unstyled apart from class names (`cr-sim-inputs`, `cr-sim-input`); place it in the slide yourself.
       */
      widget(/** @type {string[]} */ names) {
        const doc = root.document;
        const box = doc.createElement("div");
        box.className = "cr-sim-inputs";
        box.setAttribute("role", "group");
        box.setAttribute("aria-label", "Simulation inputs");
        for (const d of handle.inputs.filter((/** @type {any} */ x) => !names || names.includes(x.name))) {
          const row = doc.createElement(d.kind === "TRIGGER" ? "div" : "label");
          row.className = "cr-sim-input";
          let el;
          if (d.kind === "TRIGGER") { el = doc.createElement("button"); el.type = "button"; el.textContent = d.label; }
          else if (d.kind === "CHOICE") el = doc.createElement("select");
          else { el = doc.createElement("input"); el.type = d.kind === "TOGGLE" ? "checkbox" : "range"; }
          if (d.help) el.title = d.help;
          if (d.kind !== "TRIGGER") {
            const text = doc.createElement("span");
            text.textContent = d.label;
            row.append(text);
          }
          row.append(el);
          if (d.kind === "RANGE") {
            const out = doc.createElement("output");
            row.append(out);
            handle.onFrame(s => { const v = s.inputs?.[d.name]; if (v !== undefined) out.textContent = d.unit ? `${v} ${d.unit}` : String(v); });
          }
          handle.control(el, d.name);
          box.append(row);
        }
        return box;
      },
      /**
       * Builds a hardware-style control (knobs.js) for one declared input, honouring the model's `control` hint unless
       * `o.as` overrides it, and wires it like control(). Needs the kit: `await CracktroSim.knobs()` first.
       */
      knob(/** @type {string} */ name, /** @type {any} */ o = {}) { return kit("knob").bind(handle, name, o); },
      /** Builds a two-thumb band (knobs.js) over two RANGE inputs, [low, high]. Needs `await CracktroSim.knobs()`. */
      band(/** @type {[string, string]} */ names, /** @type {any} */ o = {}) { return kit("band").simBand(handle, names, o); },
      /** Builds a knobs.js control panel for the declared inputs (or a row layout), with an optional reset button. */
      panel(/** @type {any} */ layout, /** @type {any} */ o = {}) { return kit("panel").simPanel(handle, layout, o); },
      /** Graceful shutdown: Dispose within `timeout` (default closeTimeout), then always terminate the worker. */
      close(/** @type {{ timeout?: number }} */ o = {}) {
        if (closing) return closing;
        if (closed) return (closing = Promise.resolve());
        if (sync && !sync.closed) return sync.leave(o);
        const t = o.timeout ?? closeTimeout;
        // Free the locator at once: a re-entered slide's new instance takes it over while this one shuts down.
        if (registry.get(address) === handle) registry.delete(address);
        closing = (async () => {
          let graceful = false;
          if (t > 0) try { await ch.call(`/${SERVICE}/Dispose`, base("Dispose"), {}, { timeout: t }); graceful = true; } catch { /* unresponsive: forced */ }
          status = "DISPOSED";
          terminate(graceful ? "disposed" : "forced");
          const e = fail("CANCELLED", `${address} closed`);
          ch.close(e);
        })();
        return closing;
      },
      stats: () => ({ ...stats, rpc: { ...stats.rpc }, calls: stats.calls.slice(), snapshots: { ...stats.snapshots } }),
    };
    sync?.join(name, timeout, step => unary("Seek", { step }), snap => {
      if (frameListeners.size) { frameDirty = true; flushFrame(snap); }
    });
    registry.set(address, handle);
    event({ address, type: "created", detail: typeof opts.model === "string" ? opts.model : "" });

    handle.ready = (async () => {
      status = "INITIALIZING";
      const req = { instanceId, ...(opts.seed !== undefined ? { seed: opts.seed } : {}), recordLimit: opts.recordLimit ?? 0, config: opts.config ?? {}, marks: !!(opts.marks ?? instrumented()) };
      const res = await unary("Initialize", req, { timeout: opts.initTimeout ?? Math.max(timeout, 10000) });
      info = res;
      domain = JSON.parse(res.descriptor);
      const inputAny = /** @type {[any, string]} */ (res.inputType ? [domain, res.inputType] : [null, "*"]);
      anyTypes = {
        "InitializeRequest.config": [domain, res.configType], "ResetRequest.config": [domain, res.configType], "StateSnapshot.state": [domain, res.stateType],
        "InputRequest.input": inputAny, "InputResponse.applied": inputAny, "StateSnapshot.inputs": inputAny,
      };
      for (const m of res.methods) handle.commands[m.name] = (req, o) => handle.call(m.name, req, o);
      event({ address, type: "initialized", detail: `run ${res.runId} in ${Math.round(res.initMs)}ms` });
      if (!closed) {
        ch.call(`/${SERVICE}/WatchState`, base("WatchState"), {
          delivery: opts.delivery?.mode === "queue" ? "QUEUE" : "COALESCE", window: opts.delivery?.window ?? 2,
          maxQueue: opts.delivery?.maxQueue ?? 8, maxRateHz: opts.delivery?.maxRateHz ?? 0,
        }, { onMessage: deliver }).catch(e => sync?.abort(e));
      }
      return res;
    })();
    handle.ready.catch(e => { if (!closed) { status = "FAILED"; event({ address, type: "init-failed", detail: e.message }); } });
    return handle;
  }

  /**
   * Drive paused fixed-step workers to common integer checkpoints. A Seek reply and its
   * WatchState snapshot travel independently, so neither alone releases a frame.
   * @param {Record<string, any>} sims @param {(error: SimError) => void} report
   * @param {(options?: {timeout?: number}) => Promise<void>} leave
   */
  function groupClock(sims, report, leave) {
    /** @type {{name: string, seek: (step: number) => Promise<any>, draw: (snapshot: any) => void, stride: number}[]} */
    const members = [];
    const listeners = new Set();
    let hz = 0, step = 0, target = 0, running = false, closed = false, due = 0, snapshotTimeout = 0;
    let timer = /** @type {any} */ (null), frame = /** @type {any} */ (null);
    /** @type {Record<string, any> | null} */
    let matched = null;
    /** @type {Promise<void> | null} */
    let busy = null;
    /** @type {{resolve: () => void, reject: (e: SimError) => void} | null} */
    let waiting = null;
    const position = () => ({ step, time: hz ? step / hz : 0 });
    const scheduleFrame = () => {
      if (closed || !matched || frame !== null) return;
      frame = raf(() => {
        frame = null;
        const batch = matched;
        if (!batch || closed) return;
        for (const m of members) if (!closed) m.draw(batch[m.name]);
        for (const fn of [...listeners]) {
          if (closed) break;
          try { fn(batch, position()); } catch (error) { setTimeout(() => { throw error; }); }
        }
      });
    };
    const close = (error = fail("CANCELLED", "group clock closed")) => {
      closed = true;
      running = false;
      clearTimeout(timer);
      if (frame !== null) caf(frame);
      listeners.clear();
      matched = null;
      waiting?.reject(error);
    };
    const abort = (/** @type {SimError} */ error) => {
      if (closed) return;
      if (!(error instanceof SimError)) error = fromStatus(toStatus(error));
      close(error);
      report(error);
    };
    const check = () => {
      if (closed || !hz || (busy && !waiting)) return;
      const batch = /** @type {Record<string, any>} */ ({});
      for (const { name, stride } of members) {
        const sim = sims[name], snap = sim.latest();
        if (!snap || snap.runId !== sim.runId) return;
        if (snap.error || !["READY", "PAUSED"].includes(snap.status))
          return abort(fail("FAILED_PRECONDITION", `${name}: ${snap.error || snap.status}`));
        if (snap.position.step !== target * stride) return;
        batch[name] = snap;
      }
      step = target;
      matched = Object.freeze(batch);
      waiting?.resolve();
      scheduleFrame();
    };
    const move = async (/** @type {number} */ next) => {
      target = next;
      if (next !== step) {
        await Promise.all(members.map(async m => {
          const result = await m.seek(next * m.stride);
          if (!result.exact) throw fail("FAILED_PRECONDITION", `${m.name}: ${result.reason}`);
        }));
      }
      if (closed) throw fail("CANCELLED", "group clock closed");
      let timeout;
      try {
        await new Promise((resolve, reject) => {
          waiting = { resolve: () => resolve(undefined), reject };
          timeout = setTimeout(() => reject(fail("DEADLINE_EXCEEDED", `missing synchronized snapshots at step ${target}`)), snapshotTimeout);
          check();
        });
      } finally { clearTimeout(timeout); waiting = null; }
    };
    const advance = async (/** @type {number} */ next) => {
      if (closed || busy || !hz) throw fail("FAILED_PRECONDITION", "group clock is not idle");
      if (!Number.isSafeInteger(next) || next < 0 || members.some(m => !Number.isSafeInteger(next * m.stride)))
        throw fail("INVALID_ARGUMENT", "group step must be a nonnegative safe integer for every worker");
      if (next < step && members.some(m => !sims[m.name].capabilities.backwardSeek))
        throw fail("FAILED_PRECONDITION", "not all group members support backward seek");
      try { busy = move(next); await busy; }
      catch (error) { abort(error); throw error; }
      finally { busy = null; }
    };
    // Only one batch in flight. Slow groups slow together rather than queueing missed ticks.
    const schedule = () => {
      due = Math.max(now(), due + 1000 / hz);
      timer = setTimeout(async () => {
        if (!running) return;
        try { await advance(step + 1); } catch (error) { abort(error); return; }
        if (running) schedule();
      }, Math.max(0, due - now()));
    };
    const clock = {
      get hz() { return hz; }, get running() { return running; }, get position() { return position(); },
      start() {
        if (running) return;
        if (closed || busy || !hz) throw fail("FAILED_PRECONDITION", "group clock is not idle");
        running = true;
        due = now();
        schedule();
      },
      async pause() { running = false; clearTimeout(timer); await busy; },
      async seek(/** @type {number} */ next) {
        if (running) throw fail("FAILED_PRECONDITION", "pause the group before seeking");
        await advance(next);
      },
      async step(count = 1) {
        if (!Number.isSafeInteger(count) || count < 1) throw fail("INVALID_ARGUMENT", "step count must be a positive integer");
        await clock.seek(step + count);
      },
      onFrame(/** @type {Function} */ fn) {
        listeners.add(fn);
        scheduleFrame();
        return () => listeners.delete(fn);
      },
    };
    return {
      clock, check, scheduleFrame, abort, close, leave, get closed() { return closed; },
      join(/** @type {string} */ name, /** @type {number} */ timeout, /** @type {(step: number) => Promise<any>} */ seek, /** @type {(snap: any) => void} */ draw) {
        members.push({ name, seek, draw, stride: 0 });
        snapshotTimeout = Math.max(snapshotTimeout, timeout > 0 ? timeout : 5000);
      },
      async open() {
        if (!members.length) throw fail("INVALID_ARGUMENT", "sync needs at least one simulator");
        for (const m of members) {
          const { model, dt } = sims[m.name].capabilities;
          const rate = Math.round(1 / dt);
          if (model !== "FIXED_STEP" || !Number.isSafeInteger(rate) || rate < 1 || dt !== 1 / rate)
            throw fail("INVALID_ARGUMENT", `${m.name}: sync requires a fixed step at an integer rate`);
          m.stride = rate;
          // Greatest common divisor: e.g. 100 and 60 steps/s meet 20 times/s.
          let b = rate;
          while (b) [hz, b] = [b, hz % b];
        }
        for (const m of members) m.stride /= hz;
        await advance(0);
      },
    };
  }

  /**
   * Ties simulators to a Cracktro slide: created (fresh workers) and initialized on enter, closed on leave within
   * `closeTimeout`, then terminated. Rapid navigation is safe: a newer enter or a leave invalidates pending setup.
   * @param {any} slide @param {CracktroDeck.Sim.AttachSpec} spec
   */
  function attach(slide, spec) {
    if (!slide || !spec || !spec.sims) throw fail("INVALID_ARGUMENT", "attach(slide, { sims: { name: options } })");
    const enter = slide.enter, leave = slide.leave;
    let generation = 0;
    let teardown = Promise.resolve();
    /** @type {Record<string, any> | null} */
    let live = null;
    /** @type {ReturnType<typeof groupClock> | null} */
    let sync = null;
    const group = {
      get sims() { return live; },
      get clock() { return sync?.clock ?? null; },
      async open() {
        const g = ++generation;
        if (live) await shut();
        if (g !== generation) return;
        /** @type {Record<string, any>} */
        const sims = {};
        const report = (/** @type {SimError} */ error) => {
          if (g !== generation) return;
          shut();
          event({ address: slide.id, type: "sync-failed", detail: error.message });
          if (!spec.onError) console.error("CracktroSim sync:", error);
          else try { spec.onError(error); } catch (e) { setTimeout(() => { throw e; }); }
        };
        const coordinator = sync = spec.sync ? groupClock(sims, report, group.close) : null;
        for (const [name, o] of Object.entries(spec.sims)) {
          try { sims[name] = create({ closeTimeout: spec.closeTimeout, ...o, name, slide: slide.id || "" }, coordinator); } catch (e) { sims[name] = { name, status: "FAILED", error: e, closed: true }; }
        }
        live = sims;
        if (coordinator) {
          try {
            await Promise.all(Object.values(sims).map(s => s.ready ?? Promise.reject(s.error)));
            if (g !== generation) return;
            await coordinator.open();
            if (g !== generation) return;
            if (spec.autostart !== false) coordinator.clock.start();
            spec.ready?.(sims, slide, coordinator.clock);
          } catch (error) {
            if (g !== generation) return;
            coordinator.abort(error);
            await teardown;
            throw error;
          }
          return;
        }
        await Promise.allSettled(Object.values(sims).map(async s => {
          if (!s.ready) return;
          await s.ready;
          if (g === generation && spec.autostart !== false) await s.start();
        }));
        if (g !== generation) return;
        spec.ready?.(sims, slide);
      },
      close(/** @type {{ timeout?: number }} */ options = {}) {
        generation++;
        return shut(options);
      },
    };
    function shut(/** @type {{ timeout?: number }} */ options = {}) {
      const sims = live;
      live = null;
      sync?.close();
      sync = null;
      if (sims) teardown = Promise.all(Object.values(sims).map(s => s.close?.(options))).then(() => {});
      return teardown;
    }
    slide.enter = function (/** @type {number} */ dir) {
      const r = enter?.call(this, dir);
      group.open().catch(() => {});
      return r;
    };
    slide.leave = function (/** @type {number} */ dir) {
      group.close();
      return leave?.call(this, dir);
    };
    slide.sims = group;
    return slide;
  }

  /** Terminates every live simulator (page hide, deck teardown). */
  const closeAll = (/** @type {{ timeout?: number }} */ o = {}) => Promise.all([...registry.values()].map(s => s.close(o)));
  if (typeof root.addEventListener === "function" && typeof root.document !== "undefined")
    root.addEventListener("pagehide", () => { closeAll({ timeout: 0 }); });

  /** @type {Promise<any> | null} */
  let knobsLoading = null;
  /**
   * Resolves with the hardware-style control kit (window.CracktroKnobs, engine/knobs.js), loading knobs.js from
   * beside sim.js on first use unless a page already loaded it.
   */
  function knobs() {
    if (root.CracktroKnobs) return Promise.resolve(root.CracktroKnobs);
    if (knobsLoading) return knobsLoading;
    const doc = root.document;
    if (!doc?.createElement) return Promise.reject(fail("UNAVAILABLE", "knobs() requires a document"));
    knobsLoading = new Promise((ok, no) => {
      const s = doc.createElement("script");
      s.type = "module";
      s.src = new URL("knobs.js", SELF_URL || root.location?.href).href;
      s.async = true;
      s.onload = () => (root.CracktroKnobs ? ok(root.CracktroKnobs) : no(fail("UNAVAILABLE", "knobs.js did not define CracktroKnobs")));
      s.onerror = () => no(fail("UNAVAILABLE", `could not load ${s.src}`));
      (doc.head || doc.documentElement).append(s);
    });
    knobsLoading.catch(() => { knobsLoading = null; });
    return knobsLoading;
  }

  /** Snapshot of every live simulator for diagnostics: status, logical position, deck slide/step and statistics. */
  function diagnostics() {
    const deck = root.window?.CracktroDeck?.deck?.();
    const at = deck?.state?.();
    return {
      instrumented: instrumented(),
      instances: [...registry.values()].map(s => {
        const p = s.position;
        return {
          address: s.address, name: s.name, slide: s.slide, instanceId: s.instanceId, runId: s.runId, status: s.status,
          position: p, locator: `${s.address}@step=${p.step}`, current: !!at && at.id === s.slide, slideSteps: at && at.id === s.slide ? at.steps : null,
          latest: s.latest(), stats: s.stats(),
        };
      }),
      events: events.slice(),
    };
  }
  /** Finds a live simulator by "<slideId>/<name>" (an optional "@step=N" or "@time=T" suffix is ignored). @param {string} locator */
  const find = locator => registry.get(String(locator).split("@")[0]) || null;
  /**
   * Navigates the deck to a simulator's slide, waits for it and seeks it to the locator's logical position:
   * "<slideId>/<name>@step=N" or "@time=T". Resolves with the SeekResponse (or null without a position).
   * @param {string} locator
   */
  async function goto(locator) {
    const [addr, pos] = String(locator).split("@");
    const slideId = addr.split("/")[0];
    const deck = root.window?.CracktroDeck?.deck?.();
    if (deck) {
      const index = deck.list().findIndex((/** @type {any} */ s) => s.id === slideId);
      if (index < 0) throw fail("NOT_FOUND", `no slide ${slideId}`);
      deck.go(index);
    }
    const until = now() + 10000;
    let sim;
    while (!(sim = find(addr)) || !sim.runId) {
      if (now() > until) throw fail("DEADLINE_EXCEEDED", `${addr} did not start`);
      await new Promise(r => setTimeout(r, 20));
    }
    if (!pos) return null;
    const m = /^(step|time)=([\d.]+)$/.exec(pos);
    if (!m) throw fail("INVALID_ARGUMENT", `bad position ${pos}; use @step=N or @time=T`);
    await sim.pause().catch(() => {});
    return sim.seek(m[1] === "step" ? { step: Math.floor(Number(m[2])) } : { time: Number(m[2]) });
  }

  const G = /** @type {any} */ (root);
  if (typeof G.WorkerGlobalScope === "function" && root instanceof G.WorkerGlobalScope &&
      SELF_URL === G.location.href && String(G.name || "").startsWith(WORKER_PREFIX)) workerBoot(root);

  function statisticalOptions(engine, config) {
    const file = engine === "monteCarlo" ? "monte-carlo.js" : `${engine}.js`;
    const source = config?.data;
    if (source && typeof source === "object" && ("indices" in source || "size" in source)) {
      const kind = "indices" in source ? "Sample" : "Population";
      if (!statistics.catalog[engine].inputs.includes(kind)) invalidStat(`${engine} does not accept ${kind}`);
      config = { ...config, data: statistics.dataset(source) };
    }
    const origin = config?.data?.source?.engine;
    if (origin) statistics.checkRows(origin, engine);
    return { model: SELF_URL ? new URL(file, SELF_URL).href : file, config };
  }

  return {
    Code, CODES, SimError, CancelToken, STATUS, CONTRACT, SERVICE, METHODS,
    compile, coerce, toJson, fromJson, toProto, serve, channel, prng, distributionType, validateDistribution, sample,
    statistics, operator, simulator, host, create, attach, closeAll, diagnostics, find, goto, knobs, CONTROLS,
    population: (/** @type {CracktroDeck.Sim.PopulationConfig} */ config) => statisticalOptions("population", config),
    inference: (/** @type {CracktroDeck.Sim.InferenceConfig} */ config) => statisticalOptions("inference", config),
    bayes: (/** @type {CracktroDeck.Sim.BayesConfig} */ config) => statisticalOptions("bayes", config),
    regression: (/** @type {CracktroDeck.Sim.RegressionConfig} */ config) => statisticalOptions("regression", config),
    causal: (/** @type {CracktroDeck.Sim.CausalConfig} */ config) => statisticalOptions("causal", config),
    /** Worker model options for create() or attach(); only the declaration crosses the wire. */
    pipeline: (/** @type {CracktroDeck.Sim.PipelineConfig | CracktroDeck.Sim.WorkflowConfig} */ config) => ({
      model: SELF_URL ? new URL("pipeline.js", SELF_URL).href : "pipeline.js", config,
    }),
    agents: (/** @type {CracktroDeck.Sim.AgentsConfig} */ config) => ({
      model: SELF_URL ? new URL("agents.js", SELF_URL).href : "agents.js", config,
    }),
    dynamics: (/** @type {CracktroDeck.Sim.DynamicsConfig} */ config) => ({
      model: SELF_URL ? new URL("dynamics.js", SELF_URL).href : "dynamics.js", config,
    }),
    monteCarlo: (/** @type {CracktroDeck.Sim.MonteCarloConfig} */ config) => statisticalOptions("monteCarlo", config),
    variational: (/** @type {CracktroDeck.Sim.VariationalConfig} */ config) => ({
      model: SELF_URL ? new URL("variational.js", SELF_URL).href : "variational.js", config,
    }),
    pde1d: (/** @type {CracktroDeck.Sim.Pde1dConfig} */ config) => ({
      model: SELF_URL ? new URL("pde1d.js", SELF_URL).href : "pde1d.js", config,
    }),
    /** Turns expensive instrumentation (per-call log, snapshot sizes) on or off for every simulator. */
    instrument: (/** @type {boolean} */ on = true) => { instrumentAll = !!on; return instrumentAll; },
    _internal: { modelFile, workerBoot, yieldTask },
  };
})(globalThis);

globalThis.CracktroSim = CracktroSim;
export default CracktroSim;
