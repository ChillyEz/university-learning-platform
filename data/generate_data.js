const fs = require("node:fs");
const path = require("node:path");

const outputDir = path.join(__dirname, "generated");

fs.mkdirSync(outputDir, { recursive: true });

// Extended JSON helpers

function objectId(category, number) {
    return {
        $oid: category.toString(16).padStart(2, "0")
            + number.toString(16).padStart(22, "0")
    };
}

function date(value) {
    return { $date: value };
}

function int(value) {
    return { $numberInt: String(value) };
}

function saveCollection(name, documents) {
    fs.writeFileSync(
        path.join(outputDir, `${name}.json`),
        JSON.stringify(documents, null, 2)
    );

    console.log(`${name}: ${documents.length} documents generated`);
}


const firstNames = [
    "Amir", "Arman", "Almat", "Aituar",
    "Arlan", "Denis", "Dana", "Aruzhan",
    "Aigerim", "Madina"
];

const lastNames = [
    "Sadykov", "Amanov", "Karimov",
    "Akhtanov", "Kaliyev", "Isakov",
    "Asanov", "Bekov", "Tulegenov",
    "Zhaksylykov", "Ivanov"
];

const programs = [
    { code: "SE", name: "Software Engineering" },
    { code: "CS", name: "Cybersecurity" },
    { code: "MCS", name: "Mathematical and Computational Science" }
];

const students = [];
const groups = [];

let studentId = 1;

for (const program of programs) {
    for (const year of [2025, 2026]) {
        for (let g = 1; g <= 4; g++) {

            const groupName =
                `${program.code}-${String(year).slice(-2)}${String(g).padStart(2, "0")}`;

            groups.push(groupName);

            for (let s = 0; s < 25; s++) {
                const index = studentId - 1;

                students.push({
                    _id: objectId(1, studentId),
                    firstName: firstNames[index % firstNames.length],
                    lastName: lastNames[Math.floor(index / firstNames.length) % lastNames.length],
                    email: `student${studentId}@example.invalid`,
                    group: groupName,
                    program: program.name,
                    enrollmentYear: int(year),
                    isActive: true,
                    createdAt: date(`${year}-08-25T09:00:00Z`)
                });

                studentId++;
            }
        }
    }
}

const instructors = [];

for (let i = 0; i < 30; i++) {
    instructors.push({
        _id: objectId(2, i + 1),
        firstName: firstNames[i % firstNames.length],
        lastName: lastNames[(i + 3) % lastNames.length],
        email: `instructor${i + 1}@example.invalid`,
        department: programs[i % programs.length].name,
        position: i % 3 === 0 ? "Senior Lecturer" : "Lecturer",
        isActive: true,
        createdAt: date("2024-08-01T09:00:00Z")
    });
}

saveCollection("students", students);
saveCollection("instructors", instructors);


const courses = [];

const courseTitles = [
    [
        "Programming Fundamentals",
        "Discrete Mathematics",
        "Computer Networks",
        "Operating Systems",
        "Database Fundamentals",
        "Software Engineering"
    ],
    [
        "Advanced Programming",
        "Advanced Databases",
        "Web Technologies",
        "Numerical Methods",
        "Algorithms",
        "Computer Architecture"
    ]
];

const terms = [
    {
        trimester: 1,
        start: "2026-09-01T09:00:00Z",
        status: "completed"
    },
    {
        trimester: 2,
        start: "2026-12-07T09:00:00Z",
        status: "active"
    }
];

const snapshotDate = new Date("2027-01-01T00:00:00Z");

let courseId = 1;
let assignmentId = 1;

