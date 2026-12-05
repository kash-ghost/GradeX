import {useEffect,useState} from "react"
import {Link} from "react-router-dom"
import api,{getError} from "../../services/api"
import {formatDate} from "../../utils/format.js"
import {Loading,Empty,ErrorBox} from "../../components/States.jsx"
const Results=()=>{
    const [attempts,setAttempts]=useState(null)
    const [error,setError]=useState('')
    useEffect(()=>{
        api.get('/attempts/mine')
            .then((res)=>setAttempts(res.data.attempts))
            .catch((err)=>setError(getError(err)))
    },[])
    if(error){
        return <ErrorBox text={error}/>
    }
    if(!attempts){
        return <Loading text="Loading your results..."/>
    }
    const completed=attempts.filter((item)=>item.status!=='in_progress')
    return (
        <div>
            <h1 className="page-title">Results</h1>
            <div className="mt-6 overflow-x-auto">
                {completed.length===0 ? (
                    <Empty title="You have not submitted any exam" text="Your score will appear here after you submit an exam.">
                        <Link to="/student/exams" className="btn">Go to my exams</Link>
                    </Empty>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr><th>Exam</th><th>Submitted</th><th>Score</th><th>Percentage</th><th>Marking</th><th></th></tr>
                        </thead>
                        <tbody>
                            {completed.map((item)=>(
                                <tr key={item._id}>
                                    <td className="font-semibold">{item.examId?item.examId.title:'Deleted exam'}</td>
                                    <td>{formatDate(item.submittedAt)}</td>
                                    <td className="font-mono">{item.score} / {item.totalMarks}</td>
                                    <td className="font-mono">{item.totalMarks?Math.round(item.score/item.totalMarks*1000)/10:0}%</td>
                                    <td>{item.evaluationStatus==='pending'?'Written answers pending':'Final'}</td>
                                    <td><Link to={'/student/results/'+item._id} className="btn-link">Open</Link></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}
export default Results
