// Operation #1: View course details and published assignments.

db = db.getSiblingDB("university_learning_platform");

const studentId = ObjectId("010000000000000000000001");
const courseId = ObjectId("030000000000000000000049");

const enrollment = db.enrollments.findOne({
    studentId: studentId,
    courseId: courseId,
    status: "active"
});

if (!enrollment) {
    throw new Error("Student is not enrolled");
}

printjson(db.courses.findOne(
    { _id: courseId },
    {
        _id: 0,
        title: 1,
        description: 1,
        assignments: {
            $filter: {
                input: "$assignments",
                as: "assignment",
                cond: {
                    $in: [
                        "$$assignment.status",
                        ["published", "closed"]
                    ]
                }
            }
        }
    }
));