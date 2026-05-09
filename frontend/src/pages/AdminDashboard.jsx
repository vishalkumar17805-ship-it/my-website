import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Users, BookOpen, FileText, Mail, Calendar, Tag, Video, BarChart3, Wallet } from "lucide-react";
import api, { formatApiError } from "../lib/api";
import CouponsTab from "./admin/CouponsTab";
import LiveClassesTab from "./admin/LiveClassesTab";
import AnalyticsTab from "./admin/AnalyticsTab";
import CryptoTab from "./admin/CryptoTab";

const TABS = [
    { key: "analytics", label: "Analytics", icon: BarChart3 },
    { key: "courses", label: "Courses", icon: BookOpen },
    { key: "blog", label: "Blog", icon: FileText },
    { key: "students", label: "Students", icon: Users },
    { key: "attendance", label: "Attendance", icon: Calendar },
    { key: "live-classes", label: "Live Classes", icon: Video },
    { key: "coupons", label: "Coupons", icon: Tag },
    { key: "crypto", label: "Crypto", icon: Wallet },
    { key: "contacts", label: "Messages", icon: Mail },
];

const emptyCourse = { title: "", slug: "", description: "", long_description: "", price_inr: 0, price_usd: 0, duration: "", level: "Beginner", image_url: "", topics: [], published: true };
const emptyBlog = { title: "", slug: "", excerpt: "", content: "", cover_image: "", author: "Cyber Vishal", published: true };

const AdminDashboard = () => {
    const [tab, setTab] = useState("analytics");

    return (
        <div className="max-w-7xl mx-auto px-6 py-10" data-testid="admin-dashboard">
            <div className="mb-6">
                <div className="text-[#00FF41] font-mono text-xs uppercase tracking-widest mb-1">// admin.panel</div>
                <h1 className="font-orbitron text-3xl sm:text-4xl text-white">Control <span className="neon-text-cyan">Room</span></h1>
            </div>
            <div className="flex gap-1 border-b border-white/10 mb-6 overflow-x-auto">
                {TABS.map((t) => (
                    <button
                        key={t.key}
                        onClick={() => setTab(t.key)}
                        data-testid={`admin-tab-${t.key}`}
                        className={`px-4 py-2 text-xs uppercase tracking-widest font-rajdhani font-semibold flex items-center gap-2 border-b-2 transition ${
                            tab === t.key
                                ? "border-[#00FF41] text-[#00FF41]"
                                : "border-transparent text-gray-500 hover:text-white"
                        }`}
                    >
                        <t.icon className="w-4 h-4" /> {t.label}
                    </button>
                ))}
            </div>

            {tab === "analytics" && <AnalyticsTab />}
            {tab === "courses" && <CoursesTab />}
            {tab === "blog" && <BlogTab />}
            {tab === "students" && <StudentsTab />}
            {tab === "attendance" && <AttendanceTab />}
            {tab === "live-classes" && <LiveClassesTab />}
            {tab === "coupons" && <CouponsTab />}
            {tab === "crypto" && <CryptoTab />}
            {tab === "contacts" && <ContactsTab />}
        </div>
    );
};

