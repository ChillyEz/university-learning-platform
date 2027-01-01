// Operation #3: Submit an assignment and increment its computed counter.

db = db.getSiblingDB("university_learning_platform");

const courseId = ObjectId("030000000000000000000049");
const assignmentId = ObjectId("0400000000000000000002d4");
const submissionId = ObjectId("06000000000000000000f001");

// Fixed demonstration date for reproducibility
const submittedAt = ISODate("2027-01-01T12:00:00Z");

const session = db.getMongo().startSession();
const sdb = session.getDatabase(db.getName());

try {
    session.startTransaction({
        writeConcern: { w: "majority" }
    });

    try {
        const alreadySubmitted = sdb.submissions.distinct(
            "studentId",
            { courseId, assignmentId }
        );

        const enrollment = sdb.enrollments.find({
            courseId,
            status: "active",
            studentId: { $nin: alreadySubmitted }
        }).sort({ _id: 1 }).limit(1).toArray()[0];

        if (!enrollment) {
            throw new Error("No eligible student found");
        }

        const student = sdb.students.findOne({
            _id: enrollment.studentId,
            isActive: true
        });

        if (!student) {
            throw new Error("Student unavailable");
        }

        sdb.submissions.insertOne({
            _id: submissionId,
            studentId: student._id,
            courseId,
            assignmentId,
            fileName: "assignment4_demo.pdf",
            fileKey: `submissions/${submissionId.toHexString()}/assignment4_demo.pdf`,
            submittedAt,
            score: null,
            status: "submitted",
            gradedBy: null,
            gradedAt: null,
            studentSummary: {
                firstName: student.firstName,
                lastName: student.lastName
            }
        });

        const result = sdb.courses.updateOne(
            {
                _id: courseId,
                status: "active",
                assignments: {
                    $elemMatch: {
                        _id: assignmentId,
                        status: "published",
                        dueDate: { $gte: submittedAt }
                    }
                }
            },
            {
                $inc: {
                    "assignments.$.submissionCount": NumberInt(1)
                }
            }
        );

        if (result.matchedCount !== 1) {
            throw new Error("Assignment unavailable");
        }

    } catch (error) {
        session.abortTransaction();
        throw error;
    }

    session.commitTransaction();

    print("Submission created successfully");
    printjson(db.submissions.findOne({ _id: submissionId }));

} finally {
    session.endSession();
}