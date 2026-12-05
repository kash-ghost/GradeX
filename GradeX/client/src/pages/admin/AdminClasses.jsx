import {useEffect,useState} from "react"
import api,{getError} from "../../services/api"
import {useToast} from "../../context/ToastContext.jsx"
import {Loading,Empty,ErrorBox} from "../../components/States.jsx"
const AdminClasses=()=>{
    const {notify}=useToast()
    const [classes,setClasses]=useState(null)
    const [name,setName]=useState('')
    const [error,setError]=useState('')
    const load=()=>{
        api.get('/classes')
            .then((res)=>setClasses(res.data.classes))
            .catch((err)=>setError(getError(err)))
    }
    useEffect(()=>{
        load()
    },[])
    const handleCreate=async(e)=>{
        e.preventDefault()
        if(!name.trim()){
            notify('Type a class name first.','error')
            return
        }
        try {
            await api.post('/classes',{name})
            notify('Class created.')
            setName('')
            load()
        } catch (err) {
            notify(getError(err),'error')
        }
    }
    const handleDelete=async(item)=>{
        if(!window.confirm('Delete class '+item.name+'?')){
            return
        }
        try {
            await api.delete('/classes/'+item._id)
            notify('Class deleted.')
            load()
        } catch (err) {
            notify(getError(err),'error')
        }
    }
    if(error){
        return <ErrorBox text={error}/>
    }
    if(!classes){
        return <Loading text="Loading classes..."/>
    }
    return (
        <div className="max-w-2xl">
            <h1 className="page-title">Classes</h1>
            <form onSubmit={handleCreate} className="flex gap-2 mt-6">
                <input className="input" placeholder="For example: BCA Sec C" value={name} onChange={(e)=>setName(e.target.value)}/>
                <button className="btn btn-primary whitespace-nowrap">Add class</button>
            </form>
            <div className="mt-6">
                {classes.length===0 ? (
                    <Empty title="No classes yet" text="Students pick a class when they register and exams are assigned to classes. Add the first one above."/>
                ) : (
                    <table className="data-table">
                        <thead><tr><th>Class</th><th>Students</th><th></th></tr></thead>
                        <tbody>
                            {classes.map((item)=>(
                                <tr key={item._id}>
                                    <td className="font-semibold">{item.name}</td>
                                    <td className="font-mono">{item.studentCount}</td>
                                    <td><button onClick={()=>handleDelete(item)} className="text-sm font-semibold text-muted hover:text-brand">Delete</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}
export default AdminClasses
