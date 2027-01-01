const fs = require("fs");

db = db.getSiblingDB("university_learning_platform");

const submissions = EJSON.parse(
    fs.readFileSync("data/generated/submissions.json", "utf8"),
    { relaxed: false }
);

const batchSize = 1000;

for (let i = 0; i < submissions.length; i += batchSize) {
    const batch = submissions.slice(i, i + batchSize);

    db.submissions.insertMany(batch);

    print(`Imported: ${Math.min(i + batchSize, submissions.length)}`);
}

print("Import completed");