import {createContext,useContext,useState} from "react"
const ToastContext=createContext()
const ToastProvider=({children})=>{
    const [toasts,setToasts]=useState([])
    const notify=(message,type='success')=>{
        const id=Date.now()+Math.random()
        setToasts((old)=>[...old,{id,message,type}])
        setTimeout(()=>{
            setToasts((old)=>old.filter((item)=>item.id!==id))
        },3500)
    }
    return (
        <ToastContext.Provider value={{notify}}>
            {children}
            <div className="fixed bottom-4 left-4 right-4 sm:right-auto sm:w-80 z-50 space-y-2">
                {toasts.map((item)=>(
                    <div key={item.id} className={'border-l-4 bg-ink text-paper text-sm px-4 py-3 '+(item.type==='error'?'border-brand':'border-ok')}>
                        {item.message}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    )
}
const useToast=()=>useContext(ToastContext)
export {ToastProvider,useToast}
