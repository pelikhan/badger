// 176 tests run on every push: stub until its producer builds the slide.
window.CracktroDeck.slide({
  id: "tests-ci",
  build: ({ stub }) => stub({ id: "tests-ci", group: "automation", heading: "176 tests run on every push", kicker: "Tests workflow" }),
});
