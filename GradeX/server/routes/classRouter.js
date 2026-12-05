import express from 'express'
import {showClasses,createClass,deleteClass} from '../controller/classController.js'
import {auth,allow} from '../middleware/auth.js'
import checkId from '../middleware/checkId.js'
const classRouter=express.Router()
classRouter.param('id',checkId)
classRouter.get('/',showClasses)
classRouter.post('/',auth,allow('admin'),createClass)
classRouter.delete('/:id',auth,allow('admin'),deleteClass)
export default classRouter
