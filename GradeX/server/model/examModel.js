import mongoose from "mongoose"
const examSchema=new mongoose.Schema({
    title:{type:String,required:true,trim:true},
    instructions:{type:String,default:''},
    duration:{type:Number,required:true,min:1},
    startTime:{type:Date,required:true},
    endTime:{type:Date,required:true},
    totalMarks:{type:Number,default:0},
    status:{type:String,enum:['draft','published'],default:'draft'},
    createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}
},{timestamps:true})
export default mongoose.model('Exam',examSchema)
