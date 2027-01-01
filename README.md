# University Learning Platform — MongoDB

**Advanced Databases (NoSQL), RBDNoSQL 2217**  
**Student:** Amir Baiseitov — SE-2505 · **Topic 3:** University Learning Platform

This repository implements the document model designed in Assignment 3 as a working MongoDB database for the Midterm. Students can browse enrolled courses and assignments, submit work and view grades; instructors create courses, manage assignments, review submissions and grade work.

## Repository structure

```text
docs/a3/              Assignment 3 ERD and CRD
docs/midterm/         Midterm report, UML diagrams, slides and evidence
schema/               create_collections.js
data/
  samples/            Assignment 3 sample documents
  generate_data.js    deterministic synthetic data generator
  generated/          generated Extended JSON data
  import_submissions.js
  verify_integrity.js
queries/midterm/      q01–q13: workload-based demonstrations
app/midterm.js        Node.js driver: one read and one write
.env.example          connection-string placeholder
package.json
package-lock.json
```

## Prerequisites

The following versions were used on Windows:

| Tool | Version |
|---|---|
| MongoDB Community Server | 9.0.9 |
| MongoDB Shell (mongosh) | 2.14.4 |
| MongoDB Database Tools (mongoimport) | 100.20.1 |
| Node.js | 26.15.1 |
| npm | 11.21.3 |
| MongoDB Node.js driver | 8.0.0 (lockfile) |
| Git | 2.56.1.windows.2 |

MongoDB 8.x or newer is required by the assignment. The demonstrations use a **local single-node replica set** named `rs0` because the submission, grading and course-title synchronization operations use multi-document transactions. This topology enables transactions but does not provide multi-node high availability.

### 1. Clone and install dependencies

Run every command below from the repository root in PowerShell.

```powershell
git clone https://github.com/ChillyEz/university-learning-platform.git
cd university-learning-platform
npm ci
```

Create a local `.env` from `.env.example` and replace its placeholder:

```powershell
Copy-Item .env.example .env
```

Set the following value inside `.env` for the local demo:

```dotenv
MONGODB_URI=mongodb://localhost:27017/?replicaSet=rs0
```

Do not commit `.env` or `node_modules/`.

### 2. Prepare the local MongoDB replica set (one time only)

If your server already reports `rs0` and is a writable primary, skip setup and proceed to Step 3. For an existing Windows standalone service, identify its configuration using:

```javascript
// In mongosh
db.adminCommand({ getCmdLineOpts: 1 }).parsed
```

Back up the configuration file before making changes. From an elevated PowerShell, stop the service:

```powershell
Get-Service *Mongo*
Stop-Service MongoDB
```

Edit the existing configuration file (the installed path may differ) and add the top-level setting below if no replication section exists. Keep the original storage path, log path, and local bind address.

```yaml
replication:
  replSetName: "rs0"
```

Restart the service. The standard service name on the tested machine was `MongoDB`:

```powershell
# Stop the service before editing its configuration.
# Start it again after saving.
Start-Service MongoDB
mongosh "mongodb://localhost:27017/?directConnection=true"
```

In the shell, initialize **only an uninitialized** replica set:

```javascript
rs.initiate({
    _id: "rs0",
    members: [{ _id: 0, host: "localhost:27017" }]
})
db.hello().setName
db.hello().isWritablePrimary
```

Wait until the latter returns `true`, then exit. Do not expose this local development server to the network.

### 3. Create an empty database with validators and indexes

**Fresh installation:** run the schema script directly.

**Rebuild / repeat the defense demo only:** the following command deletes all data in the named project database. Run it only when deliberately resetting the synthetic dataset; do not run it against a database containing data you need to keep.

```powershell
mongosh "mongodb://localhost:27017/university_learning_platform?replicaSet=rs0" --eval "printjson(db.dropDatabase())"
```

Create the five collections, strict validators and workload-driven indexes:

```powershell
mongosh --file schema/create_collections.js
```

The schema includes `$jsonSchema` and `$expr` rules, compound unique indexes, and bounded embedded arrays. References to other collections and cross-collection business rules are verified separately; MongoDB ObjectId fields alone are not foreign keys.

### 4. Generate and populate data

```powershell
node data/generate_data.js

mongoimport --db university_learning_platform --collection students --file data/generated/students.json --jsonArray --stopOnError
mongoimport --db university_learning_platform --collection instructors --file data/generated/instructors.json --jsonArray --stopOnError
mongoimport --db university_learning_platform --collection courses --file data/generated/courses.json --jsonArray --stopOnError
mongoimport --db university_learning_platform --collection enrollments --file data/generated/enrollments.json --jsonArray --stopOnError

mongosh --file data/import_submissions.js
```

Do not pass `--drop` to mongoimport; that would remove the validators and indexes. The larger submissions JSON file is loaded via `insertMany` in batches of 1,000, using Extended JSON deserialization to preserve ObjectIds, dates and Int32 values. Import only once per fresh database.

