import axios from "axios"
const api=axios.create({
    baseURL:import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
})
api.interceptors.request.use((config)=>{
    const token=localStorage.getItem('gradexToken')
    if(token){
        config.headers.Authorization='Bearer '+token
    }
    return config
})
const getError=(error)=>{
    if(error.response && error.response.data && error.response.data.message){
        return error.response.data.message
    }
    return 'could not reach the server, please try again'
}
export {getError}
export default api
