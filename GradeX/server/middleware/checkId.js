import mongoose from "mongoose"
const checkId=(req,res,next,value)=>{
    if(!mongoose.isValidObjectId(value)){
        return res.status(400).json({
            message:'invalid id',
            success:false
        })
    }
    next()
}
export default checkId
