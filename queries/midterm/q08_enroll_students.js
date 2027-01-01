// Operation #7: Enroll multiple students into a new course.

db = db.getSiblingDB("university_learning_platform");

const courseId = ObjectId("030000000000000000000091");

const course = db.courses.findOne({
    _id: courseId,
    status: "active"
});

if (!course) {
    throw new Error("Active course not found");
}

const students = db.students.find({
    group: { $in: course.groups },
    isActive: true
}).sort({ _id: 1 }).limit(5).toArray();

const enrollments = students.map(student => ({
    studentId: student._id,
    courseId: course._id,
    enrolledAt: ISODate("2027-01-01T10:00:00Z"),
    status: "active",
    courseSummary: {
        title: course.title,
        academicYear: course.academicYear,
        trimester: course.trimester
    }
}));

printjson(db.enrollments.insertMany(enrollments));