import express from 'express'
import {showExams,getExam,createExam,updateExam,togglePublish,deleteExam} from '../controller/examController.js'
import {auth,allow} from '../middleware/auth.js'
import checkId from '../middleware/checkId.js'
const examRouter=express.Router()
examRouter.param('id',checkId)
examRouter.get('/',auth,showExams)
examRouter.get('/:id',auth,getExam)
examRouter.post('/',auth,allow('teacher'),createExam)
examRouter.put('/:id',auth,allow('teacher'),updateExam)
examRouter.patch('/:id/publish',auth,allow('teacher'),togglePublish)
examRouter.delete('/:id',auth,allow('teacher','admin'),deleteExam)
export default examRouter
