import mongoose from "mongoose"
const answerSchema=new mongoose.Schema({
    attemptId:{type:mongoose.Schema.Types.ObjectId,ref:'ExamAttempt',required:true},
    examQuestionId:{type:mongoose.Schema.Types.ObjectId,ref:'ExamQuestion',required:true},
    response:{type:String,default:''},
    marksAwarded:{type:Number,default:0}
})
answerSchema.index({attemptId:1,examQuestionId:1},{unique:true})
export default mongoose.model('Answer',answerSchema)
