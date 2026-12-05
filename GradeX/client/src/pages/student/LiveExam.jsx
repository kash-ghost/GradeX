import {useEffect,useRef,useState} from "react"
import {useNavigate,useParams} from "react-router-dom"
import api,{getError} from "../../services/api"
import {useToast} from "../../context/ToastContext.jsx"
import {formatTimer,typeName} from "../../utils/format.js"
import {Loading,ErrorBox} from "../../components/States.jsx"
const LiveExam=()=>{
    const {attemptId}=useParams()
    const navigate=useNavigate()
    const {notify}=useToast()
    const [exam,setExam]=useState(null)
    const [questions,setQuestions]=useState([])
    const [answers,setAnswers]=useState({})
    const [current,setCurrent]=useState(0)
    const [secondsLeft,setSecondsLeft]=useState(null)
    const [error,setError]=useState('')
    const [saveState,setSaveState]=useState('saved')
    const [showConfirm,setShowConfirm]=useState(false)
    const [submitting,setSubmitting]=useState(false)
    const deadlineRef=useRef(0)
    const submittedRef=useRef(false)
    const debounceRef=useRef(null)
    useEffect(()=>{
        const load=async()=>{
            try {
                const res=await api.get('/attempts/'+attemptId)
                const saved={}
                res.data.answers.forEach((item)=>{
                    saved[item.examQuestionId]=item.response
                })
                deadlineRef.current=Date.now()+res.data.remainingSeconds*1000
                setExam(res.data.exam)
                setQuestions(res.data.questions)
                setAnswers(saved)
                setSecondsLeft(res.data.remainingSeconds)
            } catch (err) {
                if(err.response && err.response.data && err.response.data.submitted){
                    navigate('/student/submitted/'+attemptId,{replace:true})
                    return
                }
                setError(getError(err))
            }
        }
        load()
        return ()=>clearTimeout(debounceRef.current)
    },[attemptId])
    const finish=async(auto)=>{
        if(submittedRef.current){
            return
        }
        submittedRef.current=true
        setSubmitting(true)
        try {
            await api.post('/attempts/'+attemptId+'/submit',{auto})
            navigate('/student/submitted/'+attemptId,{replace:true})
        } catch (err) {
            if(err.response && err.response.data && err.response.data.submitted){
                navigate('/student/submitted/'+attemptId,{replace:true})
                return
            }
            submittedRef.current=false
            setSubmitting(false)
            notify(getError(err),'error')
        }
    }
    useEffect(()=>{
        if(secondsLeft===null){
            return
        }
        const timer=setInterval(()=>{
            const left=Math.max(0,Math.round((deadlineRef.current-Date.now())/1000))
            setSecondsLeft(left)
            if(left===0){
                clearInterval(timer)
                finish(true)
            }
        },1000)
        return ()=>clearInterval(timer)
    },[secondsLeft===null])
    const saveAnswer=async(question,response)=>{
        setSaveState('saving')
        try {
            await api.put('/attempts/'+attemptId+'/answer',{
                examQuestionId:question._id,
                response
            })
            setSaveState('saved')
        } catch (err) {
            if(err.response && err.response.data && err.response.data.expired){
                navigate('/student/submitted/'+attemptId,{replace:true})
                return
            }
            setSaveState('failed')
        }
    }
    const chooseOption=(question,value)=>{
        setAnswers({...answers,[question._id]:value})
        saveAnswer(question,value)
    }
    const typeAnswer=(question,value)=>{
        setAnswers({...answers,[question._id]:value})
        setSaveState('saving')
        clearTimeout(debounceRef.current)
        debounceRef.current=setTimeout(()=>saveAnswer(question,value),1000)
    }
    const retrySave=()=>{
        const question=questions[current]
        saveAnswer(question,answers[question._id] || '')
    }
    if(error){
        return <div className="max-w-md mx-auto p-6"><ErrorBox text={error}/></div>
    }
    if(!exam || secondsLeft===null){
        return <Loading text="Opening your exam..."/>
    }
    const question=questions[current]
    const response=answers[question._id] || ''
    const answeredCount=questions.filter((item)=>answers[item._id] && answers[item._id]!=='').length
    return (
        <div className="min-h-screen">
            <header className="sticky top-0 z-10 bg-sheet border-b border-ink">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                        <p className="font-semibold truncate">{exam.title}</p>
                        <p className="text-xs text-muted">
                            {saveState==='saving' && 'Saving...'}
                            {saveState==='saved' && 'All answers saved'}
                            {saveState==='failed' && <span className="text-brand">Not saved - check your connection. <button onClick={retrySave} className="underline font-semibold">Retry</button></span>}
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <p className={'font-mono text-2xl font-bold '+(secondsLeft<300?'text-brand':'')}>{formatTimer(secondsLeft)}</p>
                        <button onClick={()=>setShowConfirm(true)} className="btn btn-primary btn-small">Submit</button>
                    </div>
                </div>
            </header>
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid lg:grid-cols-12 gap-8">
                <main className="lg:col-span-8">
                    <p className="text-xs uppercase tracking-wider text-muted">Question {current+1} of {questions.length} - {question.marks} {question.marks===1?'mark':'marks'} - {typeName[question.type]}</p>
                    <h1 className="font-display text-2xl font-semibold mt-2 whitespace-pre-wrap">{question.text}</h1>
                    <div className="mt-6 space-y-2">
                        {question.type!=='short' && question.options.map((option)=>(
                            <label key={option} className={'flex items-center gap-3 border px-4 py-3 cursor-pointer '+(response===option?'border-ink bg-white font-semibold':'border-line hover:border-ink')}>
                                <input type="radio" name={'question-'+question._id} checked={response===option} onChange={()=>chooseOption(question,option)} className="accent-brand"/>
                                <span>{option}</span>
                            </label>
                        ))}
                        {question.type==='short' && (
                            <textarea className="input min-h-40" placeholder="Write your answer here" value={response} onChange={(e)=>typeAnswer(question,e.target.value)} onBlur={()=>{
                                clearTimeout(debounceRef.current)
                                saveAnswer(question,answers[question._id] || '')
                            }}/>
                        )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-6">
                        <button className="btn" disabled={current===0} onClick={()=>setCurrent(current-1)}>Previous</button>
                        <button className="btn" disabled={current===questions.length-1} onClick={()=>setCurrent(current+1)}>Next</button>
                        {question.type!=='short' && response!=='' && <button className="btn-link ml-2" onClick={()=>chooseOption(question,'')}>Clear answer</button>}
                    </div>
                </main>
                <aside className="lg:col-span-4">
                    <div className="panel p-4">
                        <h2 className="section-title">Question palette</h2>
                        <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-5 gap-2 mt-3">
                            {questions.map((item,index)=>{
                                const answered=answers[item._id]!==undefined && answers[item._id]!==''
                                const style=answered?'bg-ink text-paper border-ink':'border-line text-muted'
                                return <button key={item._id} onClick={()=>setCurrent(index)} className={'h-9 font-mono text-sm border '+style+(index===current?' ring-2 ring-offset-1 ring-ink':'')}>{index+1}</button>
                            })}
                        </div>
                        <ul className="text-xs text-muted mt-4 space-y-1">
                            <li><span className="inline-block w-3 h-3 bg-ink align-middle mr-2"></span>Answered ({answeredCount})</li>
                            <li><span className="inline-block w-3 h-3 border border-line align-middle mr-2"></span>Not answered ({questions.length-answeredCount})</li>
                        </ul>
                    </div>
                </aside>
            </div>
            {showConfirm && (
                <div className="fixed inset-0 bg-ink/60 flex items-center justify-center p-4 z-20">
                    <div className="bg-sheet border border-ink max-w-sm w-full p-6">
                        <h2 className="section-title">Submit this exam?</h2>
                        <p className="text-sm mt-3">You answered {answeredCount} of {questions.length} questions.</p>
                        {questions.length-answeredCount>0 && <p className="text-sm text-brand">{questions.length-answeredCount} unanswered will score zero.</p>}
                        <p className="text-sm text-muted mt-3">You cannot change answers after submitting.</p>
                        <div className="flex gap-2 mt-5">
                            <button className="btn btn-primary" disabled={submitting} onClick={()=>finish(false)}>{submitting?'Submitting...':'Submit exam'}</button>
                            <button className="btn" disabled={submitting} onClick={()=>setShowConfirm(false)}>Keep working</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
export default LiveExam
