import axios from "axios";
import demoApi from "./demoStorage";

export const appMode = import.meta.env.VITE_APP_MODE === "demo" ? "demo" : "fullstack";

// Keep the existing Axios contract for full-stack mode. Demo mode never creates
// an Axios client, so it cannot accidentally send requests to a backend URL.
const api = appMode === "demo" ? demoApi : axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
    headers: { "Content-Type": "application/json" },
});

if (appMode === "fullstack") {
    api.interceptors.request.use((config) => {
        const token = localStorage.getItem("token");
        if (token) config.headers.Authorization = `Bearer ${token}`;
        return config;
    });

    api.interceptors.response.use(
        (response) => response,
        (error) => {
            const isLoginRequest = error.config?.url?.includes("/login");
            if (error.response?.status === 401 && localStorage.getItem("token") && !isLoginRequest) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                if (window.location.pathname !== "/login") window.location.href = "/login";
            }
            return Promise.reject(error);
        }
    );
}

export default api;
