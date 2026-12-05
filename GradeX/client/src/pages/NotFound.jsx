import {Link} from "react-router-dom"
const NotFound=()=>{
    return (
        <div className="min-h-screen flex items-center px-6">
            <div className="max-w-md">
                <p className="font-mono text-sm text-brand">404</p>
                <h1 className="page-title mt-1">This page is not on the paper.</h1>
                <p className="text-muted mt-2">The address you opened does not exist or was moved. Go back to the start and pick your way again.</p>
                <Link to="/" className="btn btn-primary mt-5">Back to GradeX</Link>
            </div>
        </div>
    )
}
export default NotFound
