# Study lab

A study site for Materials Science, Numerical Methods and Differential Equations: https://cloud-byte1.github.io/study-lab/

- **Courses:** units, lessons, practice, quizzes, unit tests and a course challenge. Four skills per lesson, five mastery levels.
- **Study room:** class notes, study guides and homework become a lesson with practice.
- **Plan:** a syllabus becomes class times, exams, a daily schedule and a readiness score per exam.
- **Homework:** due dates from a Canvas calendar feed, and a folder of Canvas downloads that sorts itself into classes.
- **AI (Gemini, with your own key):** writes new questions from the textbook pages, leans toward what the professor stresses, grades work, plans the day.
- **Account (Supabase):** progress, notes and files, private to each person.

## Files

| File | What it holds |
| --- | --- |
| `src/mat.js`, `src/num.js`, `src/ode.js` | Lessons and built-in questions |
| `src/book.js` | Lessons by textbook section, and full problems |
| `src/media.js` | Videos, free readings, textbook page numbers |
| `src/bank.js` | Cuts real problems out of the learner's own PDF, in the browser |
| `src/ai.js` | Everything the AI does |
| `src/inbox.js` | Canvas folder: reads, sorts and builds lessons from downloaded files |
| `src/plan.js` | Syllabus, daily schedule, exam readiness |
| `src/session.js` | Practice, quizzes, mastery |
| `src/cloud.js` | Sign-in, sync, files, Canvas |
| `src/views.js`, `src/events.js`, `src/boot.js`, `src/style.css` | Pages, buttons, start-up, looks |
| `supabase/` | Database rules and the Canvas function |

## Build

```
node check.js && node check2.js   # checks every question, equation and diagram
node build.js                     # writes index.html
```

No keys, notes or copyrighted books belong in this repo. The Supabase key in `src/cloud.js` is the public one; the database rules do the protecting.

*Notes on Diffy Qs* by Jiří Lebl is included under CC BY-SA 4.0 as an unofficial rebuild. KaTeX, PDF.js and supabase-js are in `vendor/` under their own licenses.