const CoursesTab = () => {
    const [courses, setCourses] = useState([]);
    const [form, setForm] = useState(emptyCourse);
    const load = () => api.get("/admin/courses").then((r) => setCourses(r.data));
    useEffect(() => { load(); }, []);

    const submit = async (e) => {
        e.preventDefault();
        try {
            await api.post("/admin/courses", {
                ...form,
                price_inr: parseFloat(form.price_inr),
                price_usd: parseFloat(form.price_usd),
                topics: typeof form.topics === "string" ? form.topics.split(",").map((s) => s.trim()).filter(Boolean) : form.topics,
            });
            toast.success("Course created");
            setForm(emptyCourse);
            load();
        } catch (err) {
            toast.error(formatApiError(err.response?.data?.detail));
        }
    };
    const remove = async (id) => {
        if (!window.confirm("Delete this course?")) return;
        await api.delete(`/admin/courses/${id}`);
        toast.success("Deleted");
        load();
    };

    return (
        <div className="grid lg:grid-cols-3 gap-6">
            <form onSubmit={submit} className="cyber-card p-5 space-y-3" data-testid="admin-course-form">
                <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-2">New Course</h3>
                <input required placeholder="Title" className="cyber-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} data-testid="course-title-input" />
                <input required placeholder="slug-url" className="cyber-input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} data-testid="course-slug-input" />
                <textarea required placeholder="Short description" rows={2} className="cyber-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                <textarea placeholder="Long description" rows={3} className="cyber-input" value={form.long_description} onChange={(e) => setForm({ ...form, long_description: e.target.value })} />
                <div className="grid grid-cols-2 gap-2">
                    <input required type="number" step="0.01" placeholder="Price INR" className="cyber-input" value={form.price_inr} onChange={(e) => setForm({ ...form, price_inr: e.target.value })} />
                    <input required type="number" step="0.01" placeholder="Price USD" className="cyber-input" value={form.price_usd} onChange={(e) => setForm({ ...form, price_usd: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <input placeholder="Duration (e.g. 8 weeks)" className="cyber-input" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
                    <select className="cyber-input" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                        <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
                    </select>
                </div>
                <input placeholder="Image URL" className="cyber-input" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
                <input placeholder="Topics (comma separated)" className="cyber-input" value={form.topics} onChange={(e) => setForm({ ...form, topics: e.target.value })} />
                <button className="btn-cyber w-full justify-center" type="submit" data-testid="course-create-btn"><Plus className="w-4 h-4" /> Create</button>
            </form>
            <div className="lg:col-span-2 cyber-card p-5">
                <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-3">All Courses ({courses.length})</h3>
                <table className="cyber-table">
                    <thead><tr><th>Title</th><th>Level</th><th>Price</th><th>Duration</th><th></th></tr></thead>
                    <tbody>
                        {courses.map((c) => (
                            <tr key={c.id} data-testid={`admin-course-row-${c.slug}`}>
                                <td className="text-white">{c.title}</td>
                                <td>{c.level}</td>
                                <td>₹{c.price_inr}</td>
                                <td>{c.duration}</td>
                                <td><button onClick={() => remove(c.id)} className="text-[#FF003C] hover:text-red-400" data-testid={`delete-course-${c.slug}`}><Trash2 className="w-4 h-4" /></button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const BlogTab = () => {
    const [posts, setPosts] = useState([]);
    const [form, setForm] = useState(emptyBlog);
    const load = () => api.get("/admin/blog").then((r) => setPosts(r.data));
    useEffect(() => { load(); }, []);
    const submit = async (e) => {
        e.preventDefault();
        try {
            await api.post("/admin/blog", form);
            toast.success("Post created");
            setForm(emptyBlog);
            load();
        } catch (err) { toast.error(formatApiError(err.response?.data?.detail)); }
    };
    const remove = async (id) => {
        if (!window.confirm("Delete?")) return;
        await api.delete(`/admin/blog/${id}`);
        load();
    };
    return (
        <div className="grid lg:grid-cols-3 gap-6">
            <form onSubmit={submit} className="cyber-card p-5 space-y-3" data-testid="admin-blog-form">
                <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-2">New Post</h3>
                <input required placeholder="Title" className="cyber-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <input required placeholder="slug-url" className="cyber-input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
                <textarea required placeholder="Excerpt" rows={2} className="cyber-input" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
                <textarea required placeholder="HTML content" rows={6} className="cyber-input" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
                <input placeholder="Cover image URL" className="cyber-input" value={form.cover_image} onChange={(e) => setForm({ ...form, cover_image: e.target.value })} />
                <input placeholder="Author" className="cyber-input" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
                <button className="btn-cyber w-full justify-center" type="submit" data-testid="blog-create-btn"><Plus className="w-4 h-4" /> Publish</button>
            </form>
            <div className="lg:col-span-2 cyber-card p-5">
                <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-3">All Posts ({posts.length})</h3>
                <table className="cyber-table">
                    <thead><tr><th>Title</th><th>Author</th><th>Created</th><th></th></tr></thead>
                    <tbody>
                        {posts.map((p) => (
                            <tr key={p.id}>
                                <td className="text-white">{p.title}</td>
                                <td>{p.author}</td>
                                <td className="font-mono text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
                                <td><button onClick={() => remove(p.id)} className="text-[#FF003C]"><Trash2 className="w-4 h-4" /></button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const StudentsTab = () => {
    const [students, setStudents] = useState([]);
    useEffect(() => { api.get("/admin/students").then((r) => setStudents(r.data)); }, []);
    return (
        <div className="cyber-card p-5">
            <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-3">Students ({students.length})</h3>
            <table className="cyber-table">
                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th></tr></thead>
                <tbody>
                    {students.map((s) => (
                        <tr key={s.id} data-testid={`student-row-${s.id}`}>
                            <td className="text-white">{s.name}</td>
                            <td>{s.email}</td>
                            <td>{s.phone || "-"}</td>
                            <td className="font-mono text-xs">{new Date(s.created_at).toLocaleDateString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const AttendanceTab = () => {
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [records, setRecords] = useState([]);
    const [form, setForm] = useState({ student_id: "", course_id: "", date: new Date().toISOString().slice(0, 10), status: "present", note: "" });
    const load = () => Promise.all([
        api.get("/admin/students").then((r) => setStudents(r.data)),
        api.get("/admin/courses").then((r) => setCourses(r.data)),
        api.get("/admin/attendance").then((r) => setRecords(r.data)),
    ]);
    useEffect(() => { load(); }, []);
    const submit = async (e) => {
        e.preventDefault();
        try {
            await api.post("/admin/attendance", form);
            toast.success("Attendance marked");
            load();
        } catch (err) { toast.error(formatApiError(err.response?.data?.detail)); }
    };
    return (
        <div className="grid lg:grid-cols-3 gap-6">
            <form onSubmit={submit} className="cyber-card p-5 space-y-3" data-testid="attendance-form">
                <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-2">Mark Attendance</h3>
                <select required className="cyber-input" value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })} data-testid="attendance-student-select">
                    <option value="">-- Select Student --</option>
                    {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.email})</option>)}
                </select>
                <select required className="cyber-input" value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })} data-testid="attendance-course-select">
                    <option value="">-- Select Course --</option>
                    {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
                <input required type="date" className="cyber-input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                <select className="cyber-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option>
                </select>
                <input placeholder="Note (optional)" className="cyber-input" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
                <button className="btn-cyber w-full justify-center" type="submit" data-testid="attendance-submit-btn"><Plus className="w-4 h-4" /> Mark</button>
            </form>
            <div className="lg:col-span-2 cyber-card p-5">
                <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-3">Records ({records.length})</h3>
                <table className="cyber-table">
                    <thead><tr><th>Date</th><th>Student</th><th>Course</th><th>Status</th></tr></thead>
                    <tbody>
                        {records.map((r) => (
                            <tr key={r.id}>
                                <td className="font-mono">{r.date}</td>
                                <td className="text-white">{r.student_name}</td>
                                <td>{r.course_title}</td>
                                <td className={r.status === "present" ? "text-[#00FF41]" : r.status === "absent" ? "text-[#FF003C]" : "text-[#FFB000]"}>{r.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const ContactsTab = () => {
    const [items, setItems] = useState([]);
    const load = () => api.get("/admin/contacts").then((r) => setItems(r.data));
    useEffect(() => { load(); }, []);
    const remove = async (id) => { await api.delete(`/admin/contacts/${id}`); load(); };
    return (
        <div className="cyber-card p-5">
            <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-3">Contact Messages ({items.length})</h3>
            <div className="space-y-4">
                {items.map((c) => (
                    <div key={c.id} className="border-l-2 border-[#00FF41] pl-4 py-2" data-testid={`contact-row-${c.id}`}>
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="font-rajdhani font-bold text-white">{c.subject}</div>
                                <div className="text-xs font-mono text-gray-500">{c.name} &lt;{c.email}&gt; &middot; {c.phone || "no phone"}</div>
                            </div>
                            <button onClick={() => remove(c.id)} className="text-[#FF003C]"><Trash2 className="w-4 h-4" /></button>
                        </div>
                        <p className="text-gray-300 text-sm mt-2">{c.message}</p>
                        <div className="text-[10px] font-mono text-gray-600 mt-2">{new Date(c.created_at).toLocaleString()}</div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminDashboard;
