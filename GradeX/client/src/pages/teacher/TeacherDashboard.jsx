import {useEffect,useState} from "react"
import {Link} from "react-router-dom"
import api,{getError} from "../../services/api"
import {useAuth} from "../../context/AuthContext.jsx"
import {Loading,Empty,ErrorBox} from "../../components/States.jsx"
const TeacherDashboard=()=>{
    const {user}=useAuth()
    const [stats,setStats]=useState(null)
    const [error,setError]=useState('')
    useEffect(()=>{
        api.get('/stats/teacher')
            .then((res)=>setStats(res.data))
            .catch((err)=>setError(getError(err)))
    },[])
    if(error){
        return <ErrorBox text={error}/>
    }
    if(!stats){
        return <Loading text="Loading examiner dashboard..."/>
    }
    const figures=[
        ['Exams',stats.totalExams],
        ['Students',stats.totalStudents],
        ['Submissions',stats.totalAttempts]
    ]
    return (
        <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-sm text-muted">Examiner - {user.name}</p>
                    <h1 className="page-title">Exam desk</h1>
                </div>
                <div className="flex gap-2">
                    <Link to="/teacher/questions/new" className="btn">New question</Link>
                    <Link to="/teacher/exams/new" className="btn btn-primary">New exam</Link>
                </div>
            </div>
            <dl className="grid grid-cols-3 gap-4 mt-6 border-y border-ink py-4">
                {figures.map((item)=>(
                    <div key={item[0]}>
                        <dt className="label">{item[0]}</dt>
                        <dd className="font-mono text-2xl">{item[1]}</dd>
                    </div>
                ))}
            </dl>
            <section className="mt-8 max-w-3xl">
                <div className="flex items-end justify-between gap-3">
                    <h2 className="section-title">Answers waiting for marks</h2>
                    <Link to="/teacher/exams" className="btn-link">View exams</Link>
                </div>
                <div className="mt-3">
                    {stats.pending.length===0 ? (
                        <Empty title="Nothing to mark" text="Submitted written answers that need evaluation will appear here."/>
                    ) : (
                        <ul className="border-t border-ink">
                            {stats.pending.map((item)=>(
                                <li key={item.attemptId} className="flex justify-between items-center gap-3 py-3 border-b border-line text-sm">
                                    <span><span className="font-semibold">{item.student}</span><br/><span className="text-xs text-muted">{item.exam}</span></span>
                                    <Link to={'/teacher/attempts/'+item.attemptId} className="btn btn-small">Evaluate</Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>
        </div>
    )
}
export default TeacherDashboard
