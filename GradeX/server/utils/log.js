import AuditLog from "../model/auditLogModel.js"
const addLog=async(userId,action,details)=>{
    try {
        await AuditLog.create({userId,action,details})
    } catch (error) {
        console.log(error)
    }
}
export default addLog
