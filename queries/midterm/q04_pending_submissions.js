// Operation #6: View recent submissions awaiting grading.

db = db.getSiblingDB("university_learning_platform");

printjson(db.submissions.find(
    {
        courseId: ObjectId("030000000000000000000049"),
        status: { $ne: "graded" },
        submittedAt: {
            $gt: ISODate("2026-12-07T00:00:00Z"),
            $lte: ISODate("2027-01-01T00:00:00Z")
        }
    },
    {
        _id: 0,
        studentSummary: 1,
        assignmentId: 1,
        submittedAt: 1
    }
).sort({ submittedAt: -1 }).limit(10).toArray());