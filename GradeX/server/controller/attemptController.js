import Exam from "../model/examModel.js"
import ExamQuestion from "../model/examQuestionModel.js"
import ExamAssignment from "../model/examAssignmentModel.js"
import ExamAttempt from "../model/examAttemptModel.js"
import Answer from "../model/answerModel.js"
import User from "../model/userModel.js"
import addLog from "../utils/log.js"
import {finishAttempt} from "../utils/examHelper.js"
const startAttempt=async(req,res)=>{
    try {
        const exam=await Exam.findById(req.params.examId)
        if(!exam || exam.status!=='published'){
            return res.status(404).json({
                message:'exam not found',
                success:false
            })
        }
        const assigned=await ExamAssignment.findOne({examId:exam._id,classId:req.user.classId})
        if(!assigned){
            return res.status(403).json({
                message:'this exam is not assigned to your class',
                success:false
            })
        }
        let attempt=await ExamAttempt.findOne({examId:exam._id,studentId:req.user._id})
        if(!attempt){
            const now=new Date()
            if(now<exam.startTime){
                return res.status(400).json({
                    message:'this exam has not started yet',
                    success:false
                })
            }
            if(now>exam.endTime){
                return res.status(400).json({
                    message:'this exam has ended',
                    success:false
                })
            }
            const byDuration=new Date(now.getTime()+exam.duration*60000)
            const deadline=byDuration<exam.endTime?byDuration:exam.endTime
            try {
                attempt=await ExamAttempt.create({
                    examId:exam._id,
                    studentId:req.user._id,
                    startedAt:now,
                    deadline,
                    totalMarks:exam.totalMarks
                })
                await addLog(req.user._id,'exam_started',exam.title)
            } catch (error) {
                attempt=await ExamAttempt.findOne({examId:exam._id,studentId:req.user._id})
                if(!attempt){
                    throw error
                }
            }
        }
        res.status(200).json({
            message:'attempt ready',
            success:true,
            attemptId:attempt._id,
            status:attempt.status
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const getAttempt=async(req,res)=>{
    try {
        let attempt=await ExamAttempt.findById(req.params.id)
        if(!attempt || !attempt.studentId.equals(req.user._id)){
            return res.status(403).json({
                message:'this attempt is not yours',
                success:false
            })
        }
        if(attempt.status==='in_progress' && new Date()>=attempt.deadline){
            await finishAttempt(attempt._id,'auto_submitted')
            attempt=await ExamAttempt.findById(attempt._id)
        }
        if(attempt.status!=='in_progress'){
            return res.status(400).json({
                message:'this exam is already submitted',
                success:false,
                submitted:true
            })
        }
        const exam=await Exam.findById(attempt.examId)
        const questions=await ExamQuestion.find({examId:attempt.examId}).sort('order').select('text type options marks order')
        const answers=await Answer.find({attemptId:attempt._id}).select('examQuestionId response')
        const remainingSeconds=Math.max(0,Math.floor((attempt.deadline-new Date())/1000))
        res.status(200).json({
            message:'attempt found successfully...',
            success:true,
            exam:{title:exam.title,duration:exam.duration},
            questions,
            answers,
            remainingSeconds
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const saveAnswer=async(req,res)=>{
    try {
        const attempt=await ExamAttempt.findById(req.params.id)
        if(!attempt || !attempt.studentId.equals(req.user._id)){
            return res.status(403).json({
                message:'this attempt is not yours',
                success:false
            })
        }
        if(attempt.status!=='in_progress'){
            return res.status(400).json({
                message:'this exam is already submitted',
                success:false,
                expired:true
            })
        }
        if(new Date()>=attempt.deadline){
            await finishAttempt(attempt._id,'auto_submitted')
            return res.status(400).json({
                message:'time is over, exam was submitted',
                success:false,
                expired:true
            })
        }
        const {examQuestionId}=req.body
        const response=String(req.body.response ?? '')
        const examQuestion=await ExamQuestion.findOne({_id:examQuestionId,examId:attempt.examId})
        if(!examQuestion){
            return res.status(400).json({
                message:'question does not belong to this exam',
                success:false
            })
        }
        if(response!=='' && examQuestion.type!=='short' && !examQuestion.options.includes(response)){
            return res.status(400).json({
                message:'invalid answer option',
                success:false
            })
        }
        if(response.length>3000){
            return res.status(400).json({
                message:'answer is too long',
                success:false
            })
        }
        await Answer.findOneAndUpdate(
            {attemptId:attempt._id,examQuestionId:examQuestion._id},
            {response},
            {upsert:true,new:true}
        )
        res.status(200).json({
            message:'answer saved',
            success:true
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const submitAttempt=async(req,res)=>{
    try {
        const attempt=await ExamAttempt.findById(req.params.id)
        if(!attempt || !attempt.studentId.equals(req.user._id)){
            return res.status(403).json({
                message:'this attempt is not yours',
                success:false
            })
        }
        let status='submitted'
        if(req.body.auto && new Date().getTime()>=attempt.deadline.getTime()-5000){
            status='auto_submitted'
        }
        const done=await finishAttempt(attempt._id,status)
        if(!done){
            return res.status(400).json({
                message:'this exam is already submitted',
                success:false,
                submitted:true
            })
        }
        res.status(200).json({
            message:'exam submitted successfully...',
            success:true
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const myAttempts=async(req,res)=>{
    try {
        const attempts=await ExamAttempt.find({studentId:req.user._id}).populate('examId','title endTime').sort({startedAt:-1})
        res.status(200).json({
            message:'attempts found successfully...',
            success:true,
            attempts
        })
    } catch (error) {
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const examAttempts=async(req,res)=>{
    try {
        const exam=await Exam.findById(req.params.examId)
        if(!exam){
            return res.status(404).json({
                message:'exam not found',
                success:false
            })
        }
        if(req.user.role==='teacher' && !exam.createdBy.equals(req.user._id)){
            return res.status(403).json({
                message:'this is not your exam',
                success:false
            })
        }
        const attempts=await ExamAttempt.find({examId:exam._id}).populate('studentId','name email').sort({startedAt:-1})
        res.status(200).json({
            message:'attempts found successfully...',
            success:true,
            exam:{_id:exam._id,title:exam.title,totalMarks:exam.totalMarks},
            attempts
        })
    } catch (error) {
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const getResult=async(req,res)=>{
    try {
        const attempt=await ExamAttempt.findById(req.params.id)
        if(!attempt){
            return res.status(404).json({
                message:'attempt not found',
                success:false
            })
        }
        const exam=await Exam.findById(attempt.examId)
        const isOwner=attempt.studentId.equals(req.user._id)
        const isStaff=req.user.role==='admin' || (req.user.role==='teacher' && exam.createdBy.equals(req.user._id))
        if(!isOwner && !isStaff){
            return res.status(403).json({
                message:'you cannot see this result',
                success:false
            })
        }
        if(attempt.status==='in_progress'){
            return res.status(400).json({
                message:'the exam is still in progress',
                success:false
            })
        }
        const showCorrect=isStaff || new Date()>exam.endTime
        const examQuestions=await ExamQuestion.find({examId:exam._id}).sort('order')
        const answers=await Answer.find({attemptId:attempt._id})
        const student=await User.findById(attempt.studentId).select('name email')
        const rows=examQuestions.map((item)=>{
            const answer=answers.find((entry)=>entry.examQuestionId.equals(item._id))
            return {
                examQuestionId:item._id,
                answerId:answer?answer._id:null,
                text:item.text,
                type:item.type,
                options:item.options,
                subject:item.subject,
                marks:item.marks,
                response:answer?answer.response:'',
                marksAwarded:answer?answer.marksAwarded:0,
                correctAnswer:showCorrect?item.correctAnswer:null
            }
        })
        res.status(200).json({
            message:'result found successfully...',
            success:true,
            attempt,
            exam:{_id:exam._id,title:exam.title,totalMarks:exam.totalMarks},
            student,
            rows,
            answersHidden:!showCorrect,
            canEvaluate:req.user.role==='teacher' && isStaff
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const evaluateAttempt=async(req,res)=>{
    try {
        const attempt=await ExamAttempt.findById(req.params.id)
        if(!attempt){
            return res.status(404).json({
                message:'attempt not found',
                success:false
            })
        }
        const exam=await Exam.findById(attempt.examId)
        if(!exam.createdBy.equals(req.user._id)){
            return res.status(403).json({
                message:'this is not your exam',
                success:false
            })
        }
        if(attempt.status==='in_progress'){
            return res.status(400).json({
                message:'the exam is still in progress',
                success:false
            })
        }
        const marks=req.body.marks
        if(!Array.isArray(marks) || marks.length===0){
            return res.status(400).json({
                message:'marks are required',
                success:false
            })
        }
        const updates=[]
        for(const item of marks){
            const answer=await Answer.findOne({_id:item.answerId,attemptId:attempt._id})
            if(!answer){
                return res.status(400).json({
                    message:'answer not found for this attempt',
                    success:false
                })
            }
            const examQuestion=await ExamQuestion.findById(answer.examQuestionId)
            const value=Number(item.marksAwarded)
            if(examQuestion.type!=='short'){
                return res.status(400).json({
                    message:'only short answers can be evaluated manually',
                    success:false
                })
            }
            if(isNaN(value) || value<0 || value>examQuestion.marks){
                return res.status(400).json({
                    message:'marks must be between 0 and '+examQuestion.marks,
                    success:false
                })
            }
            updates.push({answer,value})
        }
        for(const item of updates){
            item.answer.marksAwarded=item.value
            await item.answer.save()
        }
        const allAnswers=await Answer.find({attemptId:attempt._id})
        let score=0
        for(const answer of allAnswers){
            score+=answer.marksAwarded
        }
        attempt.score=score
        attempt.evaluationStatus='evaluated'
        await attempt.save()
        await addLog(req.user._id,'result_evaluated','attempt '+attempt._id)
        res.status(200).json({
            message:'evaluation saved successfully...',
            success:true,
            score
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
export {startAttempt,getAttempt,saveAnswer,submitAttempt,myAttempts,examAttempts,getResult,evaluateAttempt}
