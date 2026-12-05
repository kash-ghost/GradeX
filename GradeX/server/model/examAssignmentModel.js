import mongoose from "mongoose"
const examAssignmentSchema=new mongoose.Schema({
    examId:{type:mongoose.Schema.Types.ObjectId,ref:'Exam',required:true},
    classId:{type:mongoose.Schema.Types.ObjectId,ref:'Class',required:true}
})
examAssignmentSchema.index({examId:1,classId:1},{unique:true})
export default mongoose.model('ExamAssignment',examAssignmentSchema)
