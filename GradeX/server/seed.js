import "dotenv/config"
import mongoose from "mongoose"
import bcrypt from 'bcrypt'
import connectDB from "./database/mongodb.js"
import User from "./model/userModel.js"
import Class from "./model/classModel.js"
import Question from "./model/questionModel.js"
import Exam from "./model/examModel.js"
import ExamQuestion from "./model/examQuestionModel.js"
import ExamAssignment from "./model/examAssignmentModel.js"
import ExamAttempt from "./model/examAttemptModel.js"
import Answer from "./model/answerModel.js"
import AuditLog from "./model/auditLogModel.js"
import {saveExamQuestions,finishAttempt} from "./utils/examHelper.js"
const day=24*60*60*1000
const seed=async()=>{
    await connectDB()
    await Answer.deleteMany()
    await ExamAttempt.deleteMany()
    await ExamAssignment.deleteMany()
    await ExamQuestion.deleteMany()
    await Exam.deleteMany()
    await Question.deleteMany()
    await User.deleteMany()
    await Class.deleteMany()
    await AuditLog.deleteMany()
    const classA=await Class.create({name:'BCA Sec A'})
    const classB=await Class.create({name:'BCA Sec B'})
    const makeUser=async(name,email,password,role,classId)=>{
        const hashpassword=await bcrypt.hash(password,10)
        return User.create({name,email,password:hashpassword,role,classId})
    }
    await makeUser('Platform Admin','admin@gradex.com','admin123','admin',null)
    const teacher=await makeUser('Neha Sharma','teacher@gradex.com','teacher123','teacher',null)
    const student=await makeUser('Ankit Verma','student@gradex.com','student123','student',classA._id)
    const student2=await makeUser('Payal Singh','student2@gradex.com','student123','student',classA._id)
    await makeUser('Rahul Gupta','student3@gradex.com','student123','student',classB._id)
    const list=[
        {text:'Which keyword declares a block scoped variable in JavaScript?',type:'mcq',options:['var','let','define','static'],correctAnswer:'let',subject:'JavaScript',topic:'Variables',difficulty:'easy',marks:2},
        {text:'What does typeof null return?',type:'mcq',options:['null','undefined','object','number'],correctAnswer:'object',subject:'JavaScript',topic:'Types',difficulty:'medium',marks:2},
        {text:'Which method adds an item to the end of an array?',type:'mcq',options:['push','pop','shift','concat'],correctAnswer:'push',subject:'JavaScript',topic:'Arrays',difficulty:'easy',marks:2},
        {text:'Arrow functions have their own this value.',type:'truefalse',options:['true','false'],correctAnswer:'false',subject:'JavaScript',topic:'Functions',difficulty:'medium',marks:1},
        {text:'JSON.parse converts a JSON string into a JavaScript object.',type:'truefalse',options:['true','false'],correctAnswer:'true',subject:'JavaScript',topic:'JSON',difficulty:'easy',marks:1},
        {text:'Explain the difference between == and === in JavaScript.',type:'short',options:[],correctAnswer:'== compares values after type conversion, === compares value and type without conversion.',subject:'JavaScript',topic:'Operators',difficulty:'medium',marks:4},
        {text:'Which MongoDB method inserts one document?',type:'mcq',options:['insertOne','addOne','push','createOne'],correctAnswer:'insertOne',subject:'MongoDB',topic:'CRUD',difficulty:'easy',marks:2},
        {text:'Which operator is used to filter documents with age greater than 18?',type:'mcq',options:['$gt','$lt','$eq','$ne'],correctAnswer:'$gt',subject:'MongoDB',topic:'Queries',difficulty:'easy',marks:2},
        {text:'A MongoDB collection must have a fixed schema.',type:'truefalse',options:['true','false'],correctAnswer:'false',subject:'MongoDB',topic:'Basics',difficulty:'easy',marks:1},
        {text:'What is the use of the aggregate method in MongoDB?',type:'short',options:[],correctAnswer:'It processes documents through stages such as $match, $group and $sort to produce computed results.',subject:'MongoDB',topic:'Aggregation',difficulty:'hard',marks:4}
    ]
    const questions=[]
    for(const item of list){
        questions.push(await Question.create({...item,createdBy:teacher._id}))
    }
    const makeExam=async(title,instructions,duration,startTime,endTime,status,classIds,picked)=>{
        const exam=await Exam.create({title,instructions,duration,startTime,endTime,status,createdBy:teacher._id})
        exam.totalMarks=await saveExamQuestions(exam._id,picked.map((index)=>({questionId:questions[index]._id,marks:questions[index].marks})))
        await exam.save()
        await ExamAssignment.insertMany(classIds.map((classId)=>({examId:exam._id,classId})))
        return exam
    }
    const now=Date.now()
    const pastExam=await makeExam(
        'JavaScript Basics Quiz',
        'Read every question carefully. Written answers are marked by the teacher.',
        20,
        new Date(now-10*day),
        new Date(now-5*day),
        'published',
        [classA._id],
        [0,1,2,3,4,5]
    )
    await makeExam(
        'MongoDB Unit Test',
        'This test covers CRUD, queries and aggregation. You get one attempt only.',
        30,
        new Date(now-1*day),
        new Date(now+30*day),
        'published',
        [classA._id,classB._id],
        [6,7,8,9,0,3]
    )
    await makeExam(
        'Full Stack Mid Term',
        'Opens in two days. Keep your identity card ready.',
        45,
        new Date(now+2*day),
        new Date(now+3*day),
        'published',
        [classA._id],
        [0,1,2,6,7,5]
    )
    await makeExam(
        'Draft: Web Development Review',
        'Not published yet.',
        15,
        new Date(now+7*day),
        new Date(now+8*day),
        'draft',
        [classA._id],
        [0,2,4]
    )
    const pastQuestions=await ExamQuestion.find({examId:pastExam._id}).sort('order')
    const makeAttempt=async(studentUser,responses)=>{
        const attempt=await ExamAttempt.create({
            examId:pastExam._id,
            studentId:studentUser._id,
            startedAt:new Date(now-9*day),
            deadline:new Date(now-9*day+20*60000),
            totalMarks:pastExam.totalMarks
        })
        for(let i=0;i<pastQuestions.length;i++){
            await Answer.create({attemptId:attempt._id,examQuestionId:pastQuestions[i]._id,response:responses[i]})
        }
        await finishAttempt(attempt._id,'submitted')
    }
    await makeAttempt(student,['let','object','push','false','true','== checks value, === checks value and type'])
    await makeAttempt(student2,['let','null','push','true','true','They are both equality operators'])
    console.log('seed data created successfully...')
    console.log('admin@gradex.com / admin123')
    console.log('teacher@gradex.com / teacher123')
    console.log('student@gradex.com / student123')
    await mongoose.disconnect()
}
seed()
