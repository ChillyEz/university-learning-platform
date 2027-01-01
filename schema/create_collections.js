const dbName = "university_learning_platform";
db = db.getSiblingDB(dbName);

db.createCollection("students", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "_id",
                "firstName",
                "lastName",
                "email",
                "group",
                "program",
                "enrollmentYear",
                "isActive",
                "createdAt"
            ],
            additionalProperties: false,
            properties: {
                _id: {
                    bsonType: "objectId"
                },
                firstName: {
                    bsonType: "string",
                    minLength: 1,
                    maxLength: 60
                },
                lastName: {
                    bsonType: "string",
                    minLength: 1,
                    maxLength: 60
                },
                email: {
                    bsonType: "string",
                    maxLength: 254,
                    pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"
                },
                group: {
                    bsonType: "string",
                    minLength: 1,
                    maxLength: 30
                },
                program: {
                    bsonType: "string",
                    minLength: 1,
                    maxLength: 100
                },
                enrollmentYear: {
                    bsonType: "int",
                    minimum: 2000,
                    maximum: new Date().getUTCFullYear()
                },
                isActive: {
                    bsonType: "bool"
                },
                createdAt: {
                    bsonType: "date"
                }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});


db.students.createIndex(
    { email: 1 },
    { unique: true }
);


db.createCollection("courses", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "_id", "title", "description",
                "academicYear", "trimester", "credits",
                "lecturerId", "practiceInstructorId",
                "groups", "status", "createdAt", "assignments"
            ],
            additionalProperties: false,
            properties: {
                _id: { bsonType: "objectId" },
                title: { bsonType: "string", minLength: 1, maxLength: 150 },
                description: { bsonType: "string", minLength: 1, maxLength: 2000 },
                academicYear: { bsonType: "string", pattern: "^[0-9]{4}-[0-9]{4}$" },
                trimester: { bsonType: "int", minimum: 1, maximum: 3 },
                credits: { bsonType: "int", minimum: 1, maximum: 30 },
                lecturerId: { bsonType: "objectId" },
                practiceInstructorId: { bsonType: "objectId" },

                groups: {
                    bsonType: "array",
                    minItems: 1,
                    maxItems: 10,
                    uniqueItems: true,
                    items: {
                        bsonType: "string",
                        minLength: 1,
                        maxLength: 30
                    }
                },

                status: {
                    bsonType: "string",
                    enum: ["planned", "active", "completed", "archived"]
                },

                assignments: {
                    bsonType: "array",
                    minItems: 0,
                    maxItems: 30,
                    items: {
                        bsonType: "object",
                        required: [
                            "_id", "title", "description",
                            "createdBy", "createdAt", "dueDate",
                            "maxScore", "status",
                            "submissionCount", "gradedCount"
                        ],
                        additionalProperties: false,
                        properties: {
                            _id: { bsonType: "objectId" },
                            title: { bsonType: "string", minLength: 1, maxLength: 150 },
                            description: { bsonType: "string", minLength: 1, maxLength: 4000 },
                            createdBy: { bsonType: "objectId" },
                            createdAt: { bsonType: "date" },
                            dueDate: { bsonType: "date" },
                            maxScore: { bsonType: "int", minimum: 1, maximum: 100 },
                            status: {
                                bsonType: "string",
                                enum: ["draft", "published", "closed"]
                            },
                            submissionCount: { bsonType: "int", minimum: 0 },
                            gradedCount: { bsonType: "int", minimum: 0 }
                        }
                    }
                },

                createdAt: { bsonType: "date" }
            }
        },

        $expr: {
            $and: [
                {
                    $allElementsTrue: [
                        {
                            $map: {
                                input: "$assignments",
                                as: "assignment",
                                in: {
                                    $and: [
                                        { $lte: ["$$assignment.gradedCount", "$$assignment.submissionCount"] },
                                        { $gte: ["$$assignment.dueDate", "$$assignment.createdAt"] }
                                    ]
                                }
                            }
                        }
                    ]
                },
                {
                    $eq: [
                        { $size: "$assignments" },
                        { $size: { $setUnion: ["$assignments._id", []] } }
                    ]
                }
            ]
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});




