// Operation #10: Create a new course offering.

db = db.getSiblingDB("university_learning_platform");

const original = db.courses.findOne({
    _id: ObjectId("030000000000000000000049")
});

const result = db.courses.insertOne({
    _id: ObjectId("030000000000000000000091"),
    title: "Database Design Workshop",
    description: "Practical database design and implementation",
    academicYear: "2026-2027",
    trimester: NumberInt(2),
    credits: NumberInt(3),
    lecturerId: original.lecturerId,
    practiceInstructorId: original.practiceInstructorId,
    groups: ["SE-2501", "SE-2502"],
    status: "active",
    assignments: [],
    createdAt: ISODate("2027-01-01T09:00:00Z")
});

printjson(result);