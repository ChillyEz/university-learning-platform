// Operation #6: Find pending or low-scoring submissions for review,
// excluding archive files, demo records and future timestamps.

db = db.getSiblingDB("university_learning_platform");

printjson(db.submissions.find(
    {
        courseId: ObjectId("030000000000000000000049"),
        assignmentId: ObjectId("0400000000000000000002d4"),
        $and: [
            {
                $or: [
                    { status: "submitted" },
                    { status: "graded", score: { $lte: 5 } }
                ]
            },
            {
                $nor: [
                    { fileName: "assignment4_demo.pdf" },
                    { submittedAt: { $gt: ISODate("2027-01-02T00:00:00Z") } }
                ]
            },
            {
                fileName: { $not: /\.(zip|rar)$/i }
            }
        ]
    },
    {
        _id: 0,
        studentSummary: 1,
        score: 1,
        status: 1,
        submittedAt: 1
    }
).sort({ submittedAt: -1 }).limit(10).toArray());