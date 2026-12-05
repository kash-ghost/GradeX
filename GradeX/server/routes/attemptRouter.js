import express from 'express'
import {startAttempt,getAttempt,saveAnswer,submitAttempt,myAttempts,examAttempts,getResult,evaluateAttempt} from '../controller/attemptController.js'
import {auth,allow} from '../middleware/auth.js'
import checkId from '../middleware/checkId.js'
const attemptRouter=express.Router()
attemptRouter.param('id',checkId)
attemptRouter.param('examId',checkId)
attemptRouter.get('/mine',auth,allow('student'),myAttempts)
attemptRouter.post('/start/:examId',auth,allow('student'),startAttempt)
attemptRouter.get('/exam/:examId',auth,allow('teacher','admin'),examAttempts)
attemptRouter.get('/:id/result',auth,getResult)
attemptRouter.get('/:id',auth,allow('student'),getAttempt)
attemptRouter.put('/:id/answer',auth,allow('student'),saveAnswer)
attemptRouter.post('/:id/submit',auth,allow('student'),submitAttempt)
attemptRouter.put('/:id/evaluate',auth,allow('teacher'),evaluateAttempt)
export default attemptRouter
