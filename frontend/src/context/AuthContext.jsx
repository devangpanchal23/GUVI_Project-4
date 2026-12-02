/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";
import { appMode } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    // Read the saved session once so a refresh does not log the user out.
    const [token, setToken] = useState(() => {
        try {
            const key = appMode === "demo" ? "guvi-project-04:demo:session:v1" : "token";
            const saved = localStorage.getItem(key);
            return appMode === "demo" ? JSON.parse(saved || "null")?.token || null : saved || null;
        } catch { return null; }
    });
    const [user, setUser] = useState(() => {
        try {
            const savedUser = appMode === "demo"
                ? JSON.parse(localStorage.getItem("guvi-project-04:demo:session:v1") || "null")?.user
                : JSON.parse(localStorage.getItem("user") || "null");
            return savedUser || null;
        } catch {
            return null;
        }
    });

    const login = (authToken, authUser) => {
        if (!authToken) return;
        if (appMode === "fullstack") localStorage.setItem("token", authToken);
        if (authUser) {
            if (appMode === "fullstack") localStorage.setItem("user", JSON.stringify(authUser));
            setUser(authUser);
        } else {
            setUser(null);
        }
        setToken(authToken);
    };

    const logout = () => {
        if (appMode === "demo") localStorage.removeItem("guvi-project-04:demo:session:v1");
        else {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
        }
        setToken(null);
        setUser(null);
    };

    const isAuthenticated = Boolean(token);

    return (
        <AuthContext.Provider value={{ token, user, isAuthenticated, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
