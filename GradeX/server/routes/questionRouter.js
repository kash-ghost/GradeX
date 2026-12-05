import express from 'express'
import {showQuestions,getQuestion,createQuestion,updateQuestion,deleteQuestion} from '../controller/questionController.js'
import {auth,allow} from '../middleware/auth.js'
import checkId from '../middleware/checkId.js'
const questionRouter=express.Router()
questionRouter.param('id',checkId)
questionRouter.use(auth,allow('teacher'))
questionRouter.get('/',showQuestions)
questionRouter.get('/:id',getQuestion)
questionRouter.post('/',createQuestion)
questionRouter.put('/:id',updateQuestion)
questionRouter.delete('/:id',deleteQuestion)
export default questionRouter
