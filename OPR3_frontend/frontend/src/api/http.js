import axios from "axios";

const http = axios.create({
    baseURL: "http://localhost:8080",
    headers: {
        "Content-Type": "application/json",
    },
});

// ===== Request: přidá Bearer token automaticky =====
http.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// ===== Response: centrální řešení 401/403 =====
http.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;

        // 401 = token expiroval / neplatný -> logout + redirect
        if (status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("role");
            localStorage.removeItem("username");
            window.location.href = "/login";
            return Promise.reject(error);
        }

        // 403 = zakázáno (role) -> jen propadnout, ať stránka ukáže error alert
        return Promise.reject(error);
    }
);

export default http;
