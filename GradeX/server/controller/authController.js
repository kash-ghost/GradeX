import mongoose from "mongoose"
import User from "../model/userModel.js"
import Class from "../model/classModel.js"
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import addLog from "../utils/log.js"
const cleanUser=(user)=>{
    return {
        _id:user._id,
        name:user.name,
        email:user.email,
        role:user.role,
        classId:user.classId
    }
}
const signup=async(req,res)=>{
    try {
        const {name,email,password,role,classId}=req.body
        if(!name || !email || !password || !role){
            return res.status(400).json({
                message:'name, email, password and role are required',
                success:false
            })
        }
        if(role!=='student' && role!=='teacher'){
            return res.status(400).json({
                message:'role must be student or teacher',
                success:false
            })
        }
        if(!/^\S+@\S+\.\S+$/.test(email)){
            return res.status(400).json({
                message:'enter a valid email',
                success:false
            })
        }
        if(password.length<6){
            return res.status(400).json({
                message:'password must be at least 6 characters',
                success:false
            })
        }
        if(role==='student'){
            if(!mongoose.isValidObjectId(classId) || !await Class.findById(classId)){
                return res.status(400).json({
                    message:'please select your class',
                    success:false
                })
            }
        }
        const oldUser=await User.findOne({email:email.toLowerCase()})
        if(oldUser){
            return res.status(409).json({
                message:'this email is already registered',
                success:false
            })
        }
        const hashpassword=await bcrypt.hash(password,10)
        const user=await User.create({
            name,
            email,
            password:hashpassword,
            role,
            classId:role==='student'?classId:null
        })
        return res.status(201).json({
            message:'account created successfully...',
            success:true,
            user:cleanUser(user)
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const login=async(req,res)=>{
    try {
        const {email,password}=req.body
        if(!email || !password){
            return res.status(400).json({
                message:'email and password are required',
                success:false
            })
        }
        const user=await User.findOne({email:String(email).toLowerCase()}).populate('classId','name')
        if(!user){
            return res.status(401).json({
                message:'invalid email or password',
                success:false
            })
        }
        const match=await bcrypt.compare(password,user.password)
        if(!match){
            return res.status(401).json({
                message:'invalid email or password',
                success:false
            })
        }
        const token=jwt.sign(
            {
                userId:user._id,
                role:user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn:'1d'
            }
        )
        await addLog(user._id,'login',user.email)
        return res.status(200).json({
            message:'login successfully...',
            success:true,
            token,
            user:cleanUser(user)
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const getProfile=async(req,res)=>{
    try {
        const user=await User.findById(req.user._id).populate('classId','name')
        res.status(200).json({
            message:'profile found',
            success:true,
            user:cleanUser(user)
        })
    } catch (error) {
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
export {signup,login,getProfile}
