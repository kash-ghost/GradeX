import {useEffect,useState} from "react"
import {Link,useParams} from "react-router-dom"
import api,{getError} from "../../services/api"
import {formatDate} from "../../utils/format.js"
import {Loading,ErrorBox} from "../../components/States.jsx"
const Submitted=()=>{
    const {attemptId}=useParams()
    const [data,setData]=useState(null)
    const [error,setError]=useState('')
    useEffect(()=>{
        api.get('/attempts/'+attemptId+'/result')
            .then((res)=>setData(res.data))
            .catch((err)=>setError(getError(err)))
    },[attemptId])
    if(error){
        return <ErrorBox text={error}/>
    }
    if(!data){
        return <Loading text="Confirming your submission..."/>
    }
    const {attempt,exam}=data
    return (
        <div className="max-w-xl">
            <p className="text-xs uppercase tracking-widest text-ok font-semibold">Submission received</p>
            <h1 className="page-title mt-1">{exam.title}</h1>
            <p className="text-muted mt-2">
                Your answers were locked at {formatDate(attempt.submittedAt)}
                {attempt.status==='auto_submitted' ? ' because the time ran out.' : '.'}
            </p>
            <div className="border-y border-ink py-4 mt-6">
                <p className="label">Score so far</p>
                <p className="font-mono text-4xl font-bold">{attempt.score}<span className="text-xl text-muted"> / {attempt.totalMarks}</span></p>
                {attempt.evaluationStatus==='pending' && (
                    <p className="text-sm text-brand mt-2">Multiple choice and true / false are marked. Your written answers will be marked by the teacher and the score will update.</p>
                )}
            </div>
            <div className="flex gap-3 mt-6">
                <Link to={'/student/results/'+attemptId} className="btn btn-primary">See answer sheet</Link>
                <Link to="/student" className="btn">Back to home</Link>
            </div>
        </div>
    )
}
export default Submitted
