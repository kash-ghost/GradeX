import {useEffect,useState} from "react"
import {Link,useNavigate,useParams} from "react-router-dom"
import api,{getError} from "../../services/api"
import {useToast} from "../../context/ToastContext.jsx"
import {formatDate} from "../../utils/format.js"
import {Loading,ErrorBox} from "../../components/States.jsx"
const ExamInstructions=()=>{
    const {examId}=useParams()
    const navigate=useNavigate()
    const {notify}=useToast()
    const [data,setData]=useState(null)
    const [error,setError]=useState('')
    const [starting,setStarting]=useState(false)
    useEffect(()=>{
        api.get('/exams/'+examId)
            .then((res)=>setData(res.data))
            .catch((err)=>setError(getError(err)))
    },[examId])
    const startExam=async()=>{
        setStarting(true)
        try {
            const res=await api.post('/attempts/start/'+examId)
            if(res.data.status==='in_progress'){
                navigate('/student/attempt/'+res.data.attemptId)
            }else{
                navigate('/student/results/'+res.data.attemptId)
            }
        } catch (err) {
            notify(getError(err),'error')
            setStarting(false)
        }
    }
    if(error){
        return <ErrorBox text={error}/>
    }
    if(!data){
        return <Loading text="Loading instructions..."/>
    }
    const {exam,questionCount,attempt}=data
    const finished=attempt && attempt.status!=='in_progress'
    const canStart=exam.phase==='active' && !finished
    let buttonText='Start exam'
    if(attempt && attempt.status==='in_progress'){
        buttonText='Resume exam'
    }
    return (
        <div className="max-w-2xl">
            <Link to="/student/exams" className="btn-link">Back to my exams</Link>
            <h1 className="page-title mt-2">{exam.title}</h1>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 border-y border-ink py-4">
                <div><dt className="label">Time allowed</dt><dd className="font-mono text-lg">{exam.duration} min</dd></div>
                <div><dt className="label">Questions</dt><dd className="font-mono text-lg">{questionCount}</dd></div>
                <div><dt className="label">Total marks</dt><dd className="font-mono text-lg">{exam.totalMarks}</dd></div>
                <div><dt className="label">Attempts</dt><dd className="font-mono text-lg">1</dd></div>
            </dl>
            <p className="text-sm text-muted mt-3">Open from {formatDate(exam.startTime)} until {formatDate(exam.endTime)}.</p>
            <section className="mt-8">
                <h2 className="section-title">Instructions from your teacher</h2>
                <p className="mt-2 whitespace-pre-wrap">{exam.instructions || 'No extra instructions were written for this exam.'}</p>
            </section>
            <section className="mt-8">
                <h2 className="section-title">How the exam screen behaves</h2>
                <ul className="mt-2 text-sm space-y-2 list-disc pl-5">
                    <li>The timer is kept by the server. Refreshing the page or reopening it later will not reset or pause your time.</li>
                    <li>Choosing an option saves it straight away. Written answers save a moment after you stop typing.</li>
                    <li>When time runs out the exam is submitted automatically with whatever has been saved.</li>
                </ul>
            </section>
            <div className="mt-8">
                {finished ? (
                    <Link to={'/student/results/'+attempt._id} className="btn btn-primary">View your result</Link>
                ) : (
                    <button onClick={startExam} disabled={!canStart || starting} className="btn btn-primary">
                        {starting ? 'Opening exam...' : buttonText}
                    </button>
                )}
                {!canStart && !finished && (
                    <p className="text-sm text-muted mt-2">
                        {exam.phase==='upcoming' ? 'This exam is not open yet. Come back at the start time.' : 'The window for this exam has closed.'}
                    </p>
                )}
            </div>
        </div>
    )
}
export default ExamInstructions
