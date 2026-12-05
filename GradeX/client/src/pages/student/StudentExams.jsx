import {useEffect,useState} from "react"
import {Link} from "react-router-dom"
import api,{getError} from "../../services/api"
import {formatDate,examStatus} from "../../utils/format.js"
import {Loading,Empty,ErrorBox} from "../../components/States.jsx"
const filters=['All','Open now','Upcoming','Completed','Missed']
const StudentExams=()=>{
    const [exams,setExams]=useState(null)
    const [filter,setFilter]=useState('All')
    const [error,setError]=useState('')
    useEffect(()=>{
        api.get('/exams')
            .then((res)=>setExams(res.data.exams))
            .catch((err)=>setError(getError(err)))
    },[])
    if(error){
        return <ErrorBox text={error}/>
    }
    if(!exams){
        return <Loading text="Loading your exams..."/>
    }
    const shown=exams.filter((item)=>{
        if(filter==='All'){
            return true
        }
        if(filter==='Open now'){
            return examStatus(item)==='Open now' || examStatus(item)==='In progress'
        }
        return examStatus(item)===filter
    })
    return (
        <div>
            <h1 className="page-title">My exams</h1>
            <div className="flex gap-4 mt-5 border-b border-line overflow-x-auto">
                {filters.map((name)=>(
                    <button
                        key={name}
                        onClick={()=>setFilter(name)}
                        className={'text-sm py-2 border-b-2 whitespace-nowrap '+(filter===name?'border-brand font-semibold':'border-transparent text-muted hover:text-ink')}
                    >
                        {name}
                    </button>
                ))}
            </div>
            <div className="mt-4 overflow-x-auto">
                {shown.length===0 ? (
                    <Empty title="Nothing in this list" text="No exam matches this filter. Exams assigned to your class appear here once the teacher publishes them."/>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Exam</th>
                                <th>Window</th>
                                <th>Time</th>
                                <th>Marks</th>
                                <th>Status</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {shown.map((exam)=>{
                                const status=examStatus(exam)
                                return (
                                    <tr key={exam._id}>
                                        <td className="font-semibold">{exam.title}</td>
                                        <td className="text-xs">{formatDate(exam.startTime)}<br/>{formatDate(exam.endTime)}</td>
                                        <td>{exam.duration} min</td>
                                        <td className="font-mono">{status==='Completed'?exam.attempt.score+' / '+exam.totalMarks:exam.totalMarks}</td>
                                        <td>{status}</td>
                                        <td>
                                            {status==='Completed' ? (
                                                <Link to={'/student/results/'+exam.attempt._id} className="btn-link">View result</Link>
                                            ) : status==='Missed' ? (
                                                <span className="text-xs text-muted">Window closed</span>
                                            ) : (
                                                <Link to={'/student/exams/'+exam._id} className="btn-link">{status==='In progress'?'Resume':'Instructions'}</Link>
                                            )}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}
export default StudentExams
