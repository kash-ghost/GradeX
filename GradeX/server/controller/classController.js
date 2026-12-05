import Class from "../model/classModel.js"
import User from "../model/userModel.js"
import ExamAssignment from "../model/examAssignmentModel.js"
const showClasses=async(req,res)=>{
    try {
        const classes=await Class.find().sort({name:1}).lean()
        for(const item of classes){
            item.studentCount=await User.countDocuments({role:'student',classId:item._id})
        }
        res.status(200).json({
            message:'classes found successfully...',
            success:true,
            classes
        })
    } catch (error) {
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const createClass=async(req,res)=>{
    try {
        const name=String(req.body.name || '').trim()
        if(!name){
            return res.status(400).json({
                message:'class name is required',
                success:false
            })
        }
        const oldClass=await Class.findOne({name})
        if(oldClass){
            return res.status(409).json({
                message:'this class already exists',
                success:false
            })
        }
        const newClass=await Class.create({name})
        res.status(201).json({
            message:'class created successfully...',
            success:true,
            class:newClass
        })
    } catch (error) {
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
const deleteClass=async(req,res)=>{
    try {
        const studentCount=await User.countDocuments({classId:req.params.id})
        const examCount=await ExamAssignment.countDocuments({classId:req.params.id})
        if(studentCount>0 || examCount>0){
            return res.status(400).json({
                message:'this class has students or exams and cannot be deleted',
                success:false
            })
        }
        await Class.findByIdAndDelete(req.params.id)
        res.status(200).json({
            message:'class deleted successfully...',
            success:true
        })
    } catch (error) {
        res.status(500).json({
            message:'internal server error',
            success:false
        })
    }
}
export {showClasses,createClass,deleteClass}
