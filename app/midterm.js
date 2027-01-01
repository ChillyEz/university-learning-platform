const { MongoClient, ObjectId } = require("mongodb");

const uri = process.env.MONGODB_URI;

if (!uri) {
    throw new Error("MONGODB_URI is not configured");
}

const client = new MongoClient(uri);

async function main() {
    try {
        await client.connect();

        console.log("Connected to MongoDB");

        const db = client.db("university_learning_platform");

        // READ — Operation #2

        const enrollments = await db.collection("enrollments").find(
            {
                studentId: new ObjectId("010000000000000000000001"),
                status: "active"
            },
            {
                projection: {
                    _id: 0,
                    courseSummary: 1
                }
            }
        ).sort({ "courseSummary.title": 1 }).toArray();

        console.log("\nREAD: Enrolled courses");
        console.table(enrollments.map(e => e.courseSummary));

        // WRITE — Operation #9

        const courseId = new ObjectId("030000000000000000000091");
        const assignmentId = new ObjectId("0400000000000000000005a1");

        const result = await db.collection("courses").updateOne(
            {
                _id: courseId,
                "assignments._id": assignmentId
            },
            {
                $set: {
                    "assignments.$.description":
                        "Design, validate and test a MongoDB document model"
                }
            }
        );

        if (result.matchedCount !== 1) {
            throw new Error("Assignment not found");
        }

        console.log("\nWRITE: Edit assignment");
        console.log(result);

    } finally {
        await client.close();
    }
}

main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});