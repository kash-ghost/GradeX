import {useEffect,useState} from "react"
import {Link,useNavigate} from "react-router-dom"
import api,{getError} from "../services/api"
import {useToast} from "../context/ToastContext.jsx"
import {ErrorBox} from "../components/States.jsx"
const Register=()=>{
    const navigate=useNavigate()
    const {notify}=useToast()
    const [classes,setClasses]=useState([])
    const [form,setForm]=useState({name:'',email:'',password:'',role:'student',classId:''})
    const [error,setError]=useState('')
    const [loading,setLoading]=useState(false)
    useEffect(()=>{
        api.get('/classes')
            .then((res)=>setClasses(res.data.classes))
            .catch(()=>setError('Could not load the class list. Refresh the page.'))
    },[])
    const change=(e)=>{
        setForm({...form,[e.target.name]:e.target.value})
    }
    const handleSubmit=async(e)=>{
        e.preventDefault()
        setError('')
        if(!form.name || !form.email || !form.password){
            setError('Fill in your name, email and password.')
            return
        }
        if(form.password.length<6){
            setError('Password must be at least 6 characters.')
            return
        }
        if(form.role==='student' && !form.classId){
            setError('Select your class.')
            return
        }
        setLoading(true)
        try {
            await api.post('/auth/signup',form)
            notify('Account created. Sign in to continue.')
            navigate('/login')
        } catch (err) {
            setError(getError(err))
            setLoading(false)
        }
    }
    return (
        <div className="min-h-screen grid md:grid-cols-2">
            <div className="bg-ink text-paper px-6 sm:px-12 py-12 flex items-center order-2 md:order-1">
                <div className="max-w-sm">
                    <h2 className="font-display text-3xl font-semibold">Before you register</h2>
                    <ul className="mt-5 space-y-3 text-sm text-paper/80">
                        <li>Students belong to one class. Only exams assigned to that class show up for you.</li>
                        <li>Teachers can build questions and exams as soon as they sign in.</li>
                        <li>Administrator accounts are created by an existing administrator.</li>
                    </ul>
                </div>
            </div>
            <div className="flex items-center px-6 sm:px-12 py-12 order-1 md:order-2">
                <form onSubmit={handleSubmit} className="w-full max-w-sm">
                    <Link to="/" className="font-display text-2xl font-bold">Grade<span className="text-brand">X</span></Link>
                    <h1 className="page-title mt-8">Create your account</h1>
                    <div className="mt-6 space-y-4">
                        {error && <ErrorBox text={error}/>}
                        <div>
                            <label className="label">Full name</label>
                            <input className="input" name="name" value={form.name} onChange={change}/>
                        </div>
                        <div>
                            <label className="label">Email</label>
                            <input className="input" type="email" name="email" value={form.email} onChange={change}/>
                        </div>
                        <div>
                            <label className="label">Password</label>
                            <input className="input" type="password" name="password" value={form.password} onChange={change}/>
                        </div>
                        <div>
                            <label className="label">I am a</label>
                            <select className="input" name="role" value={form.role} onChange={change}>
                                <option value="student">Student</option>
                                <option value="teacher">Teacher</option>
                            </select>
                        </div>
                        {form.role==='student' && (
                            <div>
                                <label className="label">Class</label>
                                <select className="input" name="classId" value={form.classId} onChange={change}>
                                    <option value="">Select your class</option>
                                    {classes.map((item)=>(
                                        <option key={item._id} value={item._id}>{item.name}</option>
                                    ))}
                                </select>
                                {classes.length===0 && <p className="text-xs text-muted mt-1">No classes exist yet. Ask an administrator to create one.</p>}
                            </div>
                        )}
                        <button className="btn btn-primary w-full" disabled={loading}>
                            {loading ? 'Creating account...' : 'Create account'}
                        </button>
                    </div>
                    <p className="text-sm text-muted mt-5">
                        Already registered? <Link to="/login" className="btn-link">Sign in</Link>
                    </p>
                </form>
            </div>
        </div>
    )
}
export default Register
