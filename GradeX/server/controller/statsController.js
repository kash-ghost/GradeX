import User from "../model/userModel.js"
import Class from "../model/classModel.js"
import Exam from "../model/examModel.js"
import ExamAssignment from "../model/examAssignmentModel.js"
import ExamAttempt from "../model/examAttemptModel.js"
import AuditLog from "../model/auditLogModel.js"
const ignoredActions=['answer_saved','tab_hidden','tab_visible']
const teacherStats=async(req,res)=>{
    try {
        const exams=await Exam.find({createdBy:req.user._id}).select('_id')
        const examIds=exams.map((item)=>item._id)
        const assignments=await ExamAssignment.find({examId:{$in:examIds}}).select('classId')
        const classIds=[...new Set(assignments.map((item)=>String(item.classId)))]
        const totalStudents=classIds.length?await User.countDocuments({role:'student',classId:{$in:classIds}}):0
        const totalAttempts=await ExamAttempt.countDocuments({examId:{$in:examIds},status:{$ne:'in_progress'}})
        const pendingAttempts=await ExamAttempt.find({examId:{$in:examIds},status:{$ne:'in_progress'},evaluationStatus:'pending'})
            .populate('studentId','name')
            .populate('examId','title')
            .sort({submittedAt:-1})
            .limit(6)
        const pending=pendingAttempts.map((item)=>({
            attemptId:item._id,
            student:item.studentId?item.studentId.name:'Removed user',
            exam:item.examId?item.examId.title:'Deleted exam'
        }))
        res.status(200).json({
            message:'dashboard data found',
            success:true,
            totalExams:exams.length,
            totalStudents,
            totalAttempts,
            pending
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({message:'internal server error',success:false})
    }
}
const adminStats=async(req,res)=>{
    try {
        const totalUsers=await User.countDocuments()
        const totalTeachers=await User.countDocuments({role:'teacher'})
        const totalStudents=await User.countDocuments({role:'student'})
        const totalClasses=await Class.countDocuments()
        const totalExams=await Exam.countDocuments()
        const totalAttempts=await ExamAttempt.countDocuments()
        const recent=await AuditLog.find({action:{$nin:ignoredActions}})
            .populate('userId','name role')
            .sort({createdAt:-1})
            .limit(8)
        res.status(200).json({
            message:'platform data found',
            success:true,
            totalUsers,
            totalTeachers,
            totalStudents,
            totalClasses,
            totalExams,
            totalAttempts,
            recent
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({message:'internal server error',success:false})
    }
}
const showLogs=async(req,res)=>{
    try {
        const page=Math.max(Number(req.query.page) || 1,1)
        const limit=15
        const filter={action:{$nin:ignoredActions}}
        if(req.query.action){
            filter.action={$eq:req.query.action,$nin:ignoredActions}
        }
        const total=await AuditLog.countDocuments(filter)
        const logs=await AuditLog.find(filter)
            .populate('userId','name role')
            .sort({createdAt:-1})
            .skip((page-1)*limit)
            .limit(limit)
        const actions=await AuditLog.distinct('action',{action:{$nin:ignoredActions}})
        res.status(200).json({
            message:'logs found successfully',
            success:true,
            logs,
            actions,
            pages:Math.max(Math.ceil(total/limit),1)
        })
    } catch (error) {
        res.status(500).json({message:'internal server error',success:false})
    }
}
export {teacherStats,adminStats,showLogs}
