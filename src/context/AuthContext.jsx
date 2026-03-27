/**
 * src/context/AuthContext.jsx
 * Provides auth state (user, token, loading) across the app
 * Handles register, login, logout and auto-checking token on load
 */
import React, { createContext, useState, useEffect, useCallback } from "react";
import API from "../api/axios";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // true until initial token check completes

    // ── Check token validity on app load ──
    useEffect(() => {
        const token = localStorage.getItem("keeper_token");
        if (!token) {
            setLoading(false);
            return;
        }
        API.get("/auth/me")
            .then((res) => {
                setUser(res.data.data.user);
            })
            .catch(() => {
                localStorage.removeItem("keeper_token");
                setUser(null);
            })
            .finally(() => setLoading(false));
    }, []);

    // ── Register ──
    const register = useCallback(async (name, email, password) => {
        const res = await API.post("/auth/register", { name, email, password });
        const { token, user: userData } = res.data.data;
        localStorage.setItem("keeper_token", token);
        setUser(userData);
        return userData;
    }, []);

    // ── Login ──
    const login = useCallback(async (email, password) => {
        const res = await API.post("/auth/login", { email, password });
        const { token, user: userData } = res.data.data;
        localStorage.setItem("keeper_token", token);
        setUser(userData);
        return userData;
    }, []);

    // ── Logout ──
    const logout = useCallback(() => {
        localStorage.removeItem("keeper_token");
        setUser(null);
    }, []);

    const value = { user, loading, register, login, logout, isAuthenticated: !!user };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
