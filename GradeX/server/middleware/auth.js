import jwt from 'jsonwebtoken'
import User from "../model/userModel.js"
const auth=async(req,res,next)=>{
    try {
        const header=req.headers.authorization
        if(!header || !header.startsWith('Bearer ')){
            return res.status(401).json({
                message:'token not found, please login',
                success:false
            })
        }
        const token=header.split(' ')[1]
        const decoded=jwt.verify(token,process.env.JWT_SECRET)
        const user=await User.findById(decoded.userId).select('-password')
        if(!user){
            return res.status(401).json({
                message:'user not found, please login again',
                success:false
            })
        }
        req.user=user
        next()
    } catch (error) {
        return res.status(401).json({
            message:'invalid or expired token',
            success:false
        })
    }
}
const allow=(...roles)=>{
    return (req,res,next)=>{
        if(!roles.includes(req.user.role)){
            return res.status(403).json({
                message:'you are not allowed to do this',
                success:false
            })
        }
        next()
    }
}
export {auth,allow}
