import {Link} from "react-router-dom"
import {useAuth} from "../context/AuthContext.jsx"
const steps=[
    ['Teacher builds the paper','Pick questions from the question bank, set marks, a time limit and an exam window.'],
    ['Admin sets up classes','Students belong to a class. An exam is assigned to classes, nobody else can open it.'],
    ['Student sits the exam','The server keeps the deadline. Refresh the page and the clock keeps its place.'],
    ['Objective answers are marked instantly','Multiple choice and true / false are checked the moment the exam is submitted.'],
    ['Teacher marks written answers','Short answers wait in a queue until the examiner awards marks. Then the result is final.']
]
const Landing=()=>{
    const {user}=useAuth()
    return (
        <div className="min-h-screen">
            <header className="border-b border-ink">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
                    <p className="font-display text-2xl font-bold">Grade<span className="text-brand">X</span></p>
                    <div className="flex items-center gap-3">
                        {user ? (
                            <Link to={'/'+user.role} className="btn btn-primary btn-small">Open dashboard</Link>
                        ) : (
                            <>
                                <Link to="/login" className="text-sm font-semibold hover:underline">Sign in</Link>
                                <Link to="/register" className="btn btn-small">Create account</Link>
                            </>
                        )}
                    </div>
                </div>
            </header>
            <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-20 grid md:grid-cols-12 gap-10">
                <div className="md:col-span-7">
                    <p className="text-xs font-semibold uppercase tracking-widest text-brand">Online examination platform</p>
                    <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.05] mt-4">
                        Timed exams that survive a page refresh.
                    </h1>
                    <p className="text-lg text-muted mt-6 max-w-xl">
                        GradeX runs the whole exam cycle for a college class: question bank, scheduling, a server-timed exam screen, automatic marking and a queue for written answers.
                    </p>
                    <div className="flex gap-3 mt-8">
                        <Link to="/register" className="btn btn-primary">Create an account</Link>
                        <Link to="/login" className="btn">Sign in</Link>
                    </div>
                </div>
                <div className="md:col-span-5">
                    <div className="panel">
                        <div className="flex items-center justify-between border-b border-ink px-4 py-2">
                            <span className="text-sm font-semibold">MongoDB Unit Test</span>
                            <span className="font-mono text-lg font-bold text-brand">24:18</span>
                        </div>
                        <div className="p-4">
                            <p className="text-xs text-muted uppercase tracking-wider">Question 3 of 6 - 2 marks</p>
                            <p className="font-display text-lg font-semibold mt-2">Which MongoDB method inserts one document?</p>
                            <div className="mt-4 space-y-2 text-sm">
                                <div className="border border-line px-3 py-2">insertOne</div>
                                <div className="border border-ink bg-white px-3 py-2 font-semibold">addOne</div>
                                <div className="border border-line px-3 py-2">push</div>
                                <div className="border border-line px-3 py-2">createOne</div>
                            </div>
                            <div className="flex gap-1.5 mt-5">
                                {[1,2,3,4,5,6].map((number)=>(
                                    <span key={number} className={'w-7 h-7 text-xs font-mono flex items-center justify-center border '+(number<3?'bg-ink text-paper border-ink':number===3?'border-brand text-brand font-bold':'border-line text-muted')}>
                                        {number}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                    <p className="text-xs text-muted mt-2">The live exam screen: server deadline, question palette, answers saved as you go.</p>
                </div>
            </section>
            <section className="border-t border-ink">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
                    <h2 className="section-title">How one exam runs</h2>
                    <ol className="mt-6">
                        {steps.map((step,index)=>(
                            <li key={step[0]} className="grid grid-cols-12 gap-4 border-t border-line py-4">
                                <span className="col-span-2 sm:col-span-1 font-mono text-sm text-brand">0{index+1}</span>
                                <span className="col-span-10 sm:col-span-4 font-semibold">{step[0]}</span>
                                <span className="col-span-12 sm:col-span-7 text-muted text-sm">{step[1]}</span>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>
            <footer className="border-t border-line">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 text-xs text-muted">
                    GradeX - capstone project, online examination and assessment platform.
                </div>
            </footer>
        </div>
    )
}
export default Landing
