import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { BookOpen, Calendar, CheckCircle2, XCircle, Clock, Wallet, Gift, Award, Video, Copy, ExternalLink } from "lucide-react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";

const StudentDashboard = () => {
    const { user, refresh } = useAuth();
    const [enrollments, setEnrollments] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [referrals, setReferrals] = useState({ code: "", wallet_credit: 0, referred_users: [], earnings: [], total_earned: 0 });
    const [certificates, setCertificates] = useState([]);
    const [liveClasses, setLiveClasses] = useState([]);

    useEffect(() => {
        api.get("/enrollments/me").then((r) => setEnrollments(r.data)).catch(() => {});
        api.get("/attendance/me").then((r) => setAttendance(r.data)).catch(() => {});
        api.get("/referrals/me").then((r) => setReferrals(r.data)).catch(() => {});
        api.get("/certificates/me").then((r) => setCertificates(r.data)).catch(() => {});
        api.get("/live-classes/me").then((r) => setLiveClasses(r.data)).catch(() => {});
        if (refresh) refresh();
        // eslint-disable-next-line
    }, []);

    const presentCount = attendance.filter((a) => a.status === "present").length;
    const total = attendance.length;
    const pct = total ? Math.round((presentCount / total) * 100) : 0;

    const statusColor = (s) => s === "present" ? "text-[#00FF41]" : s === "absent" ? "text-[#FF003C]" : "text-[#FFB000]";
    const StatusIcon = ({ s }) => s === "present" ? <CheckCircle2 className="w-4 h-4" /> : s === "absent" ? <XCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />;

    const copyCode = () => {
        navigator.clipboard.writeText(referrals.code || "");
        toast.success("Referral code copied!");
    };

    const upcoming = liveClasses.filter((c) => new Date(c.scheduled_at) > new Date());

    return (
        <div className="max-w-7xl mx-auto px-6 py-10" data-testid="student-dashboard">
            <div className="mb-8">
                <div className="text-[#00FF41] font-mono text-xs uppercase tracking-widest mb-1">// student.dashboard</div>
                <h1 className="font-orbitron text-3xl sm:text-4xl text-white">Hello, <span className="neon-text-green">{user?.name}</span></h1>
            </div>

            {/* Top stats + wallet + referral */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="cyber-card p-5">
                    <BookOpen className="w-6 h-6 text-[#00FF41] mb-2" />
                    <div className="font-orbitron text-3xl text-white">{enrollments.length}</div>
                    <div className="text-xs text-gray-500 font-mono uppercase tracking-widest">Enrolled</div>
                </div>
                <div className="cyber-card p-5">
                    <Calendar className="w-6 h-6 text-[#00F0FF] mb-2" />
                    <div className="font-orbitron text-3xl neon-text-green">{pct}%</div>
                    <div className="text-xs text-gray-500 font-mono uppercase tracking-widest">Attendance</div>
                </div>
                <div className="cyber-card p-5" data-testid="wallet-card">
                    <Wallet className="w-6 h-6 text-[#FFB000] mb-2" />
                    <div className="font-orbitron text-3xl text-white">₹{referrals.wallet_credit?.toFixed(0) || 0}</div>
                    <div className="text-xs text-gray-500 font-mono uppercase tracking-widest">Wallet Credit</div>
                </div>
                <div className="cyber-card p-5" data-testid="referral-card">
                    <div className="flex items-center justify-between mb-2">
                        <Gift className="w-6 h-6 text-[#00F0FF]" />
                        <button onClick={copyCode} className="text-xs text-[#00FF41] hover:text-white flex items-center gap-1" data-testid="copy-referral-btn">
                            <Copy className="w-3 h-3" /> Copy
                        </button>
                    </div>
                    <div className="font-orbitron text-2xl neon-text-cyan">{referrals.code || "—"}</div>
                    <div className="text-xs text-gray-500 font-mono uppercase tracking-widest">Referral Code</div>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6 mb-6">
                {/* My Courses */}
                <div className="cyber-card p-6">
                    <h2 className="font-rajdhani uppercase tracking-widest text-[#00F0FF] text-sm mb-4 flex items-center gap-2"><BookOpen className="w-4 h-4" /> My Courses</h2>
                    {enrollments.length === 0 ? (
                        <p className="text-gray-500 text-sm font-mono">No enrollments yet. Browse <Link to="/courses" className="text-[#00FF41]">courses</Link>.</p>
                    ) : (
                        <ul className="space-y-3">
                            {enrollments.map((e) => (
                                <li key={e.id} className="border-l-2 border-[#00FF41] pl-3 py-1 flex items-start justify-between gap-3">
                                    <div>
                                        <div className="font-rajdhani font-bold text-white">{e.course?.title}</div>
                                        <div className="text-xs text-gray-500 font-mono">{e.method} · {new Date(e.created_at).toLocaleDateString()}</div>
                                    </div>
                                    {e.completed && <span className="text-[10px] uppercase tracking-widest text-[#00FF41] font-mono border border-[#00FF41]/40 px-2 py-1">Completed</span>}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Attendance */}
                <div className="cyber-card p-6">
                    <h2 className="font-rajdhani uppercase tracking-widest text-[#00F0FF] text-sm mb-4 flex items-center gap-2"><Calendar className="w-4 h-4" /> Attendance Log</h2>
                    {attendance.length === 0 ? (
                        <p className="text-gray-500 text-sm font-mono">No records yet.</p>
                    ) : (
                        <table className="cyber-table">
                            <thead><tr><th>Date</th><th>Course</th><th>Status</th></tr></thead>
                            <tbody>
                                {attendance.map((a) => (
                                    <tr key={a.id}>
                                        <td className="font-mono">{a.date}</td>
                                        <td>{a.course_title}</td>
                                        <td className={`flex items-center gap-1 ${statusColor(a.status)}`}><StatusIcon s={a.status} /> {a.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6 mb-6">
                {/* Certificates */}
                <div className="cyber-card p-6">
                    <h2 className="font-rajdhani uppercase tracking-widest text-[#00F0FF] text-sm mb-4 flex items-center gap-2"><Award className="w-4 h-4" /> Certificates</h2>
                    {certificates.length === 0 ? (
                        <p className="text-gray-500 text-sm font-mono">Reach 80% attendance to earn certificates.</p>
                    ) : (
                        <ul className="space-y-3">
                            {certificates.map((c) => (
                                <li key={c.certificate_id} className="border-l-2 border-[#00FF41] pl-3 flex justify-between items-center">
                                    <div>
                                        <div className="font-rajdhani font-bold text-white">{c.course_title}</div>
                                        <div className="text-[10px] font-mono text-gray-500">CERT.ID: {c.certificate_id}</div>
                                    </div>
                                    <Link to={`/certificates/${c.certificate_id}`} className="text-xs uppercase tracking-widest text-[#00FF41] hover:text-white" data-testid={`view-cert-${c.certificate_id}`}>View &rarr;</Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Live Classes */}
                <div className="cyber-card p-6">
                    <h2 className="font-rajdhani uppercase tracking-widest text-[#00F0FF] text-sm mb-4 flex items-center gap-2"><Video className="w-4 h-4" /> Upcoming Live Classes</h2>
                    {upcoming.length === 0 ? (
                        <p className="text-gray-500 text-sm font-mono">No classes scheduled.</p>
                    ) : (
                        <ul className="space-y-3">
                            {upcoming.map((c) => (
                                <li key={c.id} className="border-l-2 border-[#00F0FF] pl-3 py-1 flex justify-between items-start gap-3">
                                    <div>
                                        <div className="font-rajdhani font-bold text-white">{c.title}</div>
                                        <div className="text-xs text-gray-500 font-mono">{c.course_title} · {new Date(c.scheduled_at).toLocaleString()} · {c.duration_min}m</div>
                                    </div>
                                    {c.join_url && (
                                        <a href={c.join_url} target="_blank" rel="noopener noreferrer" className="text-xs text-[#00FF41] flex items-center gap-1" data-testid={`join-class-${c.id}`}>
                                            <ExternalLink className="w-3 h-3" /> Join
                                        </a>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            {/* Referral details */}
            <div className="cyber-card p-6">
                <h2 className="font-rajdhani uppercase tracking-widest text-[#00F0FF] text-sm mb-2 flex items-center gap-2"><Gift className="w-4 h-4" /> Referral Program</h2>
                <p className="text-sm text-gray-400 mb-4">Share your code <span className="text-[#00FF41] font-bold">{referrals.code}</span> — you earn 10% back into your wallet on every successful enrollment. Total earned: <span className="text-[#00FF41] font-bold">₹{referrals.total_earned}</span></p>
                {referrals.referred_users.length > 0 && (
                    <table className="cyber-table">
                        <thead><tr><th>Referred Friend</th><th>Joined</th></tr></thead>
                        <tbody>
                            {referrals.referred_users.map((u, i) => (
                                <tr key={i}>
                                    <td>{u.name} <span className="text-gray-500 text-xs">{u.email}</span></td>
                                    <td className="font-mono text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;
