import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useT } from "../lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";
import { Menu, X, Shield, LogOut } from "lucide-react";

const Navbar = () => {
    const [open, setOpen] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const t = useT();

    const links = [
        { to: "/", label: t("nav_home") },
        { to: "/about", label: t("nav_about") },
        { to: "/courses", label: t("nav_courses") },
        { to: "/services", label: t("nav_services") },
        { to: "/blog", label: t("nav_blog") },
        { to: "/contact", label: t("nav_contact") },
    ];

    const handleLogout = async () => {
        await logout();
        navigate("/");
    };

    return (
        <header
            className="sticky top-0 z-40 backdrop-blur-xl bg-black/60 border-b border-white/10"
            data-testid="site-navbar"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 group" data-testid="nav-logo">
                    <Shield className="w-6 h-6 text-[#00FF41] group-hover:drop-shadow-[0_0_8px_rgba(0,255,65,0.8)] transition" />
                    <span className="font-orbitron font-bold text-sm sm:text-base tracking-wider">
                        <span className="text-white">CYBER</span>
                        <span className="text-[#00FF41]"> VISHAL</span>
                    </span>
                </Link>

                <nav className="hidden md:flex items-center gap-1">
                    {links.map((l) => (
                        <NavLink
                            key={l.to}
                            to={l.to}
                            end={l.to === "/"}
                            data-testid={`nav-link-${l.to.replace('/', '') || 'home'}`}
                            className={({ isActive }) =>
                                `px-3 py-2 text-xs uppercase tracking-widest font-rajdhani font-semibold transition ${
                                    isActive
                                        ? "text-[#00FF41]"
                                        : "text-gray-400 hover:text-white"
                                }`
                            }
                        >
                            {l.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="hidden md:flex items-center gap-3">
                    <LanguageSwitcher />
                    {user ? (
                        <>
                            <Link
                                to={user.role === "admin" ? "/admin" : "/dashboard"}
                                className="text-xs uppercase tracking-widest font-rajdhani font-semibold text-[#00F0FF] hover:text-white transition"
                                data-testid="nav-dashboard-link"
                            >
                                {user.role === "admin" ? t("nav_admin") : t("nav_dashboard")}
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-1 text-xs uppercase tracking-widest font-rajdhani font-semibold text-gray-400 hover:text-[#FF003C] transition"
                                data-testid="nav-logout-btn"
                            >
                                <LogOut className="w-4 h-4" /> {t("nav_logout")}
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-xs uppercase tracking-widest font-rajdhani font-semibold text-gray-400 hover:text-white" data-testid="nav-login-link">{t("nav_login")}</Link>
                            <Link to="/register" className="btn-cyber text-xs" data-testid="nav-register-link">
                                {t("nav_register")}
                            </Link>
                        </>
                    )}
                </div>

                <button
                    className="md:hidden text-white"
                    onClick={() => setOpen(!open)}
                    data-testid="mobile-menu-toggle"
                >
                    {open ? <X /> : <Menu />}
                </button>
            </div>

            {open && (
                <div className="md:hidden border-t border-white/10 bg-black/90 px-4 py-4 space-y-2">
                    {links.map((l) => (
                        <NavLink
                            key={l.to}
                            to={l.to}
                            end={l.to === "/"}
                            onClick={() => setOpen(false)}
                            className={({ isActive }) =>
                                `block py-2 text-sm uppercase tracking-widest font-rajdhani font-semibold ${
                                    isActive ? "text-[#00FF41]" : "text-gray-300"
                                }`
                            }
                            data-testid={`mobile-nav-${l.to.replace('/', '') || 'home'}`}
                        >
                            {l.label}
                        </NavLink>
                    ))}
                    <div className="pt-2"><LanguageSwitcher /></div>
                    <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
                        {user ? (
                            <>
                                <Link to={user.role === "admin" ? "/admin" : "/dashboard"} onClick={() => setOpen(false)} className="py-2 text-sm text-[#00F0FF] font-rajdhani font-semibold uppercase">
                                    {user.role === "admin" ? "Admin Panel" : "Dashboard"}
                                </Link>
                                <button onClick={handleLogout} className="text-left py-2 text-sm text-[#FF003C] font-rajdhani font-semibold uppercase">Logout</button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" onClick={() => setOpen(false)} className="py-2 text-sm text-gray-300 font-rajdhani font-semibold uppercase">Login</Link>
                                <Link to="/register" onClick={() => setOpen(false)} className="py-2 text-sm text-[#00FF41] font-rajdhani font-semibold uppercase">Register</Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
};

export default Navbar;
