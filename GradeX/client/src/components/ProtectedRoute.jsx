import {Navigate,Outlet} from "react-router-dom"
import {useAuth} from "../context/AuthContext.jsx"
import {Loading} from "./States.jsx"
const ProtectedRoute=({roles})=>{
    const {user,loading}=useAuth()
    if(loading){
        return <Loading text="Checking your session..."/>
    }
    if(!user){
        return <Navigate to="/login" replace/>
    }
    if(!roles.includes(user.role)){
        return <Navigate to={'/'+user.role} replace/>
    }
    return <Outlet/>
}
export default ProtectedRoute
