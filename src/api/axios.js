import axios from 'axios';
import { toast } from 'react-toastify';
import { getToken, setToken } from './tokenProvider';
import { clearAuthStorage } from '../utils/auth';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/v1/api",
    headers: { "Content-Type": "application/json" },
    withCredentials: true, // Sends cookies automatically for refresh flows
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

// ✅ get role from JWT safely
function getRoleFromToken() {
    const token = getToken();
    if (!token) return null;
    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return payload?.role ?? null;
    } catch {
        return null;
    }
}

// ✅ Request Interceptor: Attach Token + Block /admin/** if not ADMIN
api.interceptors.request.use(
    (config) => {
        const token = getToken();

        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        if (config.data instanceof FormData) {
            delete config.headers['Content-Type'];
        }

        // ✅ HARD BLOCK admin endpoints for non-admin tokens
        const url = config.url || "";
        const isAdminEndpoint = url.startsWith("/admin") || url.includes("/admin/");

        if (isAdminEndpoint) {
            const role = getRoleFromToken();
            const normalizedRole = role?.toUpperCase();
            const isAdmin = normalizedRole === "ADMIN" || normalizedRole === "ROLE_ADMIN";

            if (!isAdmin) {
                const err = new Error("Admin access required");
                err.isForbidden = true;
                err.code = "NOT_ADMIN";
                throw err;
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Handle Auth Failures + Global Alerts
api.interceptors.response.use(
    (response) => {
        const method = response.config.method?.toUpperCase();
        if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
            const url = response.config.url || "";
            const data = response.data;

            // Specialized Auth Messages (Login/Register don't have named entities often)
            if (url.includes("/auth/login")) {
                toast.success("Welcome back! Login successful.");
            } else if (url.includes("/auth/register")) {
                toast.success("Success! Your account is ready.");
            }
        }
        return response;
    },
    (error) => {
        // If we blocked it ourselves, just throw it
        if (error?.isForbidden || error?.code === "NOT_ADMIN") {
            toast.error("Oops! You don't have permission to do that.");
            return Promise.reject(error);
        }

        const originalRequest = error.config;
        const { response } = error;

        // Handle specific error cases with human-friendly language
        if (response && response.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise(function(resolve, reject) {
                    failedQueue.push({ resolve, reject });
                }).then(token => {
                    originalRequest.headers['Authorization'] = 'Bearer ' + token;
                    return api(originalRequest);
                }).catch(err => {
                    return Promise.reject(err);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/v1/api";

            return new Promise(function (resolve, reject) {
                axios.post(baseURL + '/auth/refresh', {}, {
                    withCredentials: true // send http-only cookie
                })
                .then(({ data }) => {
                    const { token } = data;
                    setToken(token); // Update in-memory token
                    api.defaults.headers.common['Authorization'] = 'Bearer ' + token;
                    originalRequest.headers['Authorization'] = 'Bearer ' + token;
                    processQueue(null, token);
                    resolve(api(originalRequest));
                })
                .catch((err) => {
                    processQueue(err, null);
                    if (!window.location.pathname.includes('/login')) {
                        clearAuthStorage();
                        toast.error("Your session has expired. Let's get you logged back in.");
                        window.location.href = '/login';
                    }
                    reject(err);
                })
                .finally(() => {
                    isRefreshing = false;
                });
            });
        }
        else if (response && response.status === 401) {
            if (!window.location.pathname.includes('/login')) {
                clearAuthStorage();
                window.location.href = '/login';
            }
        }
        else if (response && response.status === 429) {
            // Bucket4j Rate Limit Hit
            let message = "Too many requests. Please wait and try again.";
            
            // Backend sends simple text message in rate limit
            if (response.data && typeof response.data === 'string') {
                message = response.data;
            } else if (response.data?.message) {
                message = response.data.message;
            }

            // Return custom structured error to be caught by specific components
            const rateLimitError = new Error(message);
            rateLimitError.isRateLimit = true;
            rateLimitError.status = 429;
            rateLimitError.response = response;

            // Optional: Still toast globally if the component doesn't catch it
            // (Handled by checking if component has caught it... for now we just throw)
            return Promise.reject(rateLimitError);
        }
        else if (response && response.status === 403) {
            error.isForbidden = true;
            error.message = "Admin access required";
            toast.warning("Oops! You don't have permission to do that.");
        }
        else if (!response) {
            // Network/Timeout issues
            toast.error("Connection issues. Please check your internet and try again.");
        }
        else {
            // ✅ Global Human-Friendly Error Alert
            let message = response?.data?.message || "";

            // Map technical strings to human-friendly versions
            const techMap = {
                "bad credentials": "Login failed. Please check your email and password.",
                "user not found": "Account not found. Please register if you're new!",
                "access denied": "You don't have permission to perform this action.",
                "duplicate key": "This record already exists in our system.",
                "internal server error": "Something went wrong on our end. We're on it!"
            };

            const lowerMsg = message.toLowerCase();
            for (const [tech, human] of Object.entries(techMap)) {
                if (lowerMsg.includes(tech)) {
                    message = human;
                    break;
                }
            }

            if (!message || message.length < 3) {
                message = "Something went wrong on our end. Please try again in a bit.";
            }

            toast.error(message);
        }

        return Promise.reject(error);
    }
);

export default api;