import mongoose from "mongoose"
const examQuestionSchema=new mongoose.Schema({
    examId:{type:mongoose.Schema.Types.ObjectId,ref:'Exam',required:true},
    questionId:{type:mongoose.Schema.Types.ObjectId,ref:'Question'},
    order:{type:Number,required:true},
    marks:{type:Number,required:true,min:1},
    text:{type:String,required:true},
    type:{type:String,enum:['mcq','truefalse','short'],required:true},
    options:{type:[String],default:[]},
    correctAnswer:{type:String,required:true},
    subject:{type:String,default:''},
    topic:{type:String,default:''}
})
examQuestionSchema.index({examId:1,order:1})
export default mongoose.model('ExamQuestion',examQuestionSchema)
