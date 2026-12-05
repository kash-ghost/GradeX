import {useEffect,useState} from "react"
import {Link} from "react-router-dom"
import api,{getError} from "../../services/api"
import {useToast} from "../../context/ToastContext.jsx"
import {formatDate} from "../../utils/format.js"
import {Loading,Empty,ErrorBox} from "../../components/States.jsx"
const TeacherExams=()=>{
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
    const togglePublish=async(exam)=>{
        try {
            const res=await api.patch('/exams/'+exam._id+'/publish')
            notify(res.data.message)
            load()
        } catch (err) {
            notify(getError(err),'error')
        }
    }
    const handleDelete=async(exam)=>{
        if(!window.confirm('Delete "'+exam.title+'"? This cannot be undone.')){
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
        return <Loading text="Loading your exams..."/>
    }
    return (
        <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
                <h1 className="page-title">Exams</h1>
                <Link to="/teacher/exams/new" className="btn btn-primary">New exam</Link>
            </div>
            <div className="mt-6 overflow-x-auto">
                {exams.length===0 ? (
                    <Empty title="You have not created an exam" text="An exam needs questions from your bank, a time window and at least one class.">
                        <Link to="/teacher/exams/new" className="btn btn-primary">Build your first exam</Link>
                    </Empty>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr><th>Exam</th><th>Window</th><th>Classes</th><th>Marks</th><th>Status</th><th>Attempts</th><th></th></tr>
                        </thead>
                        <tbody>
                            {exams.map((exam)=>(
                                <tr key={exam._id}>
                                    <td className="font-semibold">{exam.title}<br/><span className="text-xs text-muted font-normal">{exam.duration} min</span></td>
                                    <td className="text-xs">{formatDate(exam.startTime)}<br/>{formatDate(exam.endTime)}</td>
                                    <td>{exam.classes.join(', ')}</td>
                                    <td className="font-mono">{exam.totalMarks}</td>
                                    <td><span className={'tag '+(exam.status==='published'?'tag-ok':'')}>{exam.status}</span></td>
                                    <td className="font-mono">{exam.attemptCount}</td>
                                    <td className="whitespace-nowrap space-x-3">
                                        <button onClick={()=>togglePublish(exam)} className="btn-link">{exam.status==='published'?'Unpublish':'Publish'}</button>
                                        {exam.attemptCount===0 && <Link to={'/teacher/exams/'+exam._id+'/edit'} className="btn-link">Edit</Link>}
                                        <Link to={'/teacher/exams/'+exam._id+'/attempts'} className="btn-link">Attempts</Link>
                                        {exam.attemptCount===0 && <button onClick={()=>handleDelete(exam)} className="text-sm font-semibold text-muted hover:text-brand">Delete</button>}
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
export default TeacherExams
