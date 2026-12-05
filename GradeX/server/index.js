import "dotenv/config"
import express from "express"
import cors from "cors"
import connectDB from "./database/mongodb.js"
import authRouter from "./routes/authRouter.js"
import userRouter from "./routes/userRouter.js"
import classRouter from "./routes/classRouter.js"
import questionRouter from "./routes/questionRouter.js"
import examRouter from "./routes/examRouter.js"
import attemptRouter from "./routes/attemptRouter.js"
import statsRouter from "./routes/statsRouter.js"
import {autoSubmitExpired} from "./utils/examHelper.js"
if(!process.env.MONGO_URI || !process.env.JWT_SECRET){
    console.log('MONGO_URI and JWT_SECRET must be set in the environment')
    process.exit(1)
}
const app=express()
const origins=(process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((item)=>item.trim().replace(/\/$/,''))
app.use(cors({origin:origins}))
app.use(express.json())
app.get('/',(req,res)=>{
    res.status(200).json({
        message:'GradeX api is running',
        success:true
    })
})
app.use('/api/auth',authRouter)
app.use('/api/users',userRouter)
app.use('/api/classes',classRouter)
app.use('/api/questions',questionRouter)
app.use('/api/exams',examRouter)
app.use('/api/attempts',attemptRouter)
app.use('/api/stats',statsRouter)
app.use((req,res)=>{
    res.status(404).json({
        message:'route not found',
        success:false
    })
})
const port=process.env.PORT || 5000
connectDB().then(()=>{
    app.listen(port,()=>{
        console.log('server has started at port : ',port)
    })
    setInterval(autoSubmitExpired,30000)
})