for (const term of terms) {
    for (let g = 0; g < groups.length; g += 2) {
        for (const title of courseTitles[term.trimester - 1]) {

            const lecturer = instructors[(courseId - 1) % instructors.length];
            const practiceInstructor = instructors[(courseId + 5) % instructors.length];

            const assignments = [];

            for (let a = 1; a <= 10; a++) {
                const dueDate = new Date(term.start);

                dueDate.setUTCDate(dueDate.getUTCDate() + a * 7);

                const publishDate = new Date(dueDate);
                publishDate.setUTCDate(publishDate.getUTCDate() - 7);

                let status;

                if (dueDate < snapshotDate) {
                    status = "closed";
                } else if (publishDate <= snapshotDate) {
                    status = "published";
                } else {
                    status = "draft";
                }

                assignments.push({
                    _id: objectId(4, assignmentId++),
                    title: `Assignment ${a}`,
                    description: `Practical task ${a} for ${title}`,
                    createdBy: practiceInstructor._id,
                    createdAt: date(term.start),
                    dueDate: date(dueDate.toISOString()),
                    maxScore: int([10, 20, 50, 100][a % 4]),
                    status: status,
                    submissionCount: int(0),
                    gradedCount: int(0)
                });
            }

            courses.push({
                _id: objectId(3, courseId++),
                title: title,
                description: `University course: ${title}`,
                academicYear: "2026-2027",
                trimester: int(term.trimester),
                credits: int(5),
                lecturerId: lecturer._id,
                practiceInstructorId: practiceInstructor._id,
                groups: [groups[g], groups[g + 1]],
                status: term.status,
                createdAt: date(term.start),
                assignments: assignments
            });
        }
    }
}


const enrollments = [];

let enrollmentId = 1;

for (const course of courses) {
    for (const student of students) {

        if (!course.groups.includes(student.group)) {
            continue;
        }

        const enrollment = {
            _id: objectId(5, enrollmentId++),
            studentId: student._id,
            courseId: course._id,
            enrolledAt: course.createdAt,
            status: course.status === "completed"
                ? "completed"
                : "active",
            courseSummary: {
                title: course.title,
                academicYear: course.academicYear,
                trimester: course.trimester
            }
        };

        if (enrollment.status === "completed") {
            enrollment.completedAt = date("2026-11-30T18:00:00Z");
        }

        enrollments.push(enrollment);
    }
}

saveCollection("enrollments", enrollments);

const submissions = [];

let submissionId = 1;
let seed = 42;

// Детерминированный генератор случайных чисел
function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
}

const studentsById = new Map(
    students.map(s => [s._id.$oid, s])
);

const coursesById = new Map(
    courses.map(c => [c._id.$oid, c])
);

const DAY = 24 * 60 * 60 * 1000;

for (const enrollment of enrollments) {

    const student = studentsById.get(enrollment.studentId.$oid);
    const course = coursesById.get(enrollment.courseId.$oid);

    for (const assignment of course.assignments) {

        // Черновики недоступны студентам
        if (assignment.status === "draft") {
            continue;
        }

        // Не все студенты отправляют работы
        const probability = assignment.status === "closed"
            ? 0.85
            : 0.45;

        if (random() > probability) {
            continue;
        }

        const deadline = new Date(assignment.dueDate.$date).getTime();

        const earliest = Math.max(
            deadline - 7 * DAY,
            new Date(assignment.createdAt.$date).getTime()
        );

        const latest = Math.min(
            deadline,
            snapshotDate.getTime()
        );

        const submittedAt = new Date(
            earliest + Math.floor(random() * (latest - earliest))
        );

        const isGraded = random() < (
            assignment.status === "closed" ? 0.9 : 0.3
        );

        const id = objectId(6, submissionId++);

        const submission = {
            _id: id,
            studentId: student._id,
            courseId: course._id,
            assignmentId: assignment._id,
            fileName: `assignment_${assignment._id.$oid}.pdf`,
            fileKey: `submissions/${id.$oid}/assignment.pdf`,
            submittedAt: date(submittedAt.toISOString()),
            score: null,
            status: "submitted",
            gradedBy: null,
            gradedAt: null,
            studentSummary: {
                firstName: student.firstName,
                lastName: student.lastName
            }
        };

        if (isGraded) {

            const maxScore = Number(assignment.maxScore.$numberInt);

            const score = Math.round(
                maxScore * (0.4 + random() * 0.6)
            );

            const gradingLimit = Math.min(
                submittedAt.getTime() + 7 * DAY,
                snapshotDate.getTime()
            );

            const gradedAt = new Date(
                submittedAt.getTime() +
                Math.floor(random() *
                    (gradingLimit - submittedAt.getTime()))
            );

            submission.status = "graded";
            submission.score = int(score);
            submission.gradedBy = course.practiceInstructorId;
            submission.gradedAt = date(gradedAt.toISOString());
            submission.feedback = "Assignment reviewed";

            assignment.gradedCount = int(
                Number(assignment.gradedCount.$numberInt) + 1
            );
        }

        assignment.submissionCount = int(
            Number(assignment.submissionCount.$numberInt) + 1
        );

        submissions.push(submission);
    }
}

saveCollection("submissions", submissions);
saveCollection("courses", courses);