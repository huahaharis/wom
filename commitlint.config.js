module.exports = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-case": [0],
    "type-enum": [
      2,
      "always",
      ["Task", "Fix", "Feat", "Chore", "Refactor", "Docs", "Test"]
    ],
    "header-max-length": [2, "always", 100],
    "subject-case": [0],
  },
};
