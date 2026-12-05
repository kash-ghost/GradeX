import {useEffect,useState} from "react"
import {Link,useParams} from "react-router-dom"
import api,{getError} from "../services/api"
import {useAuth} from "../context/AuthContext.jsx"
import {formatDate} from "../utils/format.js"
import {Loading,Empty,ErrorBox} from "../components/States.jsx"
const ExamAttempts=()=>{
    const {examId}=useParams()
    const {user}=useAuth()
    const [data,setData]=useState(null)
    const [error,setError]=useState('')
    useEffect(()=>{
        api.get('/attempts/exam/'+examId)
            .then((res)=>setData(res.data))
            .catch((err)=>setError(getError(err)))
    },[examId])
    if(error){
        return <ErrorBox text={error}/>
    }
    if(!data){
        return <Loading text="Loading attempts..."/>
    }
    const base='/'+user.role
    return (
        <div>
            <Link to={base+'/exams'} className="btn-link">Back to exams</Link>
            <h1 className="page-title mt-2">{data.exam.title}</h1>
            <p className="text-sm text-muted">Student attempts - {data.attempts.length} so far</p>
            <div className="mt-6 overflow-x-auto">
                {data.attempts.length===0 ? (
                    <Empty title="Nobody has started this exam" text="Attempts appear here the moment a student presses Start on the instructions page."/>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Started</th>
                                <th>Status</th>
                                <th>Score</th>
                                <th>Written answers</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.attempts.map((item)=>(
                                <tr key={item._id}>
                                    <td>
                                        <p className="font-semibold">{item.studentId?item.studentId.name:'removed user'}</p>
                                        <p className="text-xs text-muted">{item.studentId?item.studentId.email:''}</p>
                                    </td>
                                    <td>{formatDate(item.startedAt)}</td>
                                    <td>{item.status.replace('_',' ')}</td>
                                    <td className="font-mono">{item.status==='in_progress'?'-':item.score+' / '+item.totalMarks}</td>
                                    <td>{item.status==='in_progress'?'-':item.evaluationStatus==='pending'?'Needs marking':'Marked'}</td>
                                    <td>
                                        {item.status!=='in_progress' && (
                                            <Link to={base+'/attempts/'+item._id} className="btn-link">
                                                {user.role==='teacher' && item.evaluationStatus==='pending'?'Evaluate':'View'}
                                            </Link>
                                        )}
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
export default ExamAttempts
