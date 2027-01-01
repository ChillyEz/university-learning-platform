// Operation #5: View the student's ten latest grades.

db = db.getSiblingDB("university_learning_platform");

printjson(db.submissions.find(
    {
        studentId: ObjectId("010000000000000000000001"),
        status: "graded"
    },
    {
        _id: 0,
        assignmentId: 1,
        courseId: 1,
        score: 1,
        gradedAt: 1,
        feedback: 1
    }
).sort({ gradedAt: -1 }).limit(10).toArray());