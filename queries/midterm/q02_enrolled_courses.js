// Operation #2: View active courses in the second trimester.

db = db.getSiblingDB("university_learning_platform");

printjson(db.enrollments.find(
    {
        studentId: ObjectId("010000000000000000000001"),
        status: "active",
        "courseSummary.trimester": NumberInt(2)
    },
    {
        _id: 0,
        courseId: 1,
        courseSummary: 1
    }
).sort({ "courseSummary.title": 1 }).toArray());