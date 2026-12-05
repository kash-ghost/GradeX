import {useEffect,useState} from "react"
import {Link} from "react-router-dom"
import api,{getError} from "../../services/api"
import {useToast} from "../../context/ToastContext.jsx"
import {typeName} from "../../utils/format.js"
import {Loading,Empty,ErrorBox} from "../../components/States.jsx"
const Questions=()=>{
    const {notify}=useToast()
    const [questions,setQuestions]=useState(null)
    const [error,setError]=useState('')
    const [filters,setFilters]=useState({q:'',subject:'',type:'',difficulty:''})
    const load=async()=>{
        try {
            const res=await api.get('/questions',{params:filters})
            setQuestions(res.data.questions)
            setError('')
        } catch (err) {
            setError(getError(err))
        }
    }
    useEffect(()=>{
        const timer=setTimeout(load,300)
        return ()=>clearTimeout(timer)
    },[filters])
    const change=(e)=>{
        setFilters({...filters,[e.target.name]:e.target.value})
    }
    const handleDelete=async(question)=>{
        if(!window.confirm('Delete this question? Exams that already use it keep their own copy.')){
            return
        }
        try {
            await api.delete('/questions/'+question._id)
            notify('Question deleted.')
            load()
        } catch (err) {
            notify(getError(err),'error')
        }
    }
    const hasFilter=filters.q || filters.subject || filters.type || filters.difficulty
    return (
        <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
                <h1 className="page-title">Question bank</h1>
                <Link to="/teacher/questions/new" className="btn btn-primary">New question</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
                <input className="input" name="q" placeholder="Search text or topic" value={filters.q} onChange={change}/>
                <input className="input" name="subject" placeholder="Subject" value={filters.subject} onChange={change}/>
                <select className="input" name="type" value={filters.type} onChange={change}>
                    <option value="">All types</option>
                    <option value="mcq">Multiple choice</option>
                    <option value="truefalse">True / False</option>
                    <option value="short">Short answer</option>
                </select>
                <select className="input" name="difficulty" value={filters.difficulty} onChange={change}>
                    <option value="">Any difficulty</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                </select>
            </div>
            <div className="mt-5 overflow-x-auto">
                {error && <ErrorBox text={error}/>}
                {!error && !questions && <Loading text="Loading questions..."/>}
                {questions && questions.length===0 && (
                    hasFilter ? (
                        <Empty title="No question matches these filters" text="Clear a filter or search for another word."/>
                    ) : (
                        <Empty title="Your question bank is empty" text="Add multiple choice, true / false and short answer questions, then pick them when you build an exam.">
                            <Link to="/teacher/questions/new" className="btn btn-primary">Add the first question</Link>
                        </Empty>
                    )
                )}
                {questions && questions.length>0 && (
                    <table className="data-table">
                        <thead>
                            <tr><th>Question</th><th>Type</th><th>Subject / topic</th><th>Level</th><th>Marks</th><th></th></tr>
                        </thead>
                        <tbody>
                            {questions.map((item)=>(
                                <tr key={item._id}>
                                    <td className="max-w-sm">{item.text}</td>
                                    <td>{typeName[item.type]}</td>
                                    <td>{item.subject}<br/><span className="text-xs text-muted">{item.topic}</span></td>
                                    <td className="capitalize">{item.difficulty}</td>
                                    <td className="font-mono">{item.marks}</td>
                                    <td className="whitespace-nowrap">
                                        <Link to={'/teacher/questions/'+item._id+'/edit'} className="btn-link mr-3">Edit</Link>
                                        <button onClick={()=>handleDelete(item)} className="text-sm font-semibold text-muted hover:text-brand">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}
export default Questions