db.createCollection("instructors", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["_id", "firstName", "lastName", "email", "department", "position", "isActive", "createdAt"],
            additionalProperties: false,
            properties: {
                _id: { bsonType: "objectId" },
                firstName: { bsonType: "string", minLength: 1, maxLength: 60 },
                lastName: { bsonType: "string", minLength: 1, maxLength: 60 },
                email: { bsonType: "string", maxLength: 254, pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$" },
                department: { bsonType: "string", minLength: 1, maxLength: 100 },
                position: { bsonType: "string", minLength: 1, maxLength: 100 },
                isActive: { bsonType: "bool" },
                createdAt: { bsonType: "date" }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});

db.instructors.createIndex(
    { email: 1 },
    { unique: true }
);


db.createCollection("enrollments", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "_id",
                "studentId",
                "courseId",
                "enrolledAt",
                "status",
                "courseSummary"
            ],
            additionalProperties: false,
            properties: {
                _id: {
                    bsonType: "objectId"
                },
                studentId: {
                    bsonType: "objectId"
                },
                courseId: {
                    bsonType: "objectId"
                },
                enrolledAt: {
                    bsonType: "date",
                },
                status: {
                    bsonType: "string",
                    enum: ["active", "completed", "withdrawn"]
                },
                completedAt: {
                    bsonType: "date"
                },
                courseSummary: {
                    bsonType: "object",
                    required: ["title", "academicYear", "trimester"],
                    additionalProperties: false,
                    properties: {
                        title: {
                            bsonType: "string", minLength: 1, maxLength: 150
                        },
                        academicYear: {
                            bsonType: "string",
                            pattern: "^[0-9]{4}-[0-9]{4}$"
                        },
                        trimester: {
                            bsonType: "int",
                            minimum: 1,
                            maximum: 3
                        }
                    }
                }
            }
        },

        $expr: {
            $cond: [
                {$eq: ["$status", "completed"]},
                {
                    $and: [
                        {$eq: [{$type: "$completedAt"}, "date"]},
                        {$gte: ["$completedAt", "$enrolledAt"]}
                    ]
                },
                {
                    $eq : [{$type: "$completedAt"}, "missing"],
                }
            ]
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});
db.enrollments.createIndex(
    { studentId: 1, courseId: 1 },
    { unique: true }
);

db.enrollments.createIndex(
    { studentId: 1, status: 1 }
);

db.enrollments.createIndex(
    { courseId: 1, status: 1 }
);


db.createCollection("submissions", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "_id", "studentId", "courseId", "assignmentId",
                "fileName", "fileKey", "submittedAt",
                "score", "status", "gradedBy", "gradedAt",
                "studentSummary"
            ],
            additionalProperties: false,
            properties: {
                _id: { bsonType: "objectId" },
                studentId: { bsonType: "objectId" },
                courseId: { bsonType: "objectId" },
                assignmentId: { bsonType: "objectId" },
                fileName: { bsonType: "string", minLength: 1, maxLength: 255 },
                fileKey: { bsonType: "string", minLength: 1, maxLength: 512 },
                submittedAt: { bsonType: "date" },
                score: { bsonType: ["int", "null"], minimum: 0, maximum: 100 },
                status: { bsonType: "string", enum: ["submitted", "graded"] },
                gradedBy: { bsonType: ["objectId", "null"] },
                gradedAt: { bsonType: ["date", "null"] },
                feedback: { bsonType: "string", minLength: 0, maxLength: 2000 },
                studentSummary: {
                    bsonType: "object",
                    required: ["firstName", "lastName"],
                    additionalProperties: false,
                    properties: {
                        firstName: { bsonType: "string", minLength: 1, maxLength: 60 },
                        lastName: { bsonType: "string", minLength: 1, maxLength: 60 }
                    }
                }
            }
        },
        $expr: {
            $cond: [
                { $eq: ["$status", "graded"] },
                {
                    $and: [
                        { $eq: [{ $type: "$score" }, "int"] },
                        { $eq: [{ $type: "$gradedBy" }, "objectId"] },
                        { $eq: [{ $type: "$gradedAt" }, "date"] },
                        { $gte: ["$gradedAt", "$submittedAt"] }
                    ]
                },
                {
                    $and: [
                        { $eq: [{ $type: "$score" }, "null"] },
                        { $eq: [{ $type: "$gradedBy" }, "null"] },
                        { $eq: [{ $type: "$gradedAt" }, "null"] }
                    ]
                }
            ]
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});

db.submissions.createIndex(
    { studentId: 1, courseId: 1, assignmentId: 1 },
    { unique: true }
);
db.submissions.createIndex(
    { studentId: 1, status: 1, courseId: 1 }
);
db.submissions.createIndex(
    { courseId: 1, assignmentId: 1, submittedAt: -1, _id: -1 }
);
