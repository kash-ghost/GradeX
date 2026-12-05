import {createContext,useContext,useEffect,useState} from "react"
import api from "../services/api"
const AuthContext=createContext()
const AuthProvider=({children})=>{
    const [user,setUser]=useState(null)
    const [loading,setLoading]=useState(true)
    useEffect(()=>{
        const token=localStorage.getItem('gradexToken')
        if(!token){
            setLoading(false)
            return
        }
        api.get('/auth/profile')
            .then((res)=>setUser(res.data.user))
            .catch(()=>localStorage.removeItem('gradexToken'))
            .finally(()=>setLoading(false))
    },[])
    const login=async(email,password)=>{
        const res=await api.post('/auth/login',{email,password})
        localStorage.setItem('gradexToken',res.data.token)
        setUser(res.data.user)
        return res.data.user
    }
    const logout=()=>{
        localStorage.removeItem('gradexToken')
        setUser(null)
    }
    return (
        <AuthContext.Provider value={{user,loading,login,logout}}>
            {children}
        </AuthContext.Provider>
    )
}
const useAuth=()=>useContext(AuthContext)
export {AuthProvider,useAuth}
