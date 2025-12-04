const fs = require("fs");

const msg = fs.readFileSync(process.argv[2], "utf8").trim();

const regex = /^(Task|Fix|Feat|Chore|Refactor|Docs|Test)(\([A-Z]+-\d+\))?: .+$/;

if (!regex.test(msg)) {
  console.error(`
❌ INVALID COMMIT MESSAGE FORMAT

Format yang benar:

  Task: description
  Task(ABC-123): description

Commit kamu: "${msg}"

`);
  process.exit(1);
} else {
  console.log(`
    -----------------------------------------------------
    🎉 COMMIT SUCCESSFUL!
    -----------------------------------------------------
    ✔ Commit message Format valid: Task: description
    ✔ Semua pengecekan telah dilalui

    🚀 Silakan lanjutkan development!
    -----------------------------------------------------
    `);
}
