import mongoose from "mongoose"
const examAttemptSchema=new mongoose.Schema({
    examId:{type:mongoose.Schema.Types.ObjectId,ref:'Exam',required:true},
    studentId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
    startedAt:{type:Date,required:true},
    deadline:{type:Date,required:true},
    submittedAt:{type:Date},
    status:{type:String,enum:['in_progress','submitted','auto_submitted'],default:'in_progress'},
    score:{type:Number,default:0},
    totalMarks:{type:Number,default:0},
    evaluationStatus:{type:String,enum:['pending','evaluated'],default:'pending'}
},{timestamps:true})
examAttemptSchema.index({examId:1,studentId:1},{unique:true})
export default mongoose.model('ExamAttempt',examAttemptSchema)
