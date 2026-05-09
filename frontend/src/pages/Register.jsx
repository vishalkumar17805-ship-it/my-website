import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { formatApiError } from "../lib/api";

const Register = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", referred_by: "" });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const ref = params.get("ref");
        if (ref) setForm((f) => ({ ...f, referred_by: ref.toUpperCase() }));
    }, [params]);

    const submit = async (e) => {
        e.preventDefault();
        if (form.password.length < 6) {
            toast.error("Password must be at least 6 characters");
            return;
        }
        setLoading(true);
        try {
            await register(form);
            toast.success("Account created!");
            navigate("/dashboard");
        } catch (err) {
            toast.error(formatApiError(err.response?.data?.detail) || "Registration failed");
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-6 py-12 grid-pattern" data-testid="register-page">
            <div className="w-full max-w-md cyber-card p-8 scanline-bg">
                <div className="flex items-center gap-2 mb-6">
                    <UserPlus className="w-5 h-5 text-[#00F0FF]" />
                    <span className="font-mono text-xs uppercase tracking-widest text-[#00F0FF]">&gt; auth.register</span>
                </div>
                <h1 className="font-orbitron text-3xl text-white mb-6">Create Account</h1>
                <form onSubmit={submit} className="space-y-4">
                    <input required placeholder="Full Name" className="cyber-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="register-name-input" />
                    <input required type="email" placeholder="Email" className="cyber-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="register-email-input" />
                    <input placeholder="Phone (optional)" className="cyber-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} data-testid="register-phone-input" />
                    <input required type="password" placeholder="Password (min 6 chars)" className="cyber-input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} data-testid="register-password-input" />
                    <input placeholder="Referral code (optional)" className="cyber-input uppercase" value={form.referred_by} onChange={(e) => setForm({ ...form, referred_by: e.target.value.toUpperCase() })} data-testid="register-referral-input" />
                    <button disabled={loading} className="btn-cyber btn-cyber-cyan w-full justify-center" type="submit" data-testid="register-submit-btn">
                        {loading ? "Creating..." : "Initialize Account"}
                    </button>
                </form>
                <p className="text-xs text-gray-500 mt-6 font-mono text-center">
                    Already enrolled? <Link to="/login" className="text-[#00FF41] hover:underline" data-testid="register-goto-login">Login</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
