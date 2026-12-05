# GradeX - Online Examination & Assessment Platform

Full-stack capstone project (Project 2 in the handbook). Teachers build question banks and timed exams, students sit them, objective answers are marked automatically, teachers mark written answers, and admins monitor the platform.

**Stack:** React + Vite + Tailwind CSS, Node.js + Express, MongoDB + Mongoose, JWT + bcrypt, Axios.

## 1. Run it locally

You need Node.js 18 or newer and a MongoDB database (local MongoDB, or a free MongoDB Atlas cluster).

```bash
# 1. install everything
npm run install-all

# 2. server settings
cp server/.env.example server/.env        # then edit MONGO_URI and JWT_SECRET

# 3. client settings
cp client/.env.example client/.env

# 4. load demo data (WARNING: wipes the database it points to)
npm run seed

# 5. start, in two terminals
npm run dev:server      # http://localhost:5000
npm run dev:client      # http://localhost:5173
```

On Windows, replace `cp` with `copy`.

### Environment variables

| File | Name | Meaning |
|---|---|---|
| server/.env | `MONGO_URI` | MongoDB connection string |
| server/.env | `JWT_SECRET` | Long random text used to sign tokens |
| server/.env | `CLIENT_URL` | Frontend address(es) allowed by CORS, comma separated |
| server/.env | `PORT` | Optional, default 5000 (Render sets it for you) |
| client/.env | `VITE_API_URL` | Backend address ending in `/api` |

### Demo accounts (created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@gradex.com | admin123 |
| Teacher | teacher@gradex.com | teacher123 |
| Student (BCA Sec A) | student@gradex.com | student123 |
| Student (BCA Sec A) | student2@gradex.com | student123 |
| Student (BCA Sec B) | student3@gradex.com | student123 |

Sample data: 10 questions (MCQ, true/false, short), one finished exam with two submitted attempts (written answers waiting for the teacher), one exam open now, one upcoming exam and one draft.

## 2. Deploy

Order matters: database, then backend, then frontend, then fix CORS.

**MongoDB Atlas**
1. Create a free cluster and a database user. Avoid special characters in the password, or URL-encode them.
2. Network Access: allow `0.0.0.0/0`.
3. Copy the connection string and add a database name: `mongodb+srv://USER:PASS@cluster.mongodb.net/gradex`.
4. Load demo data once from your computer: put that string in `server/.env` and run `npm run seed`.

**Backend on Render** (Web Service)
- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `npm start`
- Environment: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (set after step below), `NODE_VERSION=20`
- Open `https://YOUR-SERVICE.onrender.com/` and you should see `GradeX api is running`. Free instances sleep, so the first request can take about a minute.

**Frontend on Vercel**
- Root Directory: `client`
- Framework: Vite, Build Command `npm run build`, Output Directory `dist`
- Environment: `VITE_API_URL=https://YOUR-SERVICE.onrender.com/api`
- `client/vercel.json` already makes page refreshes work on routes like `/student/exams`.

**Last step:** put the Vercel address in Render's `CLIENT_URL` (no path; a trailing slash is fine) and redeploy the backend. Netlify works the same way if you add a `_redirects` file containing `/* /index.html 200`.

## 3. Features

- **Auth:** register, login, logout, bcrypt hashing, JWT, protected routes and role checks on the backend.
- **Question bank:** MCQ, true/false and short answer, with subject, topic, difficulty and marks. Full CRUD, filters.
- **Exams:** title, instructions, duration, start/end window, question selection with marks, class assignment, publish/unpublish.
- **Exam engine:** the server stores a deadline for each attempt. The timer is rebuilt from the server after a refresh, answers save as you go, the question palette shows answered questions, and the exam can be submitted manually or automatically at timeout. A server job checks expired attempts every 30 seconds. One attempt per student and duplicate submissions are blocked.
- **Evaluation:** MCQ and true/false marked on submit, short answers marked by the teacher, score and percentage stored.
- **Dashboards and results:** simple counts for teachers and admins, a list of written answers waiting for marks, a student results table and an exam submissions table.
- **Audit log:** records logins, exam starts, manual submissions, automatic submissions and evaluations. Individual answer saves and browser tab changes are not tracked.

