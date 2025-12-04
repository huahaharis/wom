module.exports = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "header-max-length": [2, "always", 100],

    "type-enum": [
      2,
      "always",
      ["Task", "Fix", "Feat", "Chore", "Refactor", "Docs", "Test"],
    ],

    "subject-case": [0],

    "subject-pattern": [
    2,
    "always",
    "^([A-Z]+-[0-9]+\\): .+|.+)$"
    ]

  },
};
