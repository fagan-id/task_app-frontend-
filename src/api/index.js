//import axios
import axios from "axios";

const api = axios.create({
  //set default endpoint API
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  withCredentials: false, // send cookies (for Sanctum)
  headers: {"X-Requested-With": "XMLHttpRequest"},
});

export default api;
