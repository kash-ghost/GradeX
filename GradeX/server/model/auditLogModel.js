import mongoose from "mongoose"
const auditLogSchema=new mongoose.Schema({
    userId:{type:mongoose.Schema.Types.ObjectId,ref:'User'},
    action:{type:String,required:true},
    details:{type:String,default:''}
},{timestamps:true})
export default mongoose.model('AuditLog',auditLogSchema)
