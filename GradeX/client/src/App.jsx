import {Routes,Route} from "react-router-dom"
import ProtectedRoute from "./components/ProtectedRoute.jsx"
import StaffLayout from "./components/StaffLayout.jsx"
import StudentLayout from "./components/StudentLayout.jsx"
import Landing from "./pages/Landing.jsx"
import Login from "./pages/Login.jsx"
import Register from "./pages/Register.jsx"
import NotFound from "./pages/NotFound.jsx"
import ExamAttempts from "./pages/ExamAttempts.jsx"
import AttemptReview from "./pages/AttemptReview.jsx"
import AdminDashboard from "./pages/admin/AdminDashboard.jsx"
import AdminUsers from "./pages/admin/AdminUsers.jsx"
import AdminClasses from "./pages/admin/AdminClasses.jsx"
import AdminExams from "./pages/admin/AdminExams.jsx"
import AdminLogs from "./pages/admin/AdminLogs.jsx"
import TeacherDashboard from "./pages/teacher/TeacherDashboard.jsx"
import Questions from "./pages/teacher/Questions.jsx"
import QuestionForm from "./pages/teacher/QuestionForm.jsx"
import TeacherExams from "./pages/teacher/TeacherExams.jsx"
import ExamForm from "./pages/teacher/ExamForm.jsx"
import StudentDashboard from "./pages/student/StudentDashboard.jsx"
import StudentExams from "./pages/student/StudentExams.jsx"
import ExamInstructions from "./pages/student/ExamInstructions.jsx"
import LiveExam from "./pages/student/LiveExam.jsx"
import Submitted from "./pages/student/Submitted.jsx"
import Results from "./pages/student/Results.jsx"
const App=()=>{
    return (
        <Routes>
            <Route path="/" element={<Landing/>}/>
            <Route path="/login" element={<Login/>}/>
            <Route path="/register" element={<Register/>}/>
            <Route element={<ProtectedRoute roles={['admin']}/>}>
                <Route element={<StaffLayout/>}>
                    <Route path="/admin" element={<AdminDashboard/>}/>
                    <Route path="/admin/users" element={<AdminUsers/>}/>
                    <Route path="/admin/classes" element={<AdminClasses/>}/>
                    <Route path="/admin/exams" element={<AdminExams/>}/>
                    <Route path="/admin/exams/:examId/attempts" element={<ExamAttempts/>}/>
                    <Route path="/admin/attempts/:attemptId" element={<AttemptReview/>}/>
                    <Route path="/admin/logs" element={<AdminLogs/>}/>
                </Route>
            </Route>
            <Route element={<ProtectedRoute roles={['teacher']}/>}>
                <Route element={<StaffLayout/>}>
                    <Route path="/teacher" element={<TeacherDashboard/>}/>
                    <Route path="/teacher/questions" element={<Questions/>}/>
                    <Route path="/teacher/questions/new" element={<QuestionForm/>}/>
                    <Route path="/teacher/questions/:id/edit" element={<QuestionForm/>}/>
                    <Route path="/teacher/exams" element={<TeacherExams/>}/>
                    <Route path="/teacher/exams/new" element={<ExamForm/>}/>
                    <Route path="/teacher/exams/:id/edit" element={<ExamForm/>}/>
                    <Route path="/teacher/exams/:examId/attempts" element={<ExamAttempts/>}/>
                    <Route path="/teacher/attempts/:attemptId" element={<AttemptReview/>}/>
                </Route>
            </Route>
            <Route element={<ProtectedRoute roles={['student']}/>}>
                <Route path="/student/attempt/:attemptId" element={<LiveExam/>}/>
                <Route element={<StudentLayout/>}>
                    <Route path="/student" element={<StudentDashboard/>}/>
                    <Route path="/student/exams" element={<StudentExams/>}/>
                    <Route path="/student/exams/:examId" element={<ExamInstructions/>}/>
                    <Route path="/student/submitted/:attemptId" element={<Submitted/>}/>
                    <Route path="/student/results" element={<Results/>}/>
                    <Route path="/student/results/:attemptId" element={<AttemptReview/>}/>
                </Route>
            </Route>
            <Route path="*" element={<NotFound/>}/>
        </Routes>
    )
}
export default App
