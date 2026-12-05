import {useEffect,useState} from "react"
import api,{getError} from "../../services/api"
import {useToast} from "../../context/ToastContext.jsx"
import {Loading,Empty,ErrorBox} from "../../components/States.jsx"
const emptyForm={name:'',email:'',password:'',role:'student',classId:''}
const AdminUsers=()=>{
    const {notify}=useToast()
    const [data,setData]=useState(null)
    const [classes,setClasses]=useState([])
    const [role,setRole]=useState('')
    const [q,setQ]=useState('')
    const [page,setPage]=useState(1)
    const [form,setForm]=useState(emptyForm)
    const [formError,setFormError]=useState('')
    const [error,setError]=useState('')
    const load=async()=>{
        try {
            const res=await api.get('/users',{params:{role,q,page}})
            setData(res.data)
            setError('')
        } catch (err) {
            setError(getError(err))
        }
    }
    useEffect(()=>{
        const timer=setTimeout(load,300)
        return ()=>clearTimeout(timer)
    },[role,q,page])
    useEffect(()=>{
        api.get('/classes').then((res)=>setClasses(res.data.classes))
    },[])
    const change=(e)=>{
        setForm({...form,[e.target.name]:e.target.value})
    }
    const handleCreate=async(e)=>{
        e.preventDefault()
        setFormError('')
        if(!form.name || !form.email || form.password.length<6){
            setFormError('Name, email and a password of at least 6 characters are required.')
            return
        }
        if(form.role==='student' && !form.classId){
            setFormError('Select a class for the student.')
            return
        }
        try {
            await api.post('/users',form)
            notify('User created.')
            setForm(emptyForm)
            load()
        } catch (err) {
            setFormError(getError(err))
        }
    }
    const handleDelete=async(user)=>{
        if(!window.confirm('Delete '+user.name+'? This cannot be undone.')){
            return
        }
        try {
            await api.delete('/users/'+user._id)
            notify('User deleted.')
            load()
        } catch (err) {
            notify(getError(err),'error')
        }
    }
    return (
        <div>
            <h1 className="page-title">Users</h1>
            <div className="grid lg:grid-cols-12 gap-10 mt-6">
                <section className="lg:col-span-8 min-w-0">
                    <div className="flex flex-wrap gap-3">
                        <input className="input max-w-xs" placeholder="Search name or email" value={q} onChange={(e)=>{setQ(e.target.value);setPage(1)}}/>
                        <select className="input max-w-[10rem]" value={role} onChange={(e)=>{setRole(e.target.value);setPage(1)}}>
                            <option value="">All roles</option>
                            <option value="admin">Admins</option>
                            <option value="teacher">Teachers</option>
                            <option value="student">Students</option>
                        </select>
                    </div>
                    <div className="mt-4 overflow-x-auto">
                        {error && <ErrorBox text={error}/>}
                        {!error && !data && <Loading text="Loading users..."/>}
                        {data && data.users.length===0 && <Empty title="No user matches" text="Change the search word or the role filter."/>}
                        {data && data.users.length>0 && (
                            <table className="data-table">
                                <thead><tr><th>Name</th><th>Role</th><th>Class</th><th></th></tr></thead>
                                <tbody>
                                    {data.users.map((user)=>(
                                        <tr key={user._id}>
                                            <td><span className="font-semibold">{user.name}</span><br/><span className="text-xs text-muted">{user.email}</span></td>
                                            <td className="capitalize">{user.role}</td>
                                            <td>{user.classId?user.classId.name:'-'}</td>
                                            <td><button onClick={()=>handleDelete(user)} className="text-sm font-semibold text-muted hover:text-brand">Delete</button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                    {data && (
                        <div className="flex items-center gap-3 mt-4 text-sm">
                            <button className="btn btn-small" disabled={page<=1} onClick={()=>setPage(page-1)}>Previous</button>
                            <span className="font-mono">Page {page} of {data.pages} - {data.total} users</span>
                            <button className="btn btn-small" disabled={page>=data.pages} onClick={()=>setPage(page+1)}>Next</button>
                        </div>
                    )}
                </section>
                <section className="lg:col-span-4">
                    <form onSubmit={handleCreate} className="panel p-4 space-y-3">
                        <h2 className="section-title">Add a user</h2>
                        {formError && <ErrorBox text={formError}/>}
                        <div><label className="label">Name</label><input className="input" name="name" value={form.name} onChange={change}/></div>
                        <div><label className="label">Email</label><input className="input" type="email" name="email" value={form.email} onChange={change}/></div>
                        <div><label className="label">Password</label><input className="input" type="password" name="password" value={form.password} onChange={change}/></div>
                        <div>
                            <label className="label">Role</label>
                            <select className="input" name="role" value={form.role} onChange={change}>
                                <option value="student">Student</option>
                                <option value="teacher">Teacher</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                        {form.role==='student' && (
                            <div>
                                <label className="label">Class</label>
                                <select className="input" name="classId" value={form.classId} onChange={change}>
                                    <option value="">Select class</option>
                                    {classes.map((item)=><option key={item._id} value={item._id}>{item.name}</option>)}
                                </select>
                            </div>
                        )}
                        <button className="btn btn-primary w-full">Create user</button>
                    </form>
                </section>
            </div>
        </div>
    )
}
export default AdminUsers
