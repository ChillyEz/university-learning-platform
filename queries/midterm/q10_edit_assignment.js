// Operation #9: Update assignment instructions and extend the deadline.

db = db.getSiblingDB("university_learning_platform");

const courseId = ObjectId("030000000000000000000091");
const assignmentId = ObjectId("0400000000000000000005a1");

printjson(db.courses.updateOne(
    {
        _id: courseId,
        assignments: {
            $elemMatch: {
                _id: assignmentId,
                status: "published"
            }
        }
    },
    {
        $set: {
            "assignments.$.description": "Design and validate a MongoDB document model",
            "assignments.$.dueDate": ISODate("2027-01-20T18:00:00Z")
        }
    }
));

printjson(db.courses.findOne({ _id: courseId }).assignments);