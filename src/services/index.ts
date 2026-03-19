import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api",
    headers: {
        "Content-Type": "application/json",
    },
})

// TODO : Add interceptors for request and response to handle auth tokens, errors, etc.

export default {
    raw: api, 
    modules: {}
}