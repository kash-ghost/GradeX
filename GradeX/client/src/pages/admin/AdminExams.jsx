import {useEffect,useState} from "react"
import {Link} from "react-router-dom"
import api,{getError} from "../../services/api"
import {useToast} from "../../context/ToastContext.jsx"
import {formatDate} from "../../utils/format.js"
import {Loading,Empty,ErrorBox} from "../../components/States.jsx"
const AdminExams=()=>{
    const {notify}=useToast()
    const [exams,setExams]=useState(null)
    const [error,setError]=useState('')
    const load=()=>{
        api.get('/exams')
            .then((res)=>setExams(res.data.exams))
            .catch((err)=>setError(getError(err)))
    }
    useEffect(()=>{
        load()
    },[])
    const handleDelete=async(exam)=>{
        const message='Delete "'+exam.title+'" together with its '+exam.attemptCount+' attempts and answers? This cannot be undone.'
        if(!window.confirm(message)){
            return
        }
        try {
            await api.delete('/exams/'+exam._id)
            notify('Exam deleted.')
            load()
        } catch (err) {
            notify(getError(err),'error')
        }
    }
    if(error){
        return <ErrorBox text={error}/>
    }
    if(!exams){
        return <Loading text="Loading exams..."/>
    }
    return (
        <div>
            <h1 className="page-title">All exams</h1>
            <div className="mt-6 overflow-x-auto">
                {exams.length===0 ? (
                    <Empty title="No exam has been created" text="Exams created by teachers appear here with their attempts."/>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr><th>Exam</th><th>Teacher</th><th>Window</th><th>Classes</th><th>Status</th><th>Attempts</th><th></th></tr>
                        </thead>
                        <tbody>
                            {exams.map((exam)=>(
                                <tr key={exam._id}>
                                    <td className="font-semibold">{exam.title}</td>
                                    <td>{exam.createdBy?exam.createdBy.name:'-'}</td>
                                    <td className="text-xs">{formatDate(exam.startTime)}<br/>{formatDate(exam.endTime)}</td>
                                    <td>{exam.classes.join(', ')}</td>
                                    <td><span className={'tag '+(exam.status==='published'?'tag-ok':'')}>{exam.status}</span></td>
                                    <td className="font-mono">{exam.attemptCount}</td>
                                    <td className="whitespace-nowrap space-x-3">
                                        <Link to={'/admin/exams/'+exam._id+'/attempts'} className="btn-link">Attempts</Link>
                                        <button onClick={()=>handleDelete(exam)} className="text-sm font-semibold text-muted hover:text-brand">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}
export default AdminExams
