const formatDate=(value)=>{
    if(!value){
        return '-'
    }
    return new Date(value).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})
}
const toLocalInput=(value)=>{
    const date=new Date(value)
    const offset=date.getTimezoneOffset()*60000
    return new Date(date.getTime()-offset).toISOString().slice(0,16)
}
const formatTimer=(seconds)=>{
    const hours=Math.floor(seconds/3600)
    const minutes=Math.floor((seconds%3600)/60)
    const secs=seconds%60
    const mm=String(minutes).padStart(2,'0')
    const ss=String(secs).padStart(2,'0')
    if(hours>0){
        return hours+':'+mm+':'+ss
    }
    return mm+':'+ss
}
const typeName={
    mcq:'Multiple choice',
    truefalse:'True / False',
    short:'Short answer'
}
export {formatDate,toLocalInput,formatTimer,typeName}
const examStatus=(exam)=>{
    if(exam.attempt){
        return exam.attempt.status==='in_progress'?'In progress':'Completed'
    }
    if(exam.phase==='active'){
        return 'Open now'
    }
    if(exam.phase==='upcoming'){
        return 'Upcoming'
    }
    return 'Missed'
}
export {examStatus}
