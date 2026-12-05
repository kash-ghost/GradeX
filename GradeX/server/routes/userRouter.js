import express from 'express'
import {showUsers,createUser,updateUser,deleteUser} from '../controller/userController.js'
import {auth,allow} from '../middleware/auth.js'
import checkId from '../middleware/checkId.js'
const userRouter=express.Router()
userRouter.param('id',checkId)
userRouter.get('/',auth,allow('admin'),showUsers)
userRouter.post('/',auth,allow('admin'),createUser)
userRouter.put('/:id',auth,allow('admin'),updateUser)
userRouter.delete('/:id',auth,allow('admin'),deleteUser)
export default userRouter
