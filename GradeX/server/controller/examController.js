import mongoose from "mongoose"
import Exam from "../model/examModel.js"
import ExamQuestion from "../model/examQuestionModel.js"
import ExamAssignment from "../model/examAssignmentModel.js"
import ExamAttempt from "../model/examAttemptModel.js"
import Answer from "../model/answerModel.js"
import Question from "../model/questionModel.js"
import Class from "../model/classModel.js"
import {saveExamQuestions} from "../utils/examHelper.js"
const getPhase=(exam)=>{
    const now=new Date()
    if(now<exam.startTime){
        return 'upcoming'
    }
    if(now>exam.endTime){
        return 'ended'
    }
    return 'active'
}
const checkExam=async(body,teacherId)=>{
    const title=String(body.title || '').trim()
    const instructions=String(body.instructions || '')
    const duration=Number(body.duration)
    const startTime=new Date(body.startTime)
    const endTime=new Date(body.endTime)
    const {classIds,questions}=body
    if(!title){
        return {error:'exam title is required'}
    }
    if(!Number.isInteger(duration) || duration<1 || duration>600){
        return {error:'duration must be between 1 and 600 minutes'}
    }
    if(isNaN(startTime) || isNaN(endTime)){
        return {error:'start and end time are required'}
    }
    if(endTime<=startTime){
        return {error:'end time must be after start time'}
    }
    if(!Array.isArray(classIds) || classIds.length===0 || !classIds.every((id)=>mongoose.isValidObjectId(id))){
        return {error:'select at least one class'}
    }
    const uniqueClassIds=[...new Set(classIds)]
    const classCount=await Class.countDocuments({_id:{$in:uniqueClassIds}})
    if(classCount!==uniqueClassIds.length){
        return {error:'one of the classes was not found'}
    }
    if(!Array.isArray(questions) || questions.length===0){
        return {error:'select at least one question'}
    }
    const questionIds=questions.map((item)=>item.questionId)
    if(!questionIds.every((id)=>mongoose.isValidObjectId(id)) || new Set(questionIds).size!==questionIds.length){
        return {error:'question list is not valid'}
    }
    if(!questions.every((item)=>Number(item.marks)>0)){
        return {error:'every question needs marks greater than 0'}
    }
    const questionCount=await Question.countDocuments({_id:{$in:questionIds},createdBy:teacherId})
    if(questionCount!==questionIds.length){
        return {error:'you can only use your own questions'}
    }
    return {data:{title,instructions,duration,startTime,endTime,classIds:uniqueClassIds,questions}}
}
const showExams=async(req,res)=>{
    try {
        let exams=[]
        if(req.user.role==='student'){
            const assignments=await ExamAssignment.find({classId:req.user.classId})
            const examIds=assignments.map((item)=>item.examId)
            exams=await Exam.find({_id:{$in:examIds},status:'published'}).sort({startTime:-1}).lean()
            for(const exam of exams){
                exam.phase=getPhase(exam)
                const attempt=await ExamAttempt.findOne({examId:exam._id,studentId:req.user._id})
                exam.attempt=attempt?{_id:attempt._id,status:attempt.status,score:attempt.score,totalMarks:attempt.totalMarks}:null
            }
        }else{
            const filter={}
            if(req.user.role==='teacher'){
                filter.createdBy=req.user._id
            }
            exams=await Exam.find(filter).populate('createdBy','name').sort({createdAt:-1}).lean()
            for(const exam of exams){
                exam.phase=getPhase(exam)
                exam.attemptCount=await ExamAttempt.countDocuments({examId:exam._id})
                const assignments=await ExamAssignment.find({examId:exam._id}).populate('classId','name')
                exam.classes=assignments.map((item)=>item.classId?item.classId.name:'')
            }
        }
        res.status(200).json({
            message:'exams found successfully...',
            success:true,
            exams
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const getExam=async(req,res)=>{
    try {
        const exam=await Exam.findById(req.params.id).lean()
        if(!exam){
            return res.status(404).json({
                message:'exam not found',
                success:false
            })
        }
        exam.phase=getPhase(exam)
        if(req.user.role==='student'){
            const assigned=await ExamAssignment.findOne({examId:exam._id,classId:req.user.classId})
            if(exam.status!=='published' || !assigned){
                return res.status(403).json({
                    message:'this exam is not available for you',
                    success:false
                })
            }
            const questionCount=await ExamQuestion.countDocuments({examId:exam._id})
            const attempt=await ExamAttempt.findOne({examId:exam._id,studentId:req.user._id})
            return res.status(200).json({
                message:'exam found successfully...',
                success:true,
                exam:{
                    _id:exam._id,
                    title:exam.title,
                    instructions:exam.instructions,
                    duration:exam.duration,
                    startTime:exam.startTime,
                    endTime:exam.endTime,
                    totalMarks:exam.totalMarks,
                    phase:exam.phase
                },
                questionCount,
                attempt:attempt?{_id:attempt._id,status:attempt.status}:null
            })
        }
        if(req.user.role==='teacher' && !exam.createdBy.equals(req.user._id)){
            return res.status(403).json({
                message:'this is not your exam',
                success:false
            })
        }
        const questions=await ExamQuestion.find({examId:exam._id}).sort('order')
        const assignments=await ExamAssignment.find({examId:exam._id})
        const attemptCount=await ExamAttempt.countDocuments({examId:exam._id})
        res.status(200).json({
            message:'exam found successfully...',
            success:true,
            exam,
            questions,
            classIds:assignments.map((item)=>item.classId),
            attemptCount
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const createExam=async(req,res)=>{
    try {
        const result=await checkExam(req.body,req.user._id)
        if(result.error){
            return res.status(400).json({
                message:result.error,
                success:false
            })
        }
        const {title,instructions,duration,startTime,endTime,classIds,questions}=result.data
        const exam=await Exam.create({
            title,
            instructions,
            duration,
            startTime,
            endTime,
            createdBy:req.user._id
        })
        exam.totalMarks=await saveExamQuestions(exam._id,questions)
        await exam.save()
        await ExamAssignment.insertMany(classIds.map((classId)=>({examId:exam._id,classId})))
        res.status(201).json({
            message:'exam created successfully...',
            success:true,
            exam
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const updateExam=async(req,res)=>{
    try {
        const exam=await Exam.findById(req.params.id)
        if(!exam || !exam.createdBy.equals(req.user._id)){
            return res.status(404).json({
                message:'exam not found',
                success:false
            })
        }
        const attemptCount=await ExamAttempt.countDocuments({examId:exam._id})
        if(attemptCount>0){
            return res.status(400).json({
                message:'students have already started this exam, it cannot be edited',
                success:false
            })
        }
        const result=await checkExam(req.body,req.user._id)
        if(result.error){
            return res.status(400).json({
                message:result.error,
                success:false
            })
        }
        const {title,instructions,duration,startTime,endTime,classIds,questions}=result.data
        await ExamQuestion.deleteMany({examId:exam._id})
        await ExamAssignment.deleteMany({examId:exam._id})
        exam.title=title
        exam.instructions=instructions
        exam.duration=duration
        exam.startTime=startTime
        exam.endTime=endTime
        exam.totalMarks=await saveExamQuestions(exam._id,questions)
        await exam.save()
        await ExamAssignment.insertMany(classIds.map((classId)=>({examId:exam._id,classId})))
        res.status(200).json({
            message:'exam updated successfully...',
            success:true,
            exam
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const togglePublish=async(req,res)=>{
    try {
        const exam=await Exam.findById(req.params.id)
        if(!exam || !exam.createdBy.equals(req.user._id)){
            return res.status(404).json({
                message:'exam not found',
                success:false
            })
        }
        if(exam.status==='draft'){
            const questionCount=await ExamQuestion.countDocuments({examId:exam._id})
            const classCount=await ExamAssignment.countDocuments({examId:exam._id})
            if(questionCount===0 || classCount===0){
                return res.status(400).json({
                    message:'add questions and classes before publishing',
                    success:false
                })
            }
            exam.status='published'
        }else{
            exam.status='draft'
        }
        await exam.save()
        res.status(200).json({
            message:'exam is now '+exam.status,
            success:true,
            exam
        })
    } catch (error) {
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const deleteExam=async(req,res)=>{
    try {
        const exam=await Exam.findById(req.params.id)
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
        const attempts=await ExamAttempt.find({examId:exam._id}).select('_id')
        if(attempts.length>0 && req.user.role!=='admin'){
            return res.status(400).json({
                message:'students have attempted this exam, only admin can delete it',
                success:false
            })
        }
        await Answer.deleteMany({attemptId:{$in:attempts.map((item)=>item._id)}})
        await ExamAttempt.deleteMany({examId:exam._id})
        await ExamQuestion.deleteMany({examId:exam._id})
        await ExamAssignment.deleteMany({examId:exam._id})
        await exam.deleteOne()
        res.status(200).json({
            message:'exam deleted successfully...',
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
export {showExams,getExam,createExam,updateExam,togglePublish,deleteExam}
