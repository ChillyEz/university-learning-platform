// Related to operation #7: Remove an incorrect enrollment
// without associated submissions.

db = db.getSiblingDB("university_learning_platform");

const courseId = ObjectId("030000000000000000000091");
const studentId = ObjectId("010000000000000000000005");

const submissions = db.submissions.countDocuments({
    courseId,
    studentId
});

if (submissions !== 0) {
    throw new Error("Enrollment has submission history");
}

printjson(db.enrollments.deleteOne({
    courseId,
    studentId
}));