# 1. Project framing

**Goal and users.** The University Learning Platform supports trimester-based course offerings, assignment submission and grading for university students and instructors. Its goal is to make frequent course and assignment reads direct while preserving the consistency of academic records and submission progress.

**Why MongoDB fits this workload.** Operations #1 and #2 account for an estimated 18,000 and 12,000 reads per day respectively in the Assignment 3 workload (design estimates, not measured throughput). Assignment instructions, deadlines and publication states are read together with the course in #1. Embedding at most 30 assignments gives a single course-content read after an indexed enrollment check. Operation #2 uses embedded course summaries to avoid joining the courses collection whenever a student lists enrolled courses. Submission history is much larger and is accessed independently, so submissions remain separate documents; file metadata is stored rather than the file bytes. Computed counters prevent repeated aggregation when instructors inspect progress, with transaction cost accepted for submission and grading writes. This is an access-pattern decision, not a general claim that a NoSQL database is always faster.

## Existing applications: Moodle and Canvas

| Observable interface | Co-access inference | Correspondence in our model |
|---|---|---|
| Moodle's My courses lists a user's enrolled courses and supports current/past/future filtering and name sorting. [1] | Course identity, readable title and enrollment state must be available together for a course list. | Q02 obtains the title, trimester, academic year and enrollment status directly from the enrollments collection with courseSummary. |
| Moodle's assignment grading summary shows counts and the grading table lists student information, submission status and grading/feedback information. [2] | Instructor screens need student display information, submission state and aggregate progress without requiring the file binary for every row. | Q04/Q13 return studentSummary from submissions; submissionCount and gradedCount are stored in courses.assignments and maintained by Q05/Q06. |
| Canvas's course Assignments page displays assignment names, deadlines, availability and points and groups assignments by date. [3] | Assignment list views need course-scoped assignment metadata together; publication/availability information affects visibility. | Q01 reads the embedded assignments with the course, filtering out drafts. Q09/Q10 demonstrate publication and deadline editing. |

These comparisons infer data-access needs from documented interfaces, not the physical schemas used internally by Moodle or Canvas. Our prototype is deliberately narrower than either mature LMS: it makes the university-specific trimester model, bounded assignment arrays and transaction-maintained counters explicit, and provides a reproducible synthetic database with observable CRUD and integrity checks. It does not reproduce their full feature sets, user interfaces, authentication, assessment schemes or file-storage infrastructure.

## UML

- Use case diagram: student and instructor actors and all ten ranked Assignment 3 operations.
- Sequence diagram: operation #1. The application first checks an active enrollment, then reads course content with a projection filtering visible assignments. An unauthorized student receives an error and the second database call does not occur. The success path takes two indexed database calls (one authorization check and one content read), not a single end-to-end query.

## Sources

1. MoodleDocs, *My courses*, https://docs.moodle.org/500/en/My_courses
2. MoodleDocs, *Using Assignment*, https://docs.moodle.org/503/en/Viewing_an_assignment
3. Instructure Community, *How do I view Assignments as a student?*, https://community.instructure.com/cy/instructure/kb/articles/661207-how-do-i-view-assignments-as-a-student
