import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Terminal } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { formatApiError } from "../lib/api";

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const u = await login(form.email, form.password);
            toast.success(`Welcome, ${u.name}`);
            navigate(u.role === "admin" ? "/admin" : "/dashboard");
        } catch (err) {
            toast.error(formatApiError(err.response?.data?.detail) || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-6 py-12 grid-pattern" data-testid="login-page">
            <div className="w-full max-w-md cyber-card p-8 scanline-bg">
                <div className="flex items-center gap-2 mb-6">
                    <Terminal className="w-5 h-5 text-[#00FF41]" />
                    <span className="font-mono text-xs uppercase tracking-widest text-[#00FF41]">&gt; auth.login</span>
                </div>
                <h1 className="font-orbitron text-3xl text-white mb-6">Login</h1>
                <form onSubmit={submit} className="space-y-4">
                    <input required type="email" placeholder="Email" className="cyber-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="login-email-input" />
                    <input required type="password" placeholder="Password" className="cyber-input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} data-testid="login-password-input" />
                    <button disabled={loading} className="btn-cyber w-full justify-center" type="submit" data-testid="login-submit-btn">
                        {loading ? "Authenticating..." : "Access System"}
                    </button>
                </form>
                <p className="text-xs text-gray-500 mt-6 font-mono text-center">
                    No account? <Link to="/register" className="text-[#00FF41] hover:underline" data-testid="login-goto-register">Register</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