## 4. Folder structure

```
server/   index.js, seed.js, database/, model/, controller/, routes/, middleware/, utils/
client/   src/components, src/pages (admin, teacher, student), src/context, src/services, src/utils
```

## 5. Database models

| Model | Main fields |
|---|---|
| User | name, email, password (hash), role, classId |
| Class | name |
| Question | text, type, options, correctAnswer, subject, topic, difficulty, marks, createdBy |
| Exam | title, instructions, duration, startTime, endTime, totalMarks, status, createdBy |
| ExamQuestion | examId, order, marks and a **copy** of the question (so later edits to the bank never change a scheduled or finished exam) |
| ExamAssignment | examId, classId (unique together) |
| ExamAttempt | examId, studentId (unique together), startedAt, deadline, submittedAt, status, score, totalMarks, evaluationStatus |
| Answer | attemptId, examQuestionId (unique together), response, marksAwarded |
| AuditLog | userId, action, details, createdAt |

## 6. API endpoints

All routes start with `/api`. "Any" means any logged-in user.

| Method | Path | Who | Purpose |
|---|---|---|---|
| POST | /auth/signup | public | register student or teacher |
| POST | /auth/login | public | login, returns token |
| GET | /auth/profile | any | restore the signed-in user session |
| GET | /classes | public | list classes |
| POST, DELETE | /classes, /classes/:id | admin | manage classes |
| GET, POST | /users | admin | list (filter, page) / create users |
| PUT, DELETE | /users/:id | admin | update / delete user |
| GET, POST | /questions | teacher | list (filters) / create |
| GET, PUT, DELETE | /questions/:id | teacher | own questions only |
| GET | /exams | any | role-aware list (students see only eligible published exams) |
| GET | /exams/:id | any | student: details without questions. teacher/admin: with questions |
| POST, PUT | /exams, /exams/:id | teacher | create / edit (edit blocked once attempts exist) |
| PATCH | /exams/:id/publish | teacher | publish / unpublish |
| DELETE | /exams/:id | teacher, admin | delete |
| POST | /attempts/start/:examId | student | start or resume attempt |
| GET | /attempts/:id | student | questions (no correct answers), saved answers, remaining seconds |
| PUT | /attempts/:id/answer | student | save one answer |
| POST | /attempts/:id/submit | student | submit |
| GET | /attempts/mine | student | attempt history |
| GET | /attempts/exam/:examId | teacher, admin | attempts of an exam |
| GET | /attempts/:id/result | owner, exam teacher, admin | answer sheet and marks |
| PUT | /attempts/:id/evaluate | teacher | award marks for written answers |
| GET | /stats/teacher, /stats/admin | by role | basic dashboard counts |
| GET | /stats/logs | admin | audit logs |

## 7. Security notes

- Passwords are hashed with bcrypt. Secrets only come from environment variables.
- Every private route checks the token, then the role, then ownership (a student cannot open another student's attempt, a teacher cannot touch another teacher's exam).
- The student exam API never sends `correctAnswer`. After submitting, a student sees correct answers only once the exam window has closed for everyone.
- Start time, end time, deadline and answer saving are all checked on the server. Unique database indexes stop duplicate attempts and duplicate answers, and submission uses an atomic status change so it can only happen once.
- Public registration creates students and teachers only. Admins are created by the seed script or by another admin.

## 8. Known limits

- Code was syntax-checked but the full app has not been run against a live database in the environment it was written in, so do a full walkthrough of all three roles after the first setup (the checklist below).
- No forgot-password flow, no negative marking, no email.
- Editing an exam is blocked once a student has started it.

### Quick walkthrough to confirm everything works

1. Login as admin: dashboard numbers show, add a class, check Users and Audit logs.
2. Login as teacher: add a question, build an exam for BCA Sec A (opens now, closes later), publish it.
3. Login as student: open the exam, answer, refresh the page (timer must continue), submit.
4. Teacher: Dashboard shows a pending evaluation, open it, award marks.
5. Student: Results shows the final score and marking status in a simple table.
