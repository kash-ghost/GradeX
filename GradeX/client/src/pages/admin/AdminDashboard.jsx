import {useEffect,useState} from "react"
import {Link} from "react-router-dom"
import api,{getError} from "../../services/api"
import {formatDate} from "../../utils/format.js"
import {Loading,ErrorBox} from "../../components/States.jsx"
const AdminDashboard=()=>{
    const [stats,setStats]=useState(null)
    const [error,setError]=useState('')
    useEffect(()=>{
        api.get('/stats/admin')
            .then((res)=>setStats(res.data))
            .catch((err)=>setError(getError(err)))
    },[])
    if(error){
        return <ErrorBox text={error}/>
    }
    if(!stats){
        return <Loading text="Loading platform overview..."/>
    }
    const figures=[
        ['Users',stats.totalUsers],
        ['Teachers',stats.totalTeachers],
        ['Students',stats.totalStudents],
        ['Classes',stats.totalClasses],
        ['Exams',stats.totalExams],
        ['Attempts',stats.totalAttempts]
    ]
    return (
        <div>
            <h1 className="page-title">Platform overview</h1>
            <dl className="grid grid-cols-3 md:grid-cols-6 gap-4 mt-6 border-y border-ink py-4">
                {figures.map((item)=>(
                    <div key={item[0]}>
                        <dt className="label">{item[0]}</dt>
                        <dd className="font-mono text-2xl">{item[1]}</dd>
                    </div>
                ))}
            </dl>
            <section className="mt-8">
                <div className="flex justify-between items-end gap-3">
                    <h2 className="section-title">Recent activity</h2>
                    <Link to="/admin/logs" className="btn-link">Open audit logs</Link>
                </div>
                <div className="mt-3 overflow-x-auto">
                    <table className="data-table">
                        <thead><tr><th>When</th><th>User</th><th>Event</th></tr></thead>
                        <tbody>
                            {stats.recent.length===0 && <tr><td colSpan="3" className="text-muted">No activity recorded yet.</td></tr>}
                            {stats.recent.map((item)=>(
                                <tr key={item._id}>
                                    <td className="whitespace-nowrap">{formatDate(item.createdAt)}</td>
                                    <td>{item.userId?item.userId.name:'-'}</td>
                                    <td>{item.action.replace(/_/g,' ')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    )
}
export default AdminDashboard
