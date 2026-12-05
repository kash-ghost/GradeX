import mongoose from "mongoose"
import User from "../model/userModel.js"
import Class from "../model/classModel.js"
import Exam from "../model/examModel.js"
import ExamAttempt from "../model/examAttemptModel.js"
import bcrypt from 'bcrypt'
import {makeRegex} from "../utils/examHelper.js"
const showUsers=async(req,res)=>{
    try {
        const page=Math.max(Number(req.query.page) || 1,1)
        const limit=10
        const filter={}
        if(req.query.role){
            filter.role=req.query.role
        }
        if(req.query.q){
            const regex=makeRegex(req.query.q)
            filter.$or=[{name:regex},{email:regex}]
        }
        const total=await User.countDocuments(filter)
        const users=await User.find(filter)
            .select('-password')
            .populate('classId','name')
            .sort({createdAt:-1})
            .skip((page-1)*limit)
            .limit(limit)
        res.status(200).json({
            message:'users found successfully...',
            success:true,
            users,
            total,
            pages:Math.max(Math.ceil(total/limit),1)
        })
    } catch (error) {
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const createUser=async(req,res)=>{
    try {
        const {name,email,password,role,classId}=req.body
        if(!name || !email || !password || !role){
            return res.status(400).json({
                message:'name, email, password and role are required',
                success:false
            })
        }
        if(!['admin','teacher','student'].includes(role)){
            return res.status(400).json({
                message:'invalid role',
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
                    message:'select a class for the student',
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
        res.status(201).json({
            message:'user created successfully...',
            success:true,
            user:{_id:user._id,name:user.name,email:user.email,role:user.role}
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const updateUser=async(req,res)=>{
    try {
        const {name,classId}=req.body
        const user=await User.findById(req.params.id)
        if(!user){
            return res.status(404).json({
                message:'user not found',
                success:false
            })
        }
        if(name){
            user.name=name
        }
        if(user.role==='student' && classId){
            if(!mongoose.isValidObjectId(classId) || !await Class.findById(classId)){
                return res.status(400).json({
                    message:'class not found',
                    success:false
                })
            }
            user.classId=classId
        }
        await user.save()
        res.status(200).json({
            message:'user updated successfully...',
            success:true
        })
    } catch (error) {
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const deleteUser=async(req,res)=>{
    try {
        const user=await User.findById(req.params.id)
        if(!user){
            return res.status(404).json({
                message:'user not found',
                success:false
            })
        }
        if(user._id.equals(req.user._id)){
            return res.status(400).json({
                message:'you cannot delete your own account',
                success:false
            })
        }
        const examCount=await Exam.countDocuments({createdBy:user._id})
        const attemptCount=await ExamAttempt.countDocuments({studentId:user._id})
        if(examCount>0 || attemptCount>0){
            return res.status(400).json({
                message:'this user has exam records and cannot be deleted',
                success:false
            })
        }
        await user.deleteOne()
        res.status(200).json({
            message:'user deleted successfully...',
            success:true
        })
    } catch (error) {
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
export {showUsers,createUser,updateUser,deleteUser}
