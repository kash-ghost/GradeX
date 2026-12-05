# 🎓 GradeX — Online Examination & Assessment Platform

\<p align="center">   \<img src="[https://img.shields.io/badge/Project-Capstone-6366f1?style=for-the-badge](https://img.shields.io/badge/Project-Capstone-6366f1?style=for-the-badge)" />   \<img src="[https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61dafb?style=for-the-badge](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61dafb?style=for-the-badge)" />   \<img src="[https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?style=for-the-badge](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?style=for-the-badge)" />   \<img src="[https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge](https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge)" /> \</p>

\<p align="center">   A web-based examination platform where teachers create and manage exams, students take timed assessments, and administrators manage the system. \</p>

\<p align="center">   🌐 \*\*Live Application:\*\* [https://grade-x-kappa.vercel.app/](https://grade-x-kappa.vercel.app/)     ⚙️ \*\*Backend API:\*\* [https://gradex-uivt.onrender.com/api](https://gradex-uivt.onrender.com/api) \</p>

---

## 📌 1. About the Project

**GradeX** is a full-stack Online Examination & Assessment Platform developed as a college capstone project.

The platform provides three types of user access:

- 👨‍💼 **Admin:** Manages users, classes, and platform activity.
- 👨‍🏫 **Teacher:** Creates question banks, prepares exams, assigns classes, and evaluates written answers.
- 👨‍🎓 **Student:** Takes scheduled examinations, submits answers, and checks results.

GradeX supports automatic evaluation of objective questions and manual evaluation of written answers.

## 🛠️ 2. Technology Stack

| Technology    | Purpose                        |
| ------------- | ------------------------------ |
| React         | Frontend interface             |
| Vite          | Frontend development and build |
| Tailwind CSS  | UI styling                     |
| Node.js       | Backend runtime                |
| Express.js    | REST API                       |
| MongoDB Atlas | Cloud database                 |
| Mongoose      | Database management            |
| JWT           | Authentication                 |
| bcrypt        | Password hashing               |
| Axios         | API communication              |

## ✨ 3. Main Features

### 🔐 Authentication & User Management

- Secure login and registration.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access for Admin, Teacher, and Student.
- Protected routes and authorization checks.

### 📚 Question Bank

- Create, view, edit, and delete questions.
- Supports MCQ, True/False, and Short Answer.
- Organize questions by subject, topic, and difficulty.
- Assign marks to individual questions.

### 📝 Examination Management

- Create and manage examinations.
- Add instructions and set exam duration.
- Configure examination start and end times.
- Select questions from the question bank.
- Assign examinations to specific classes.
- Publish and unpublish examinations.

### ⏱️ Online Examination System

- Timed examinations with server-managed deadlines.
- Automatic answer saving.
- Timer continues correctly after refreshing the page.
- Manual submission and automatic submission when time expires.
- One attempt per student.
- Duplicate submissions are prevented.

### 📊 Evaluation & Results

- Automatic evaluation of MCQ and True/False answers.
- Manual evaluation of short-answer questions.
- Teachers can review pending written answers and award marks.
- Students can view examination results and scores.
- Examination submissions and evaluation status are available.

### 🛡️ Admin Dashboard & Audit Logs

- Manage platform users and classes.
- View basic platform statistics.
- Monitor important platform activities.
- Audit logs record login, exam start, submissions, and evaluations.

## 👥 4. Demo Accounts

The following accounts are available after running the seed script.

| Role       | Email                                            | Password   |
| ---------- | ------------------------------------------------ | ---------- |
| 🔴 Admin   | [admin@gradex.com](mailto\:admin@gradex.com)     | admin123   |
| 🔵 Teacher | [teacher@gradex.com](mailto\:teacher@gradex.com) | teacher123 |
| 🟢 Student | [student@gradex.com](mailto\:student@gradex.com) | student123 |

> These are demonstration credentials for testing the application.

## 🚀 5. Run Locally

### Requirements

- Node.js 18 or newer
- MongoDB local instance or MongoDB Atlas
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/kash-ghost/GradeX.git
cd GradeX
```

Install dependencies:

```bash
npm run install-all
```

### Configure Environment Variables

Create `server/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### Load Demo Data

```bash
npm run seed
```

⚠️ **Important:** The seed script clears existing application data before inserting demo data. Use it only with a database intended for testing.

### Start the Application

Open two terminals.

**Terminal 1 — Backend**

```bash
npm run dev:server
```

**Terminal 2 — Frontend**

```bash
npm run dev:client
```

Open the application:

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://localhost:5000](http://localhost:5000)

## ☁️ 6. Deployment

GradeX is deployed using MongoDB Atlas, Render, and Vercel.

| Service  | Platform      | Purpose                   |
| -------- | ------------- | ------------------------- |
| Database | MongoDB Atlas | Cloud database            |
| Backend  | Render        | Express API hosting       |
| Frontend | Vercel        | React application hosting |

### Deployment Links

- 🌐 **Frontend:** [https://grade-x-kappa.vercel.app/](https://grade-x-kappa.vercel.app/)
- ⚙️ **Backend:** [https://gradex-uivt.onrender.com/](https://gradex-uivt.onrender.com/)
- 🔗 **API Base URL:** [https://gradex-uivt.onrender.com/api](https://gradex-uivt.onrender.com/api)

### Environment Configuration

**Render**

```env
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_secret_key
CLIENT_URL=https://grade-x-kappa.vercel.app
```

**Vercel**

```env
VITE_API_URL=https://gradex-uivt.onrender.com/api
```

The frontend communicates with the deployed backend through the configured API URL. CORS is configured to allow requests from the frontend.

## 🗂️ 7. Project Structure

```text
GradeX/
│
├── server/
│   ├── database/
│   ├── model/
│   ├── controller/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   ├── index.js
│   ├── seed.js
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── teacher/
│   │   │   └── student/
│   │   ├── context/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
│
└── README.md
```

## 🗄️ 8. Database Models

| Model          | Purpose                                    |
| -------------- | ------------------------------------------ |
| User           | Stores user information and roles          |
| Class          | Stores class information                   |
| Question       | Stores question bank data                  |
| Exam           | Stores examination details                 |
| ExamQuestion   | Stores questions assigned to exams         |
| ExamAssignment | Connects exams with classes                |
| ExamAttempt    | Tracks student examination attempts        |
| Answer         | Stores submitted answers and awarded marks |
| AuditLog       | Records important platform activities      |

## 🔒 9. Security Implementation

- Passwords are hashed using bcrypt.
- JWT tokens protect authenticated routes.
- Backend role checks restrict access to specific features.
- Teachers can manage only their permitted examination and question data.
- Students can access only their own attempts and results.
- Correct answers are not exposed through the active examination API.
- Server-side deadline validation controls examination duration.
- Database constraints prevent duplicate attempts and answers.
- Submission status changes prevent duplicate submissions.

## ⚠️ 10. Current Limitations

- No forgot-password functionality.
- No email notification system.
- No negative marking.
- Exam editing is restricted once students have started attempting it.
- The free Render backend may take some time to respond after inactivity.

## 🧪 11. Application Testing

The deployed application has been tested using all three demo roles:

- ✅ Admin login
- ✅ Teacher login
- ✅ Student login
- ✅ MongoDB Atlas connection
- ✅ Demo data seeding
- ✅ Frontend-to-backend communication

## 🎯 12. Project Objective

The objective of GradeX is to simplify the examination process through a centralized digital platform.

It reduces manual examination management, provides automated objective evaluation, supports teacher-based written assessment, and gives administrators control over platform activity.

---

\<p align="center">
&#x20; \*\*GRADE X\*\*

*A smarter approach to online examinations.*

Built with React, Node.js, Express, and MongoDB.

\</p>
