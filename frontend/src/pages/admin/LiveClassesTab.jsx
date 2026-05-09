import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Video, ExternalLink } from "lucide-react";
import api, { formatApiError } from "../../lib/api";

const empty = { course_id: "", title: "", description: "", scheduled_at: "", duration_min: 60, join_url: "" };

const LiveClassesTab = () => {
    const [classes, setClasses] = useState([]);
    const [courses, setCourses] = useState([]);
    const [form, setForm] = useState(empty);
    const load = () => Promise.all([
        api.get("/admin/live-classes").then((r) => setClasses(r.data)),
        api.get("/admin/courses").then((r) => setCourses(r.data)),
    ]);
    useEffect(() => { load(); }, []);

    const submit = async (e) => {
        e.preventDefault();
        try {
            await api.post("/admin/live-classes", {
                ...form,
                duration_min: parseInt(form.duration_min) || 60,
                scheduled_at: new Date(form.scheduled_at).toISOString(),
            });
            toast.success("Class scheduled" + (form.join_url ? "" : " (Zoom auto-create attempted)"));
            setForm(empty);
            load();
        } catch (err) {
            toast.error(formatApiError(err.response?.data?.detail));
        }
    };

    const remove = async (id) => {
        if (!window.confirm("Delete?")) return;
        await api.delete(`/admin/live-classes/${id}`);
        load();
    };

    return (
        <div className="grid lg:grid-cols-3 gap-6">
            <form onSubmit={submit} className="cyber-card p-5 space-y-3" data-testid="admin-liveclass-form">
                <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-2 flex items-center gap-2"><Video className="w-4 h-4" /> Schedule Class</h3>
                <select required className="cyber-input" value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })} data-testid="liveclass-course-select">
                    <option value="">-- Course --</option>
                    {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
                <input required placeholder="Class Title" className="cyber-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <textarea placeholder="Description" rows={2} className="cyber-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                <input required type="datetime-local" className="cyber-input" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} />
                <input type="number" placeholder="Duration (minutes)" className="cyber-input" value={form.duration_min} onChange={(e) => setForm({ ...form, duration_min: e.target.value })} />
                <input placeholder="Zoom/Meet link (leave blank for auto)" className="cyber-input" value={form.join_url} onChange={(e) => setForm({ ...form, join_url: e.target.value })} />
                <p className="text-[10px] font-mono text-gray-500">Add ZOOM_* keys in .env for auto-create. Otherwise paste link manually.</p>
                <button className="btn-cyber w-full justify-center" type="submit" data-testid="liveclass-create-btn"><Plus className="w-4 h-4" /> Schedule</button>
            </form>
            <div className="lg:col-span-2 cyber-card p-5">
                <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-3">Scheduled Classes ({classes.length})</h3>
                <table className="cyber-table">
                    <thead><tr><th>When</th><th>Title</th><th>Course</th><th>Duration</th><th>Link</th><th></th></tr></thead>
                    <tbody>
                        {classes.map((c) => (
                            <tr key={c.id} data-testid={`liveclass-row-${c.id}`}>
                                <td className="font-mono text-xs">{new Date(c.scheduled_at).toLocaleString()}</td>
                                <td className="text-white">{c.title}</td>
                                <td className="text-xs">{c.course_title}</td>
                                <td>{c.duration_min}m</td>
                                <td>{c.join_url ? <a href={c.join_url} target="_blank" rel="noopener noreferrer" className="text-[#00FF41] flex items-center gap-1"><ExternalLink className="w-3 h-3" /> Join</a> : <span className="text-gray-500 text-xs">no link</span>}</td>
                                <td><button onClick={() => remove(c.id)} className="text-[#FF003C]"><Trash2 className="w-4 h-4" /></button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default LiveClassesTab;
