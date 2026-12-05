import mongoose from "mongoose"
const questionSchema=new mongoose.Schema({
    text:{type:String,required:true,trim:true},
    type:{type:String,enum:['mcq','truefalse','short'],required:true},
    options:{type:[String],default:[]},
    correctAnswer:{type:String,required:true},
    subject:{type:String,required:true,trim:true},
    topic:{type:String,required:true,trim:true},
    difficulty:{type:String,enum:['easy','medium','hard'],default:'easy'},
    marks:{type:Number,required:true,min:1},
    createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}
},{timestamps:true})
export default mongoose.model('Question',questionSchema)
