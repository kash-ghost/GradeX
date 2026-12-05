import {useEffect,useState} from "react"
import {Link,useParams} from "react-router-dom"
import api,{getError} from "../services/api"
import {useAuth} from "../context/AuthContext.jsx"
import {useToast} from "../context/ToastContext.jsx"
import {formatDate,typeName} from "../utils/format.js"
import {Loading,ErrorBox} from "../components/States.jsx"
const AttemptReview=()=>{
    const {attemptId}=useParams()
    const {user}=useAuth()
    const {notify}=useToast()
    const [data,setData]=useState(null)
    const [error,setError]=useState('')
    const [marks,setMarks]=useState({})
    const [saving,setSaving]=useState(false)
    const load=async()=>{
        try {
            const res=await api.get('/attempts/'+attemptId+'/result')
            setData(res.data)
            const start={}
            res.data.rows.forEach((row)=>{
                if(row.answerId){
                    start[row.answerId]=row.marksAwarded
                }
            })
            setMarks(start)
        } catch (err) {
            setError(getError(err))
        }
    }
    useEffect(()=>{
        load()
    },[attemptId])
    const saveMarks=async()=>{
        const list=data.rows
            .filter((row)=>row.type==='short' && row.answerId)
            .map((row)=>({answerId:row.answerId,marksAwarded:Number(marks[row.answerId])}))
        if(list.length===0){
            notify('There are no written answers to mark.','error')
            return
        }
        setSaving(true)
        try {
            await api.put('/attempts/'+attemptId+'/evaluate',{marks:list})
            notify('Marks saved. The student can now see the final result.')
            await load()
        } catch (err) {
            notify(getError(err),'error')
        }
        setSaving(false)
    }
    if(error){
        return <ErrorBox text={error}/>
    }
    if(!data){
        return <Loading text="Opening answer sheet..."/>
    }
    const {attempt,exam,student,rows}=data
    const percentage=attempt.totalMarks?Math.round(attempt.score/attempt.totalMarks*1000)/10:0
    const backTo=user.role==='student'?'/student/results':'/'+user.role+'/exams/'+exam._id+'/attempts'
    const breakdown=Object.keys(typeName).map((type)=>{
        const list=rows.filter((row)=>row.type===type)
        return {
            type,
            earned:list.reduce((sum,row)=>sum+row.marksAwarded,0),
            total:list.reduce((sum,row)=>sum+row.marks,0),
            count:list.length
        }
    }).filter((item)=>item.count>0)
    return (
        <div className="max-w-3xl">
            <Link to={backTo} className="btn-link">Back</Link>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-4">
                <div>
                    <p className="text-xs uppercase tracking-wider text-muted">{user.role==='student'?'Result':'Answer sheet - '+student.name}</p>
                    <h1 className="page-title">{exam.title}</h1>
                    <p className="text-sm text-muted mt-1">Submitted {formatDate(attempt.submittedAt)} {attempt.status==='auto_submitted' && '(auto-submitted when time ended)'}</p>
                </div>
                <div className="text-right">
                    <p className="font-mono text-4xl font-bold">{attempt.score}<span className="text-xl text-muted">/{attempt.totalMarks}</span></p>
                    <p className="text-sm">{percentage}%</p>
                </div>
            </div>
            {attempt.evaluationStatus==='pending' && (
                <p className="mt-4 border border-brand text-brand text-sm px-4 py-3">
                    {user.role==='student'
                        ? 'Your written answers are waiting for the teacher. The score above covers objective questions only and will change after marking.'
                        : 'Written answers on this sheet are not marked yet.'}
                </p>
            )}
            {data.answersHidden && (
                <p className="mt-4 border border-line text-muted text-sm px-4 py-3">
                    Correct answers will be shown after the exam window closes for the whole class.
                </p>
            )}
            <div className="mt-6">
                <h2 className="section-title">Marks breakdown</h2>
                <table className="data-table mt-2">
                    <thead>
                        <tr><th>Question type</th><th>Questions</th><th>Marks</th></tr>
                    </thead>
                    <tbody>
                        {breakdown.map((item)=>(
                            <tr key={item.type}>
                                <td>{typeName[item.type]}</td>
                                <td>{item.count}</td>
                                <td className="font-mono">{item.earned} / {item.total}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="mt-8">
                <h2 className="section-title">Answer by answer</h2>
                <ol className="mt-2">
                    {rows.map((row,index)=>{
                        const answered=row.response!==''
                        const full=answered && row.marksAwarded>=row.marks
                        let verdict='Incorrect'
                        if(!answered){
                            verdict='Not answered'
                        }else if(full){
                            verdict='Correct'
                        }else if(row.type==='short' && attempt.evaluationStatus==='pending'){
                            verdict='Awaiting marks'
                        }else if(row.marksAwarded>0){
                            verdict='Partly correct'
                        }
                        return (
                            <li key={row.examQuestionId} className="border-t border-line py-4">
                                <div className="flex justify-between gap-4">
                                    <p className="font-semibold"><span className="font-mono text-muted mr-2">{index+1}.</span>{row.text}</p>
                                    <span className={'tag whitespace-nowrap h-fit '+(full?'tag-ok':verdict==='Incorrect'?'tag-brand':'')}>{verdict}</span>
                                </div>
                                <p className="text-xs text-muted mt-1">{typeName[row.type]} - {row.subject}</p>
                                <div className="mt-3 text-sm space-y-1">
                                    <p><span className="text-muted">Your answer: </span>{answered?<span className="whitespace-pre-wrap">{row.response}</span>:'-'}</p>
                                    {row.correctAnswer!==null && (
                                        <p><span className="text-muted">{row.type==='short'?'Model answer: ':'Correct answer: '}</span>{row.correctAnswer}</p>
                                    )}
                                    <p className="font-mono">{row.marksAwarded} / {row.marks} marks</p>
                                </div>
                                {data.canEvaluate && row.type==='short' && row.answerId && (
                                    <div className="mt-3 flex items-center gap-2">
                                        <label className="label mb-0">Award marks</label>
                                        <input
                                            className="input w-24"
                                            type="number"
                                            min="0"
                                            max={row.marks}
                                            step="0.5"
                                            value={marks[row.answerId] ?? 0}
                                            onChange={(e)=>setMarks({...marks,[row.answerId]:e.target.value})}
                                        />
                                        <span className="text-sm text-muted">out of {row.marks}</span>
                                    </div>
                                )}
                            </li>
                        )
                    })}
                </ol>
            </div>
            {data.canEvaluate && (
                <button onClick={saveMarks} disabled={saving} className="btn btn-primary mt-4">
                    {saving ? 'Saving marks...' : 'Save marks and finish evaluation'}
                </button>
            )}
        </div>
    )
}
export default AttemptReview
