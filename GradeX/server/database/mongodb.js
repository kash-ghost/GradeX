import mongoose from "mongoose"
const connectDB=async()=>{
    try {
        await mongoose.connect(process.env.MONGO_URI)
        console.log('database connected successfully...')
    } catch (error) {
        console.log('database failed to connect...')
        console.log(error)
        process.exit(1)
    }
}
export default connectDB
