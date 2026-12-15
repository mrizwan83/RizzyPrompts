// Made-up people and prompts. They only exist in the throwaway test database.
module.exports = {
  PORT: "5057",
  SECRET: "only-for-tests",
  people: {
    ana: { username: "anatest", email: "ana@example.com" },
    ben: { username: "bentest", email: "ben@example.com" },
    cara: { username: "caratest", email: "cara@example.com" },
  },
  prompts: [
    { by: "ana", tag: "cooking", prompt: "Plan five quick dinners from what is already in my fridge." },
    { by: "ana", tag: "travel", prompt: "Plan a rainy weekend in Queens on a small budget." },
    { by: "ben", tag: "testing", prompt: "List the edge cases you would check on a login page." },
  ],
};
