import express from 'express'
import {teacherStats,adminStats,showLogs} from '../controller/statsController.js'
import {auth,allow} from '../middleware/auth.js'
const statsRouter=express.Router()
statsRouter.get('/teacher',auth,allow('teacher'),teacherStats)
statsRouter.get('/admin',auth,allow('admin'),adminStats)
statsRouter.get('/logs',auth,allow('admin'),showLogs)
export default statsRouter
