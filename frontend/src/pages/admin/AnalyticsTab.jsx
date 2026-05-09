import React, { useEffect, useState } from "react";
import { Users, BookOpen, FileText, IndianRupee, DollarSign, MessageSquare, TrendingUp } from "lucide-react";
import api from "../../lib/api";

const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="cyber-card p-5">
        <Icon className={`w-6 h-6 mb-2 ${color}`} />
        <div className="font-orbitron text-3xl text-white">{value}</div>
        <div className="text-xs text-gray-500 font-mono uppercase tracking-widest">{label}</div>
    </div>
);

const AnalyticsTab = () => {
    const [data, setData] = useState(null);
    useEffect(() => { api.get("/admin/analytics").then((r) => setData(r.data)); }, []);
    if (!data) return <p className="font-mono text-[#00FF41]">Loading analytics...</p>;
    const t = data.totals;
    return (
        <div className="space-y-6" data-testid="analytics-tab">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard icon={Users} label="Students" value={t.students} color="text-[#00FF41]" />
                <StatCard icon={BookOpen} label="Enrollments" value={t.enrollments} color="text-[#00F0FF]" />
                <StatCard icon={IndianRupee} label="Revenue (INR)" value={`₹${t.revenue_inr.toLocaleString()}`} color="text-[#00FF41]" />
                <StatCard icon={DollarSign} label="Revenue (USD)" value={`$${t.revenue_usd}`} color="text-[#FFB000]" />
                <StatCard icon={BookOpen} label="Courses" value={t.courses} color="text-[#00F0FF]" />
                <StatCard icon={FileText} label="Blog Posts" value={t.blog_posts} color="text-[#00F0FF]" />
                <StatCard icon={MessageSquare} label="Contact Msgs" value={t.contacts} color="text-[#00F0FF]" />
                <StatCard icon={TrendingUp} label="Total Revenue" value={`₹${(t.revenue_inr + t.revenue_usd * 80).toLocaleString()}`} color="text-[#00FF41]" />
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                <div className="cyber-card p-5">
                    <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-3">Top Courses</h3>
                    {data.top_courses.length === 0 ? <p className="text-gray-500 text-xs font-mono">No data yet.</p> :
                    <ul className="space-y-2">
                        {data.top_courses.map((c, i) => (
                            <li key={i} className="flex justify-between border-l-2 border-[#00FF41] pl-3 py-1">
                                <span className="text-white text-sm">{c.title}</span>
                                <span className="text-[#00FF41] font-orbitron">{c.enrollments}</span>
                            </li>
                        ))}
                    </ul>}
                </div>
                <div className="cyber-card p-5">
                    <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-3">Recent Signups</h3>
                    {data.recent_signups.length === 0 ? <p className="text-gray-500 text-xs font-mono">None.</p> :
                    <ul className="space-y-2 text-xs">
                        {data.recent_signups.map((u, i) => (
                            <li key={i} className="border-l-2 border-[#00F0FF] pl-3 py-1">
                                <div className="text-white">{u.name}</div>
                                <div className="text-gray-500 font-mono">{u.email}</div>
                            </li>
                        ))}
                    </ul>}
                </div>
                <div className="cyber-card p-5">
                    <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-3">Recent Enrollments</h3>
                    {data.recent_enrollments.length === 0 ? <p className="text-gray-500 text-xs font-mono">None.</p> :
                    <ul className="space-y-2 text-xs">
                        {data.recent_enrollments.map((e, i) => (
                            <li key={i} className="border-l-2 border-[#00FF41] pl-3 py-1">
                                <div className="text-white">{e.student_name}</div>
                                <div className="text-gray-500 font-mono">{e.course_title}</div>
                                <div className="text-[#00FF41]">₹{e.amount}</div>
                            </li>
                        ))}
                    </ul>}
                </div>
            </div>
        </div>
    );
};

export default AnalyticsTab;
