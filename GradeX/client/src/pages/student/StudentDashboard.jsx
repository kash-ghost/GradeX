import {useEffect,useState} from "react"
import {Link} from "react-router-dom"
import api,{getError} from "../../services/api"
import {useAuth} from "../../context/AuthContext.jsx"
import {formatDate,examStatus} from "../../utils/format.js"
import {Loading,Empty,ErrorBox} from "../../components/States.jsx"
const StudentDashboard=()=>{
    const {user}=useAuth()
    const [exams,setExams]=useState(null)
    const [attempts,setAttempts]=useState(null)
    const [error,setError]=useState('')
    useEffect(()=>{
        Promise.all([api.get('/exams'),api.get('/attempts/mine')])
            .then(([examRes,attemptRes])=>{
                setExams(examRes.data.exams)
                setAttempts(attemptRes.data.attempts)
            })
            .catch((err)=>setError(getError(err)))
    },[])
    if(error){
        return <ErrorBox text={error}/>
    }
    if(!exams || !attempts){
        return <Loading text="Loading your dashboard..."/>
    }
    const todo=exams.filter((item)=>{
        const status=examStatus(item)
        return status==='Open now' || status==='In progress' || status==='Upcoming'
    }).sort((a,b)=>new Date(a.startTime)-new Date(b.startTime))
    const recent=attempts.filter((item)=>item.status!=='in_progress').slice(0,5)
    return (
        <div>
            <p className="text-sm text-muted">Signed in as {user.name}</p>
            <h1 className="page-title">What is on your desk</h1>
            <div className="grid md:grid-cols-12 gap-10 mt-8">
                <section className="md:col-span-7">
                    <h2 className="section-title">Open and upcoming exams</h2>
                    <div className="mt-3">
                        {todo.length===0 ? (
                            <Empty title="No exams waiting for you" text="When a teacher publishes an exam for your class it will be listed here with its time window."/>
                        ) : (
                            <ul className="border-t border-ink">
                                {todo.map((exam)=>(
                                    <li key={exam._id} className="flex items-center justify-between gap-4 py-3 border-b border-line">
                                        <div>
                                            <p className="font-semibold">{exam.title}</p>
                                            <p className="text-xs text-muted">{formatDate(exam.startTime)} to {formatDate(exam.endTime)} - {exam.duration} min - {exam.totalMarks} marks</p>
                                        </div>
                                        <div className="text-right whitespace-nowrap">
                                            <p className={'text-xs font-semibold mb-1 '+(examStatus(exam)==='Upcoming'?'text-muted':'text-brand')}>{examStatus(exam)}</p>
                                            <Link to={'/student/exams/'+exam._id} className="btn btn-small">{examStatus(exam)==='In progress'?'Resume':'Open'}</Link>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </section>
                <section className="md:col-span-5">
                    <h2 className="section-title">Recent results</h2>
                    <div className="mt-3">
                        {recent.length===0 ? (
                            <Empty title="No results yet" text="Your submitted exam scores will appear here."/>
                        ) : (
                            <table className="data-table">
                                <tbody>
                                    {recent.map((item)=>(
                                        <tr key={item._id}>
                                            <td>
                                                <Link to={'/student/results/'+item._id} className="font-semibold hover:underline">{item.examId?item.examId.title:'Deleted exam'}</Link>
                                                {item.evaluationStatus==='pending' && <p className="text-xs text-brand">Written answers pending</p>}
                                            </td>
                                            <td className="font-mono text-right">{item.totalMarks?Math.round(item.score/item.totalMarks*1000)/10:0}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </section>
            </div>
        </div>
    )
}
export default StudentDashboard
