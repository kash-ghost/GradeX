import {useEffect,useState} from "react"
import api,{getError} from "../../services/api"
import {formatDate} from "../../utils/format.js"
import {Loading,Empty,ErrorBox} from "../../components/States.jsx"
const AdminLogs=()=>{
    const [data,setData]=useState(null)
    const [action,setAction]=useState('')
    const [page,setPage]=useState(1)
    const [error,setError]=useState('')
    useEffect(()=>{
        api.get('/stats/logs',{params:{action,page}})
            .then((res)=>setData(res.data))
            .catch((err)=>setError(getError(err)))
    },[action,page])
    if(error){
        return <ErrorBox text={error}/>
    }
    if(!data){
        return <Loading text="Loading audit logs..."/>
    }
    return (
        <div>
            <h1 className="page-title">Audit logs</h1>
            <p className="text-sm text-muted mt-2">Important account and examination events are recorded here.</p>
            <select className="input max-w-xs mt-5" value={action} onChange={(e)=>{setAction(e.target.value);setPage(1)}}>
                <option value="">All events</option>
                {data.actions.map((item)=><option key={item} value={item}>{item.replace(/_/g,' ')}</option>)}
            </select>
            <div className="mt-4 overflow-x-auto">
                {data.logs.length===0 ? (
                    <Empty title="No events recorded" text="Logins, exam starts, submissions and evaluations are recorded here."/>
                ) : (
                    <table className="data-table">
                        <thead><tr><th>When</th><th>User</th><th>Event</th><th>Details</th></tr></thead>
                        <tbody>
                            {data.logs.map((item)=>(
                                <tr key={item._id}>
                                    <td className="whitespace-nowrap">{formatDate(item.createdAt)}</td>
                                    <td>{item.userId?item.userId.name+' ('+item.userId.role+')':'-'}</td>
                                    <td>{item.action.replace(/_/g,' ')}</td>
                                    <td className="text-xs text-muted font-mono">{item.details}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
            <div className="flex items-center gap-3 mt-4 text-sm">
                <button className="btn btn-small" disabled={page<=1} onClick={()=>setPage(page-1)}>Previous</button>
                <span className="font-mono">Page {page} of {data.pages}</span>
                <button className="btn btn-small" disabled={page>=data.pages} onClick={()=>setPage(page+1)}>Next</button>
            </div>
        </div>
    )
}
export default AdminLogs
