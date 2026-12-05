const Loading=({text='Loading...'})=>{
    return (
        <div className="py-16 text-sm text-muted font-mono">{text}</div>
    )
}
const Empty=({title,text,children})=>{
    return (
        <div className="border border-dashed border-line py-10 px-6">
            <p className="font-display text-lg font-semibold">{title}</p>
            <p className="text-sm text-muted mt-1 max-w-md">{text}</p>
            {children && <div className="mt-4">{children}</div>}
        </div>
    )
}
const ErrorBox=({text})=>{
    return (
        <div className="border border-brand bg-white px-4 py-3 text-sm text-brand">
            {text}
        </div>
    )
}
export {Loading,Empty,ErrorBox}
