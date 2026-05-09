import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Tag } from "lucide-react";
import api, { formatApiError } from "../../lib/api";

const empty = { code: "", type: "percent", value: 10, max_uses: 0, course_id: "", expires_at: "" };

const CouponsTab = () => {
    const [coupons, setCoupons] = useState([]);
    const [courses, setCourses] = useState([]);
    const [form, setForm] = useState(empty);
    const load = () => Promise.all([
        api.get("/admin/coupons").then((r) => setCoupons(r.data)),
        api.get("/admin/courses").then((r) => setCourses(r.data)),
    ]);
    useEffect(() => { load(); }, []);

    const submit = async (e) => {
        e.preventDefault();
        try {
            await api.post("/admin/coupons", {
                ...form,
                value: parseFloat(form.value),
                max_uses: parseInt(form.max_uses) || 0,
            });
            toast.success("Coupon created");
            setForm(empty);
            load();
        } catch (err) {
            toast.error(formatApiError(err.response?.data?.detail));
        }
    };

    const remove = async (id) => {
        if (!window.confirm("Delete this coupon?")) return;
        await api.delete(`/admin/coupons/${id}`);
        toast.success("Deleted");
        load();
    };

    return (
        <div className="grid lg:grid-cols-3 gap-6">
            <form onSubmit={submit} className="cyber-card p-5 space-y-3" data-testid="admin-coupon-form">
                <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-2 flex items-center gap-2"><Tag className="w-4 h-4" /> New Coupon</h3>
                <input required placeholder="CODE (e.g. SUMMER25)" className="cyber-input uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} data-testid="coupon-code-input" />
                <div className="grid grid-cols-2 gap-2">
                    <select className="cyber-input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                        <option value="percent">% Percent</option>
                        <option value="flat">₹ Flat</option>
                    </select>
                    <input required type="number" step="0.01" placeholder={form.type === "percent" ? "% off (e.g. 20)" : "₹ off"} className="cyber-input" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
                </div>
                <input type="number" placeholder="Max uses (0=unlimited)" className="cyber-input" value={form.max_uses} onChange={(e) => setForm({ ...form, max_uses: e.target.value })} />
                <select className="cyber-input" value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })}>
                    <option value="">All courses</option>
                    {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
                <input type="date" placeholder="Expires (optional)" className="cyber-input" value={form.expires_at ? form.expires_at.slice(0, 10) : ""} onChange={(e) => setForm({ ...form, expires_at: e.target.value ? `${e.target.value}T23:59:59Z` : "" })} />
                <button className="btn-cyber w-full justify-center" type="submit" data-testid="coupon-create-btn"><Plus className="w-4 h-4" /> Create</button>
            </form>
            <div className="lg:col-span-2 cyber-card p-5">
                <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-3">All Coupons ({coupons.length})</h3>
                <table className="cyber-table">
                    <thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Uses</th><th>Course</th><th></th></tr></thead>
                    <tbody>
                        {coupons.map((c) => (
                            <tr key={c.id} data-testid={`coupon-row-${c.code}`}>
                                <td className="text-[#00FF41] font-bold">{c.code}</td>
                                <td>{c.type}</td>
                                <td>{c.type === "percent" ? `${c.value}%` : `₹${c.value}`}</td>
                                <td>{c.used_count || 0}{c.max_uses > 0 ? ` / ${c.max_uses}` : ""}</td>
                                <td className="text-xs">{c.course_id ? courses.find((x) => x.id === c.course_id)?.title || "—" : "All"}</td>
                                <td><button onClick={() => remove(c.id)} className="text-[#FF003C]"><Trash2 className="w-4 h-4" /></button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CouponsTab;
