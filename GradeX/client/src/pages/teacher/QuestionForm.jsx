import {useEffect,useState} from "react"
import {Link,useNavigate,useParams} from "react-router-dom"
import api,{getError} from "../../services/api"
import {useToast} from "../../context/ToastContext.jsx"
import {Loading,ErrorBox} from "../../components/States.jsx"
const emptyForm={
    text:'',
    type:'mcq',
    options:['','','',''],
    correctAnswer:'',
    subject:'',
    topic:'',
    difficulty:'easy',
    marks:1
}
const QuestionForm=()=>{
    const {id}=useParams()
    const navigate=useNavigate()
    const {notify}=useToast()
    const [form,setForm]=useState(emptyForm)
    const [loading,setLoading]=useState(Boolean(id))
    const [error,setError]=useState('')
    const [saving,setSaving]=useState(false)
    useEffect(()=>{
        if(!id){
            return
        }
        api.get('/questions/'+id)
            .then((res)=>{
                const question=res.data.question
                const options=question.type==='mcq'?[...question.options]:['','','','']
                while(options.length<4){
                    options.push('')
                }
                setForm({...question,options})
                setLoading(false)
            })
            .catch((err)=>{
                setError(getError(err))
                setLoading(false)
            })
    },[id])
    const change=(e)=>{
        setForm({...form,[e.target.name]:e.target.value})
    }
    const changeType=(e)=>{
        setForm({...form,type:e.target.value,correctAnswer:''})
    }
    const changeOption=(index,value)=>{
        const options=[...form.options]
        const wasCorrect=form.correctAnswer===options[index]
        options[index]=value
        setForm({...form,options,correctAnswer:wasCorrect?value:form.correctAnswer})
    }
    const handleSubmit=async(e)=>{
        e.preventDefault()
        setError('')
        if(!form.text.trim() || !form.subject.trim() || !form.topic.trim()){
            setError('Question text, subject and topic are required.')
            return
        }
        if(form.type==='mcq' && form.options.filter((item)=>item.trim()).length<2){
            setError('Write at least two options.')
            return
        }
        if(!form.correctAnswer.trim()){
            setError(form.type==='short'?'Write a model answer for marking.':'Select the correct answer.')
            return
        }
        setSaving(true)
        try {
            if(id){
                await api.put('/questions/'+id,form)
                notify('Question updated.')
            }else{
                await api.post('/questions',form)
                notify('Question added to your bank.')
            }
            navigate('/teacher/questions')
        } catch (err) {
            setError(getError(err))
            setSaving(false)
        }
    }
    if(loading){
        return <Loading text="Loading question..."/>
    }
    return (
        <form onSubmit={handleSubmit} className="max-w-2xl">
            <Link to="/teacher/questions" className="btn-link">Back to question bank</Link>
            <h1 className="page-title mt-2">{id?'Edit question':'New question'}</h1>
            <div className="mt-6 space-y-5">
                {error && <ErrorBox text={error}/>}
                <div>
                    <label className="label">Question type</label>
                    <select className="input" value={form.type} onChange={changeType}>
                        <option value="mcq">Multiple choice</option>
                        <option value="truefalse">True / False</option>
                        <option value="short">Short answer</option>
                    </select>
                </div>
                <div>
                    <label className="label">Question</label>
                    <textarea className="input min-h-24" name="text" value={form.text} onChange={change}/>
                </div>
                {form.type==='mcq' && (
                    <div>
                        <label className="label">Options - select the correct one</label>
                        <div className="space-y-2">
                            {form.options.map((option,index)=>(
                                <div key={index} className="flex items-center gap-3">
                                    <input
                                        type="radio"
                                        name="correct"
                                        className="accent-brand"
                                        disabled={!option.trim()}
                                        checked={option!=='' && form.correctAnswer===option}
                                        onChange={()=>setForm({...form,correctAnswer:option})}
                                    />
                                    <input className="input" placeholder={'Option '+(index+1)} value={option} onChange={(e)=>changeOption(index,e.target.value)}/>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                {form.type==='truefalse' && (
                    <div>
                        <label className="label">Correct answer</label>
                        <div className="flex gap-6 text-sm">
                            {['true','false'].map((value)=>(
                                <label key={value} className="flex items-center gap-2">
                                    <input type="radio" className="accent-brand" checked={form.correctAnswer===value} onChange={()=>setForm({...form,correctAnswer:value})}/>
                                    {value==='true'?'True':'False'}
                                </label>
                            ))}
                        </div>
                    </div>
                )}
                {form.type==='short' && (
                    <div>
                        <label className="label">Model answer (shown to you while marking)</label>
                        <textarea className="input min-h-24" name="correctAnswer" value={form.correctAnswer} onChange={change}/>
                        <p className="text-xs text-muted mt-1">Short answers are not auto-marked. You award the marks after the student submits.</p>
                    </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="label">Subject</label>
                        <input className="input" name="subject" value={form.subject} onChange={change}/>
                    </div>
                    <div>
                        <label className="label">Topic</label>
                        <input className="input" name="topic" value={form.topic} onChange={change}/>
                    </div>
                    <div>
                        <label className="label">Difficulty</label>
                        <select className="input" name="difficulty" value={form.difficulty} onChange={change}>
                            <option value="easy">Easy</option>
                            <option value="medium">Medium</option>
                            <option value="hard">Hard</option>
                        </select>
                    </div>
                    <div>
                        <label className="label">Marks</label>
                        <input className="input" type="number" min="1" name="marks" value={form.marks} onChange={change}/>
                    </div>
                </div>
                <button className="btn btn-primary" disabled={saving}>
                    {saving?'Saving...':id?'Save changes':'Add question'}
                </button>
            </div>
        </form>
    )
}
export default QuestionForm
