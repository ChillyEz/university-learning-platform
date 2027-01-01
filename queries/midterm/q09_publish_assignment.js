// Operation #8: Publish a new assignment.

db = db.getSiblingDB("university_learning_platform");

const courseId = ObjectId("030000000000000000000091");
const assignmentId = ObjectId("0400000000000000000005a1");

const course = db.courses.findOne({ _id: courseId });

printjson(db.courses.updateOne(
    {
        _id: courseId,
        status: "active",
        "assignments._id": { $ne: assignmentId }
    },
    {
        $push: {
            assignments: {
                _id: assignmentId,
                title: "Document Modeling",
                description: "Design a MongoDB document model",
                createdBy: course.practiceInstructorId,
                createdAt: ISODate("2027-01-01T11:00:00Z"),
                dueDate: ISODate("2027-01-15T18:00:00Z"),
                maxScore: NumberInt(100),
                status: "published",
                submissionCount: NumberInt(0),
                gradedCount: NumberInt(0)
            }
        }
    }
));

printjson(db.courses.findOne({ _id: courseId }).assignments);