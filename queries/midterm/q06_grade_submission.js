// Operation #4: Grade a submission and update the graded counter.

db = db.getSiblingDB("university_learning_platform");

const submissionId = ObjectId("06000000000000000000f001");
const score = NumberInt(9);

const session = db.getMongo().startSession();
const sdb = session.getDatabase(db.getName());

try {
    session.startTransaction({
        writeConcern: { w: "majority" }
    });

    try {
        const submission = sdb.submissions.findOne({
            _id: submissionId,
            status: "submitted"
        });

        if (!submission) {
            throw new Error("Ungraded submission not found");
        }

        const course = sdb.courses.findOne({
            _id: submission.courseId
        });

        if (!course) {
            throw new Error("Course not found");
        }

        const assignment = course.assignments.find(
            a => a._id.equals(submission.assignmentId)
        );

        if (!assignment || Number(score) > Number(assignment.maxScore)) {
            throw new Error("Invalid score or assignment");
        }

        const result = sdb.submissions.updateOne(
            {
                _id: submissionId,
                status: "submitted"
            },
            {
                $set: {
                    score,
                    status: "graded",
                    gradedBy: course.practiceInstructorId,
                    gradedAt: ISODate("2027-01-01T13:00:00Z"),
                    feedback: "Good implementation"
                }
            }
        );

        if (result.modifiedCount !== 1) {
            throw new Error("Grading failed");
        }

        const counter = sdb.courses.updateOne(
            {
                _id: submission.courseId,
                "assignments._id": submission.assignmentId
            },
            {
                $inc: {
                    "assignments.$.gradedCount": NumberInt(1)
                }
            }
        );

        if (counter.modifiedCount !== 1) {
            throw new Error("Counter update failed");
        }

    } catch (error) {
        session.abortTransaction();
        throw error;
    }

    session.commitTransaction();

    print("Submission graded successfully");
    printjson(db.submissions.findOne({ _id: submissionId }));

} finally {
    session.endSession();
}