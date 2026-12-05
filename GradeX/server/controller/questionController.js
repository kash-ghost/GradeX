import Question from "../model/questionModel.js"
import {makeRegex} from "../utils/examHelper.js"
const cleanQuestion=(body)=>{
    const text=String(body.text || '').trim()
    const subject=String(body.subject || '').trim()
    const topic=String(body.topic || '').trim()
    const {type,difficulty}=body
    const marks=Number(body.marks)
    let options=[]
    let correctAnswer=String(body.correctAnswer || '').trim()
    if(!text || !subject || !topic){
        return {error:'question text, subject and topic are required'}
    }
    if(!['mcq','truefalse','short'].includes(type)){
        return {error:'invalid question type'}
    }
    if(!['easy','medium','hard'].includes(difficulty)){
        return {error:'invalid difficulty'}
    }
    if(!(marks>=1)){
        return {error:'marks must be at least 1'}
    }
    if(type==='mcq'){
        if(!Array.isArray(body.options)){
            return {error:'options are required for mcq'}
        }
        options=body.options.map((item)=>String(item).trim()).filter((item)=>item)
        if(options.length<2){
            return {error:'mcq needs at least 2 options'}
        }
        if(!options.includes(correctAnswer)){
            return {error:'correct answer must be one of the options'}
        }
    }
    if(type==='truefalse'){
        options=['true','false']
        if(correctAnswer!=='true' && correctAnswer!=='false'){
            return {error:'correct answer must be true or false'}
        }
    }
    if(type==='short' && !correctAnswer){
        return {error:'write a model answer for the short question'}
    }
    return {data:{text,type,options,correctAnswer,subject,topic,difficulty,marks}}
}
const showQuestions=async(req,res)=>{
    try {
        const filter={createdBy:req.user._id}
        if(req.query.type){
            filter.type=req.query.type
        }
        if(req.query.difficulty){
            filter.difficulty=req.query.difficulty
        }
        if(req.query.subject){
            filter.subject=makeRegex(req.query.subject)
        }
        if(req.query.q){
            const regex=makeRegex(req.query.q)
            filter.$or=[{text:regex},{topic:regex}]
        }
        const questions=await Question.find(filter).sort({createdAt:-1})
        res.status(200).json({
            message:'questions found successfully...',
            success:true,
            questions
        })
    } catch (error) {
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const getQuestion=async(req,res)=>{
    try {
        const question=await Question.findOne({_id:req.params.id,createdBy:req.user._id})
        if(!question){
            return res.status(404).json({
                message:'question not found',
                success:false
            })
        }
        res.status(200).json({
            message:'question found successfully...',
            success:true,
            question
        })
    } catch (error) {
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const createQuestion=async(req,res)=>{
    try {
        const result=cleanQuestion(req.body)
        if(result.error){
            return res.status(400).json({
                message:result.error,
                success:false
            })
        }
        const question=await Question.create({...result.data,createdBy:req.user._id})
        res.status(201).json({
            message:'question created successfully...',
            success:true,
            question
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const updateQuestion=async(req,res)=>{
    try {
        const result=cleanQuestion(req.body)
        if(result.error){
            return res.status(400).json({
                message:result.error,
                success:false
            })
        }
        const question=await Question.findOneAndUpdate(
            {_id:req.params.id,createdBy:req.user._id},
            result.data,
            {new:true}
        )
        if(!question){
            return res.status(404).json({
                message:'question not found',
                success:false
            })
        }
        res.status(200).json({
            message:'question updated successfully...',
            success:true,
            question
        })
    } catch (error) {
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const deleteQuestion=async(req,res)=>{
    try {
        const question=await Question.findOneAndDelete({_id:req.params.id,createdBy:req.user._id})
        if(!question){
            return res.status(404).json({
                message:'question not found',
                success:false
            })
        }
        res.status(200).json({
            message:'question deleted successfully...',
            success:true
        })
    } catch (error) {
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
export {showQuestions,getQuestion,createQuestion,updateQuestion,deleteQuestion}
