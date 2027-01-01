// Related to operation #10: Maintain course information
// and synchronize denormalized course summaries.

db = db.getSiblingDB("university_learning_platform");

const courseId = ObjectId("030000000000000000000091");
const newTitle = "Advanced Database Design Workshop";

const session = db.getMongo().startSession();
const sdb = session.getDatabase(db.getName());

try {
    session.startTransaction({
        writeConcern: { w: "majority" }
    });

    let courseResult;
    let enrollmentResult;

    try {
        courseResult = sdb.courses.updateOne(
            { _id: courseId },
            { $set: { title: newTitle } }
        );

        if (courseResult.matchedCount !== 1) {
            throw new Error("Course not found");
        }

        enrollmentResult = sdb.enrollments.updateMany(
            { courseId: courseId },
            {
                $set: {
                    "courseSummary.title": newTitle
                }
            }
        );

    } catch (error) {
        session.abortTransaction();
        throw error;
    }

    session.commitTransaction();

    printjson(courseResult);
    printjson(enrollmentResult);

    printjson(db.enrollments.find(
        { courseId: courseId },
        { _id: 0, courseSummary: 1 }
    ).toArray());

} finally {
    session.endSession();
}