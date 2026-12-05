import {useState} from "react"
import {Link,useNavigate} from "react-router-dom"
import {useAuth} from "../context/AuthContext.jsx"
import {getError} from "../services/api"
import {ErrorBox} from "../components/States.jsx"
const demoAccounts=[
    {role:'Admin',email:'admin@gradex.com',password:'admin123'},
    {role:'Teacher',email:'teacher@gradex.com',password:'teacher123'},
    {role:'Student',email:'student@gradex.com',password:'student123'}
]
const Login=()=>{
    const {login}=useAuth()
    const navigate=useNavigate()
    const [email,setEmail]=useState('')
    const [password,setPassword]=useState('')
    const [error,setError]=useState('')
    const [loading,setLoading]=useState(false)
    const handleSubmit=async(e)=>{
        e.preventDefault()
        setError('')
        if(!email || !password){
            setError('Enter your email and password.')
            return
        }
        setLoading(true)
        try {
            const user=await login(email,password)
            navigate('/'+user.role)
        } catch (err) {
            setError(getError(err))
            setLoading(false)
        }
    }
    return (
        <div className="min-h-screen grid md:grid-cols-2">
            <div className="flex items-center px-6 sm:px-12 py-12">
                <form onSubmit={handleSubmit} className="w-full max-w-sm">
                    <Link to="/" className="font-display text-2xl font-bold">Grade<span className="text-brand">X</span></Link>
                    <h1 className="page-title mt-8">Sign in to your exams</h1>
                    <div className="mt-6 space-y-4">
                        {error && <ErrorBox text={error}/>}
                        <div>
                            <label className="label">Email</label>
                            <input className="input" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} autoComplete="email"/>
                        </div>
                        <div>
                            <label className="label">Password</label>
                            <input className="input" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} autoComplete="current-password"/>
                        </div>
                        <button className="btn btn-primary w-full" disabled={loading}>
                            {loading ? 'Signing in...' : 'Sign in'}
                        </button>
                    </div>
                    <p className="text-sm text-muted mt-5">
                        New student or teacher? <Link to="/register" className="btn-link">Create an account</Link>
                    </p>
                </form>
            </div>
            <div className="bg-ink text-paper px-6 sm:px-12 py-12 flex items-center">
                <div className="max-w-sm">
                    <p className="text-xs uppercase tracking-widest text-paper/60">Demo accounts</p>
                    <p className="text-sm text-paper/80 mt-2">Created by the seed script. Click one to fill the form.</p>
                    <div className="mt-5 border-t border-paper/20">
                        {demoAccounts.map((item)=>(
                            <button
                                key={item.role}
                                type="button"
                                onClick={()=>{setEmail(item.email);setPassword(item.password)}}
                                className="w-full text-left border-b border-paper/20 py-3 hover:bg-paper/10"
                            >
                                <span className="block text-sm font-semibold">{item.role}</span>
                                <span className="block font-mono text-xs text-paper/70">{item.email} / {item.password}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
export default Login
