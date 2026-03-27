/**
 * src/api/axios.js
 * Centralized Axios instance with JWT auto-attach and 401 handling
 */
import axios from "axios";

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
    headers: { "Content-Type": "application/json" },
    timeout: 10000,
});

// ── Request interceptor: attach JWT from localStorage ──
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("keeper_token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// ── Response interceptor: auto-logout on 401 ──
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem("keeper_token");
            // Redirect to login if not already there
            if (window.location.pathname !== "/login") {
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);

export default API;


// 🧾 Simple Summary
// 👉 This file:
// Creates a custom Axios client
// Adds JWT token automatically
// Logs out user if token is invalid
