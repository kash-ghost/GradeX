import {NavLink,Outlet,useNavigate} from "react-router-dom"
import {LogOut} from "lucide-react"
import {useAuth} from "../context/AuthContext.jsx"
const links=[
    {to:'/student',label:'Home',end:true},
    {to:'/student/exams',label:'My exams'},
    {to:'/student/results',label:'Results'}
]
const StudentLayout=()=>{
    const {user,logout}=useAuth()
    const navigate=useNavigate()
    const handleLogout=()=>{
        logout()
        navigate('/login')
    }
    return (
        <div className="min-h-screen">
            <header className="border-b border-ink bg-sheet">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-wrap items-center gap-x-8 gap-y-2 py-3">
                    <p className="font-display text-2xl font-bold">Grade<span className="text-brand">X</span></p>
                    <nav className="flex gap-5 flex-1 overflow-x-auto">
                        {links.map((item)=>(
                            <NavLink key={item.to} to={item.to} end={item.end} className={({isActive})=>'text-sm py-1 border-b-2 whitespace-nowrap '+(isActive?'border-brand font-semibold':'border-transparent text-muted hover:text-ink')}>
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>
                    <div className="flex items-center gap-3">
                        <span className="text-sm hidden sm:inline">{user.name}</span>
                        <button onClick={handleLogout} className="btn btn-small"><LogOut size={14} strokeWidth={1.75}/>Log out</button>
                    </div>
                </div>
            </header>
            <main className="max-w-5xl mx-auto px-4 sm:px-6 py-7"><Outlet/></main>
        </div>
    )
}
export default StudentLayout
