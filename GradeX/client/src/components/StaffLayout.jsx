import {NavLink,Outlet,useNavigate} from "react-router-dom"
import {LayoutDashboard,BookOpen,FileText,Users,Layers,ScrollText,LogOut} from "lucide-react"
import {useAuth} from "../context/AuthContext.jsx"
const teacherLinks=[
    {to:'/teacher',label:'Dashboard',icon:LayoutDashboard,end:true},
    {to:'/teacher/questions',label:'Question bank',icon:BookOpen},
    {to:'/teacher/exams',label:'Exams',icon:FileText}
]
const adminLinks=[
    {to:'/admin',label:'Overview',icon:LayoutDashboard,end:true},
    {to:'/admin/users',label:'Users',icon:Users},
    {to:'/admin/classes',label:'Classes',icon:Layers},
    {to:'/admin/exams',label:'Exams',icon:FileText},
    {to:'/admin/logs',label:'Audit logs',icon:ScrollText}
]
const StaffLayout=()=>{
    const {user,logout}=useAuth()
    const navigate=useNavigate()
    const links=user.role==='admin'?adminLinks:teacherLinks
    const handleLogout=()=>{
        logout()
        navigate('/login')
    }
    return (
        <div className="min-h-screen md:flex">
            <aside className="md:w-56 md:min-h-screen border-b md:border-b-0 md:border-r border-line bg-sheet md:flex md:flex-col">
                <div className="px-5 py-4 flex items-center justify-between md:block">
                    <p className="font-display text-2xl font-bold">Grade<span className="text-brand">X</span></p>
                    <p className="text-xs text-muted uppercase tracking-wider md:mt-1">{user.role==='admin'?'Administration':'Examiner'}</p>
                </div>
                <nav className="flex md:flex-col overflow-x-auto md:overflow-visible px-2 pb-2 md:pb-0 md:flex-1">
                    {links.map((item)=>(
                        <NavLink key={item.to} to={item.to} end={item.end} className={({isActive})=>'flex items-center gap-2 px-3 py-2 text-sm whitespace-nowrap border-l-2 '+(isActive?'border-brand font-semibold text-ink bg-paper':'border-transparent text-muted hover:text-ink')}>
                            <item.icon size={16} strokeWidth={1.75}/>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
                <div className="hidden md:block border-t border-line px-5 py-4">
                    <p className="text-sm font-semibold truncate">{user.name}</p>
                    <p className="text-xs text-muted truncate mb-3">{user.email}</p>
                    <button onClick={handleLogout} className="btn btn-small w-full"><LogOut size={14} strokeWidth={1.75}/>Log out</button>
                </div>
            </aside>
            <main className="flex-1 min-w-0 px-4 sm:px-8 py-6">
                <div className="md:hidden flex justify-end mb-4">
                    <button onClick={handleLogout} className="btn btn-small"><LogOut size={14} strokeWidth={1.75}/>Log out</button>
                </div>
                <Outlet/>
            </main>
        </div>
    )
}
export default StaffLayout