All records are synthetic. Names are generated from example lists and email addresses use `example.invalid`; no real submissions or files are collected. IDs are deterministic, the pseudorandom generator uses seed 42, and the data snapshot date is 2027-01-01. Assignment statuses vary by date; submission and grading probabilities depend on assignment status. The dataset is not a claim about actual university traffic.

| Collection | Baseline documents |
|---|---:|
| students | 600 |
| instructors | 30 |
| courses | 144 |
| enrollments | 7,200 |
| submissions | 41,474 |
| **Total** | **49,448** |

There are 1,440 embedded assignments, which are not separate collection documents. The baseline has 36,341 graded and 5,133 ungraded submissions.

### 5. Verify the baseline

```powershell
mongosh "mongodb://localhost:27017/university_learning_platform?replicaSet=rs0"
```

In mongosh:

```javascript
for (const name of db.getCollectionNames()) {
    print(name, db.getCollection(name).countDocuments({}));
}
db.getCollectionInfos({ name: "courses" })
db.submissions.getIndexes()
```

Optional negative validation test: the following insert must be rejected because enrollmentYear is below 2000.

```javascript
db.students.insertOne({
    firstName: "Test",
    lastName: "Student",
    email: "test@example.com",
    group: "SE-2505",
    program: "Software Engineering",
    enrollmentYear: NumberInt(1999),
    isActive: true,
    createdAt: new Date()
});
```

Expected: `Document failed validation`. Exit mongosh, then run:

```powershell
mongosh --file data/verify_integrity.js
```

Expected: zero orphaned references in all eight checks, zero invalid assignment references, and zero Computed counter mismatches.

### 6. Run the CRUD demonstrations

Run the following in order on a freshly populated database. The write demonstrations are intentionally stateful: Q06 grades the submission created by Q05; Q08 enrolls students in the course created by Q07; Q09–Q12 use that demonstration course. Re-running write queries without resetting the database can cause duplicate-key or state errors.

```powershell
mongosh --file queries/midterm/q01_view_course.js
mongosh --file queries/midterm/q02_enrolled_courses.js
mongosh --file queries/midterm/q03_personal_grades.js
mongosh --file queries/midterm/q04_pending_submissions.js
mongosh --file queries/midterm/q05_submit_assignment.js
mongosh --file queries/midterm/q06_grade_submission.js
mongosh --file queries/midterm/q07_create_course.js
mongosh --file queries/midterm/q08_enroll_students.js
mongosh --file queries/midterm/q09_publish_assignment.js
mongosh --file queries/midterm/q10_edit_assignment.js
mongosh --file queries/midterm/q11_rename_course.js
mongosh --file queries/midterm/q12_delete_enrollment.js
mongosh --file queries/midterm/q13_review_submissions.js
```

| Query | Assignment 3 operation | Main purpose |
|---|---|---|
| Q01 | #1 | Active enrollment check, details and visible assignments |
| Q02 | #2 | Enrolled courses via Extended Reference |
| Q03 | #5 | Latest personal grades |
| Q04 | #6 | Pending submissions during a date range |
| Q05 | #3 | Atomic submission and Computed counter increment |
| Q06 | #4 | Atomic grading and graded counter increment |
| Q07 | #10 | Create a new course |
| Q08 | #7 | Batch enrollment |
| Q09 | #8 | Publish new embedded assignment |
| Q10 | #9 | Edit instructions and deadline |
| Q11 | #10, related maintenance | Transactional course-title and copied-summary update |
| Q12 | #7, related correction | Delete incorrect enrollment without submission history |
| Q13 | #6 | Advanced logical filtering |

Q05 and Q06 use fixed demonstration timestamps to remain reproducible with the January 2027 seed dataset. A production application would use a trusted server clock, authorization and robust transaction retry handling. Q12 is a single-user demonstration; a concurrent production system needs coordinated enrollment removal and submission creation.

### 7. Run the Node.js driver

```powershell
node --env-file=.env app/midterm.js
mongosh --file data/verify_integrity.js
```

The Node.js script performs operation #2 (read the enrolled courses) and operation #9 (update the demonstration assignment description). The connection is loaded from the environment, and the driver closes the connection in a finally block.

After all 13 CRUD demonstrations, the expected collection counts are 600 students, 30 instructors, 145 courses, 7,204 enrollments and 41,475 submissions. There should still be zero reference or Computed-counter mismatches.

## Design notes

- Embed assignments in the course because the most important read needs them together; limit array size to 30.
- Reference students, instructors and courses independently so growing histories do not enlarge a course or student document without bound.
- Extended Reference: `enrollments.courseSummary` and `submissions.studentSummary` support self-contained list reads. Course title synchronization is demonstrated by Q11.
- Computed: `submissionCount` and `gradedCount` are updated transactionally in Q05 and Q06; `verify_integrity.js` compares them with actual submissions.
- The file key refers to hypothetical external object storage. The demo stores only metadata, not uploaded binaries. The database is a prototype, not a complete production LMS.
- The Assignment 3 model was retained because no instructor feedback was provided before the combined defense. Validators, indexes and transaction scripts operationalize the design; no collection or field was added to the CRD.

See `docs/a3/` for the original design and `docs/midterm/` for the final diagrams, report, slides and evidence.
