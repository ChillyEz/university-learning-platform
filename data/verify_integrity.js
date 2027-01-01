db = db.getSiblingDB("university_learning_platform");

let failures = 0;

function checkReference(collection, field, target, prefix = []) {

    const result = db.getCollection(collection).aggregate([
        ...prefix,
        {
            $lookup: {
                from: target,
                localField: field,
                foreignField: "_id",
                as: "matched"
            }
        },
        {
            $match: {
                matched: { $size: 0 }
            }
        },
        {
            $count: "orphans"
        }
    ]).toArray();

    const orphans = result.length > 0
        ? Number(result[0].orphans)
        : 0;

    failures += orphans;

    print(`${collection}.${field} -> ${target}: ${orphans} orphaned references`);
}

checkReference("courses", "lecturerId", "instructors");
checkReference("courses", "practiceInstructorId", "instructors");

checkReference("courses", "assignments.createdBy", "instructors", [
    { $unwind: "$assignments" }
]);

checkReference("enrollments", "studentId", "students");
checkReference("enrollments", "courseId", "courses");

checkReference("submissions", "studentId", "students");
checkReference("submissions", "courseId", "courses");

checkReference("submissions", "gradedBy", "instructors", [
    { $match: { status: "graded" } }
]);

print(`Total orphaned references: ${failures}`);



const invalidAssignments = db.submissions.aggregate([
    {
        $lookup: {
            from: "courses",
            localField: "courseId",
            foreignField: "_id",
            as: "matchedCourse"
        }
    },
    {
        $unwind: "$matchedCourse"
    },
    {
        $match: {
            $expr: {
                $not: [
                    {
                        $in: [
                            "$assignmentId",
                            "$matchedCourse.assignments._id"
                        ]
                    }
                ]
            }
        }
    },
    {
        $count: "invalid"
    }
]).toArray();

print(
    "Invalid assignment references: " +
    (invalidAssignments[0]?.invalid ?? 0)
);


const actualCounts = new Map();

db.submissions.aggregate([
    {
        $group: {
            _id: {
                courseId: "$courseId",
                assignmentId: "$assignmentId"
            },
            submissions: { $sum: 1 },
            graded: {
                $sum: {
                    $cond: [
                        { $eq: ["$status", "graded"] },
                        1,
                        0
                    ]
                }
            }
        }
    }
]).forEach(row => {
    actualCounts.set(
        `${row._id.courseId}:${row._id.assignmentId}`,
        row
    );
});

let counterErrors = 0;

db.courses.find().forEach(course => {
    for (const assignment of course.assignments) {

        const key = `${course._id}:${assignment._id}`;

        const actual = actualCounts.get(key) ?? {
            submissions: 0,
            graded: 0
        };

        if (
            Number(assignment.submissionCount) !== Number(actual.submissions) ||
            Number(assignment.gradedCount) !== Number(actual.graded)
        ) {
            counterErrors++;
        }
    }
});

print(`Computed counter mismatches: ${counterErrors}`);