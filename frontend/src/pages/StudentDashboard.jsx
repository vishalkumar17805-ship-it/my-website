import React, { useEffect, useState } from "react";
import { BookOpen, Calendar, CheckCircle2, XCircle, Clock } from "lucide-react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";

const StudentDashboard = () => {
    const { user } = useAuth();
    const [enrollments, setEnrollments] = useState([]);
    const [attendance, setAttendance] = useState([]);

    useEffect(() => {
        api.get("/enrollments/me").then((r) => setEnrollments(r.data)).catch(() => {});
        api.get("/attendance/me").then((r) => setAttendance(r.data)).catch(() => {});
    }, []);

    const presentCount = attendance.filter((a) => a.status === "present").length;
    const total = attendance.length;
    const pct = total ? Math.round((presentCount / total) * 100) : 0;

    const statusColor = (s) => s === "present" ? "text-[#00FF41]" : s === "absent" ? "text-[#FF003C]" : "text-[#FFB000]";
    const StatusIcon = ({ s }) => s === "present" ? <CheckCircle2 className="w-4 h-4" /> : s === "absent" ? <XCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />;

    return (
        <div className="max-w-7xl mx-auto px-6 py-10" data-testid="student-dashboard">
            <div className="mb-8">
                <div className="text-[#00FF41] font-mono text-xs uppercase tracking-widest mb-1">// student.dashboard</div>
                <h1 className="font-orbitron text-3xl sm:text-4xl text-white">Hello, <span className="neon-text-green">{user?.name}</span></h1>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mb-8">
                <div className="cyber-card p-5">
                    <BookOpen className="w-6 h-6 text-[#00FF41] mb-2" />
                    <div className="font-orbitron text-3xl text-white">{enrollments.length}</div>
                    <div className="text-xs text-gray-500 font-mono uppercase tracking-widest">Enrolled Courses</div>
                </div>
                <div className="cyber-card p-5">
                    <Calendar className="w-6 h-6 text-[#00F0FF] mb-2" />
                    <div className="font-orbitron text-3xl text-white">{total}</div>
                    <div className="text-xs text-gray-500 font-mono uppercase tracking-widest">Total Sessions</div>
                </div>
                <div className="cyber-card p-5">
                    <CheckCircle2 className="w-6 h-6 text-[#00FF41] mb-2" />
                    <div className="font-orbitron text-3xl neon-text-green">{pct}%</div>
                    <div className="text-xs text-gray-500 font-mono uppercase tracking-widest">Attendance Rate</div>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                <div className="cyber-card p-6">
                    <h2 className="font-rajdhani uppercase tracking-widest text-[#00F0FF] text-sm mb-4">My Courses</h2>
                    {enrollments.length === 0 ? (
                        <p className="text-gray-500 text-sm font-mono">No enrollments yet. Browse <a href="/courses" className="text-[#00FF41]">courses</a>.</p>
                    ) : (
                        <ul className="space-y-3">
                            {enrollments.map((e) => (
                                <li key={e.id} className="border-l-2 border-[#00FF41] pl-3 py-1">
                                    <div className="font-rajdhani font-bold text-white">{e.course?.title}</div>
                                    <div className="text-xs text-gray-500 font-mono">{e.method} &middot; {new Date(e.created_at).toLocaleDateString()}</div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                <div className="cyber-card p-6">
                    <h2 className="font-rajdhani uppercase tracking-widest text-[#00F0FF] text-sm mb-4">Attendance Log</h2>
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
        </div>
    );
};

export default StudentDashboard;
