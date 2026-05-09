import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, requireAdmin = false }) => {
    const { user, loading } = useAuth();
    if (loading)
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-[#00FF41] border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs font-mono text-[#00FF41] uppercase tracking-widest">Authenticating...</p>
                </div>
            </div>
        );
    if (!user) return <Navigate to="/login" replace />;
    if (requireAdmin && user.role !== "admin") return <Navigate to="/dashboard" replace />;
    return children;
};

export default ProtectedRoute;
