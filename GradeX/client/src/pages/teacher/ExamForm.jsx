import {useEffect,useState} from "react"
import {Link,useNavigate,useParams} from "react-router-dom"
import api,{getError} from "../../services/api"
import {useToast} from "../../context/ToastContext.jsx"
import {toLocalInput,typeName} from "../../utils/format.js"
import {Loading,Empty,ErrorBox} from "../../components/States.jsx"
const ExamForm=()=>{
    const {id}=useParams()
    const navigate=useNavigate()
    const {notify}=useToast()
    const [form,setForm]=useState({title:'',instructions:'',duration:30,startTime:'',endTime:''})
    const [classes,setClasses]=useState([])
    const [questions,setQuestions]=useState([])
    const [classIds,setClassIds]=useState([])
    const [picked,setPicked]=useState({})
    const [subject,setSubject]=useState('')
    const [loading,setLoading]=useState(true)
    const [error,setError]=useState('')
    const [saving,setSaving]=useState(false)
    useEffect(()=>{
        const load=async()=>{
            try {
                const classRes=await api.get('/classes')
                const questionRes=await api.get('/questions')
                setClasses(classRes.data.classes)
                setQuestions(questionRes.data.questions)
                if(id){
                    const res=await api.get('/exams/'+id)
                    const exam=res.data.exam
                    const chosen={}
                    res.data.questions.forEach((item)=>{
                        const exists=questionRes.data.questions.find((entry)=>entry._id===String(item.questionId))
                        if(exists){
                            chosen[item.questionId]=item.marks
                        }
                    })
                    setForm({
                        title:exam.title,
                        instructions:exam.instructions,
                        duration:exam.duration,
                        startTime:toLocalInput(exam.startTime),
                        endTime:toLocalInput(exam.endTime)
                    })
                    setClassIds(res.data.classIds)
                    setPicked(chosen)
                }
            } catch (err) {
                setError(getError(err))
            }
            setLoading(false)
        }
        load()
    },[id])
    const change=(e)=>{
        setForm({...form,[e.target.name]:e.target.value})
    }
    const toggleClass=(classId)=>{
        if(classIds.includes(classId)){
            setClassIds(classIds.filter((item)=>item!==classId))
        }else{
            setClassIds([...classIds,classId])
        }
    }
    const togglePick=(question)=>{
        const copy={...picked}
        if(copy[question._id]!==undefined){
            delete copy[question._id]
        }else{
            copy[question._id]=question.marks
        }
        setPicked(copy)
    }
    const total=Object.values(picked).reduce((sum,value)=>sum+Number(value || 0),0)
    const handleSubmit=async(e)=>{
        e.preventDefault()
        setError('')
        if(!form.title.trim()){
            setError('Give the exam a title.')
            return
        }
        if(!form.startTime || !form.endTime){
            setError('Set the start and end time of the exam window.')
            return
        }
        if(new Date(form.endTime)<=new Date(form.startTime)){
            setError('The end time must be after the start time.')
            return
        }
        if(classIds.length===0){
            setError('Assign the exam to at least one class.')
            return
        }
        if(Object.keys(picked).length===0){
            setError('Select at least one question.')
            return
        }
        const body={
            title:form.title,
            instructions:form.instructions,
            duration:Number(form.duration),
            startTime:new Date(form.startTime).toISOString(),
            endTime:new Date(form.endTime).toISOString(),
            classIds,
            questions:Object.keys(picked).map((questionId)=>({questionId,marks:Number(picked[questionId])}))
        }
        setSaving(true)
        try {
            if(id){
                await api.put('/exams/'+id,body)
                notify('Exam updated.')
            }else{
                await api.post('/exams',body)
                notify('Exam saved as a draft. Publish it from the exam list when ready.')
            }
            navigate('/teacher/exams')
        } catch (err) {
            setError(getError(err))
            setSaving(false)
        }
    }
    if(loading){
        return <Loading text="Loading exam builder..."/>
    }
    const shown=questions.filter((item)=>item.subject.toLowerCase().includes(subject.toLowerCase()))
    return (
        <form onSubmit={handleSubmit} className="max-w-4xl">
            <Link to="/teacher/exams" className="btn-link">Back to exams</Link>
            <h1 className="page-title mt-2">{id?'Edit exam':'New exam'}</h1>
            <div className="mt-6 space-y-8">
                {error && <ErrorBox text={error}/>}
                <section className="grid md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <label className="label">Title</label>
                        <input className="input" name="title" value={form.title} onChange={change}/>
                    </div>
                    <div className="md:col-span-2">
                        <label className="label">Instructions for students</label>
                        <textarea className="input min-h-24" name="instructions" value={form.instructions} onChange={change}/>
                    </div>
                    <div>
                        <label className="label">Opens at</label>
                        <input className="input" type="datetime-local" name="startTime" value={form.startTime} onChange={change}/>
                    </div>
                    <div>
                        <label className="label">Closes at</label>
                        <input className="input" type="datetime-local" name="endTime" value={form.endTime} onChange={change}/>
                    </div>
                    <div>
                        <label className="label">Duration (minutes)</label>
                        <input className="input" type="number" min="1" name="duration" value={form.duration} onChange={change}/>
                    </div>
                </section>
                <section>
                    <h2 className="section-title">Assign to classes</h2>
                    {classes.length===0 ? (
                        <p className="text-sm text-muted mt-2">No classes exist yet. An administrator creates classes.</p>
                    ) : (
                        <div className="flex flex-wrap gap-5 mt-3">
                            {classes.map((item)=>(
                                <label key={item._id} className="flex items-center gap-2 text-sm">
                                    <input type="checkbox" className="accent-brand" checked={classIds.includes(item._id)} onChange={()=>toggleClass(item._id)}/>
                                    {item.name} <span className="text-muted">({item.studentCount} students)</span>
                                </label>
                            ))}
                        </div>
                    )}
                </section>
                <section>
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <h2 className="section-title">Questions</h2>
                        <p className="font-mono text-sm">{Object.keys(picked).length} selected - {total} marks in total</p>
                    </div>
                    <input className="input mt-3 max-w-xs" placeholder="Filter by subject" value={subject} onChange={(e)=>setSubject(e.target.value)}/>
                    <div className="mt-3 overflow-x-auto">
                        {questions.length===0 ? (
                            <Empty title="Your question bank is empty" text="Add questions first, then come back to build the exam.">
                                <Link to="/teacher/questions/new" className="btn">Add a question</Link>
                            </Empty>
                        ) : (
                            <table className="data-table">
                                <thead>
                                    <tr><th></th><th>Question</th><th>Type</th><th>Subject</th><th>Marks in exam</th></tr>
                                </thead>
                                <tbody>
                                    {shown.map((item)=>(
                                        <tr key={item._id}>
                                            <td><input type="checkbox" className="accent-brand" checked={picked[item._id]!==undefined} onChange={()=>togglePick(item)}/></td>
                                            <td className="max-w-md">{item.text}</td>
                                            <td>{typeName[item.type]}</td>
                                            <td>{item.subject}</td>
                                            <td>
                                                {picked[item._id]!==undefined ? (
                                                    <input
                                                        className="input w-20"
                                                        type="number"
                                                        min="1"
                                                        value={picked[item._id]}
                                                        onChange={(e)=>setPicked({...picked,[item._id]:e.target.value})}
                                                    />
                                                ) : (
                                                    <span className="text-muted font-mono">{item.marks}</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </section>
                <button className="btn btn-primary" disabled={saving}>
                    {saving?'Saving...':id?'Save changes':'Save exam as draft'}
                </button>
            </div>
        </form>
    )
}
export default ExamForm
