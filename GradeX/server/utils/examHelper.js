import Question from "../model/questionModel.js"
import ExamQuestion from "../model/examQuestionModel.js"
import ExamAttempt from "../model/examAttemptModel.js"
import Answer from "../model/answerModel.js"
import addLog from "./log.js"
const makeRegex=(text)=>{
    return new RegExp(String(text).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i')
}
const saveExamQuestions=async(examId,list)=>{
    let totalMarks=0
    let order=1
    for(const item of list){
        const question=await Question.findById(item.questionId)
        const marks=Number(item.marks) || question.marks
        await ExamQuestion.create({
            examId,
            questionId:question._id,
            order,
            marks,
            text:question.text,
            type:question.type,
            options:question.options,
            correctAnswer:question.correctAnswer,
            subject:question.subject,
            topic:question.topic
        })
        totalMarks+=marks
        order++
    }
    return totalMarks
}
const finishAttempt=async(attemptId,status)=>{
    const attempt=await ExamAttempt.findOneAndUpdate(
        {_id:attemptId,status:'in_progress'},
        {status,submittedAt:new Date()},
        {new:true}
    )
    if(!attempt){
        return null
    }
    const examQuestions=await ExamQuestion.find({examId:attempt.examId})
    const answers=await Answer.find({attemptId:attempt._id})
    let score=0
    let totalMarks=0
    let pending=false
    for(const examQuestion of examQuestions){
        totalMarks+=examQuestion.marks
        const answer=answers.find((item)=>item.examQuestionId.equals(examQuestion._id))
        if(!answer){
            continue
        }
        if(examQuestion.type==='short'){
            if(answer.response.trim()){
                pending=true
            }
            continue
        }
        if(answer.response===examQuestion.correctAnswer){
            answer.marksAwarded=examQuestion.marks
        }else{
            answer.marksAwarded=0
        }
        await answer.save()
        score+=answer.marksAwarded
    }
    attempt.score=score
    attempt.totalMarks=totalMarks
    attempt.evaluationStatus=pending?'pending':'evaluated'
    await attempt.save()
    const action=status==='auto_submitted'?'exam_auto_submitted':'exam_submitted'
    await addLog(attempt.studentId,action,'attempt '+attempt._id)
    return attempt
}
const autoSubmitExpired=async()=>{
    try {
        const attempts=await ExamAttempt.find({status:'in_progress',deadline:{$lt:new Date()}})
        for(const attempt of attempts){
            await finishAttempt(attempt._id,'auto_submitted')
        }
    } catch (error) {
        console.log(error)
    }
}
export {makeRegex,saveExamQuestions,finishAttempt,autoSubmitExpired}
