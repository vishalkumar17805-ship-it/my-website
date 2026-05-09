import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Wallet, Trash2, Plus, CheckCircle2, XCircle, Clock, ExternalLink } from "lucide-react";
import api, { formatApiError } from "../../lib/api";

const COMMON_COINS = ["USDT-TRC20", "USDT-BEP20", "USDT-ERC20", "BTC", "ETH", "BNB", "TRX"];

const CryptoTab = () => {
    const [sub, setSub] = useState("addresses");
    return (
        <div data-testid="admin-crypto-tab">
            <div className="flex gap-2 mb-4 border-b border-white/10">
                {[
                    { k: "addresses", label: "Wallet Addresses" },
                    { k: "payments", label: "Pending Payments" },
                ].map((t) => (
                    <button
                        key={t.k}
                        onClick={() => setSub(t.k)}
                        data-testid={`crypto-sub-${t.k}`}
                        className={`px-3 py-2 text-xs uppercase tracking-widest font-rajdhani font-semibold border-b-2 transition ${
                            sub === t.k ? "border-[#00FF41] text-[#00FF41]" : "border-transparent text-gray-500 hover:text-white"
                        }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>
            {sub === "addresses" ? <AddressesPanel /> : <PaymentsPanel />}
        </div>
    );
};

const AddressesPanel = () => {
    const [addresses, setAddresses] = useState([]);
    const [form, setForm] = useState({ coin: "USDT-TRC20", network: "", address: "", enabled: true });
    const load = () => api.get("/admin/crypto/addresses").then((r) => setAddresses(r.data));
    useEffect(() => { load(); }, []);
    const submit = async (e) => {
        e.preventDefault();
        try {
            await api.post("/admin/crypto/addresses", form);
            toast.success("Saved");
            setForm({ coin: "USDT-TRC20", network: "", address: "", enabled: true });
            load();
        } catch (err) { toast.error(formatApiError(err.response?.data?.detail)); }
    };
    const remove = async (coin) => {
        if (!window.confirm(`Remove ${coin}?`)) return;
        await api.delete(`/admin/crypto/addresses/${encodeURIComponent(coin)}`);
        load();
    };
    const toggle = async (a) => {
        await api.post("/admin/crypto/addresses", { ...a, enabled: !a.enabled });
        load();
    };
    return (
        <div className="grid lg:grid-cols-3 gap-6">
            <form onSubmit={submit} className="cyber-card p-5 space-y-3" data-testid="crypto-address-form">
                <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-2 flex items-center gap-2"><Wallet className="w-4 h-4" /> Add / Update Address</h3>
                <select className="cyber-input" value={form.coin} onChange={(e) => setForm({ ...form, coin: e.target.value })} data-testid="crypto-coin-select">
                    {COMMON_COINS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input placeholder="Network (e.g. Tron, BSC)" className="cyber-input" value={form.network} onChange={(e) => setForm({ ...form, network: e.target.value })} />
                <input required placeholder="Wallet Address" className="cyber-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} data-testid="crypto-address-input" />
                <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                    <input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} className="accent-[#00FF41]" />
                    Enabled (visible to customers)
                </label>
                <button className="btn-cyber w-full justify-center" type="submit" data-testid="crypto-address-save-btn"><Plus className="w-4 h-4" /> Save</button>
                <p className="text-[10px] text-gray-500 font-mono">Tip: Get addresses from Trust Wallet → Coin → Receive. Public address only — never share private keys.</p>
            </form>
            <div className="lg:col-span-2 cyber-card p-5">
                <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-3">Configured Addresses ({addresses.length})</h3>
                {addresses.length === 0 ? <p className="text-gray-500 font-mono text-sm">No addresses yet. Add one to start accepting crypto.</p> :
                <table className="cyber-table">
                    <thead><tr><th>Coin</th><th>Address</th><th>Status</th><th></th></tr></thead>
                    <tbody>
                        {addresses.map((a) => (
                            <tr key={a.coin}>
                                <td className="text-[#00FF41] font-bold">{a.coin}</td>
                                <td className="font-mono text-xs break-all">{a.address}</td>
                                <td>
                                    <button onClick={() => toggle(a)} className={`text-xs px-2 py-1 border ${a.enabled ? "text-[#00FF41] border-[#00FF41]/50" : "text-gray-500 border-gray-600"}`}>
                                        {a.enabled ? "ENABLED" : "DISABLED"}
                                    </button>
                                </td>
                                <td><button onClick={() => remove(a.coin)} className="text-[#FF003C]"><Trash2 className="w-4 h-4" /></button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>}
            </div>
        </div>
    );
};

const PaymentsPanel = () => {
    const [payments, setPayments] = useState([]);
    const load = () => api.get("/admin/crypto/payments").then((r) => setPayments(r.data));
    useEffect(() => { load(); }, []);
    const approve = async (id) => {
        if (!window.confirm("Verified on-chain? Approve will auto-enroll the student.")) return;
        try { await api.post(`/admin/crypto/payments/${id}/approve`); toast.success("Approved & enrolled"); load(); } catch (e) { toast.error(formatApiError(e.response?.data?.detail)); }
    };
    const reject = async (id) => {
        if (!window.confirm("Reject this payment?")) return;
        await api.post(`/admin/crypto/payments/${id}/reject`);
        toast.success("Rejected"); load();
    };
    const explorer = (coin, hash) => {
        if (coin.includes("TRC20") || coin === "TRX") return `https://tronscan.org/#/transaction/${hash}`;
        if (coin.includes("BEP20") || coin === "BNB") return `https://bscscan.com/tx/${hash}`;
        if (coin.includes("ERC20") || coin === "ETH") return `https://etherscan.io/tx/${hash}`;
        if (coin === "BTC") return `https://www.blockchain.com/explorer/transactions/btc/${hash}`;
        return null;
    };
    const StatusBadge = ({ s }) => {
        const cfg = s === "pending" ? { c: "text-[#FFB000] border-[#FFB000]", I: Clock } : s === "approved" ? { c: "text-[#00FF41] border-[#00FF41]", I: CheckCircle2 } : { c: "text-[#FF003C] border-[#FF003C]", I: XCircle };
        return <span className={`inline-flex items-center gap-1 px-2 py-0.5 border text-[10px] font-mono uppercase tracking-widest ${cfg.c}`}><cfg.I className="w-3 h-3" /> {s}</span>;
    };
    return (
        <div className="cyber-card p-5">
            <h3 className="font-rajdhani text-[#00F0FF] uppercase tracking-widest text-sm mb-3">Crypto Payments ({payments.length})</h3>
            {payments.length === 0 ? <p className="text-gray-500 font-mono text-sm">No submissions yet.</p> :
            <div className="space-y-3">
                {payments.map((p) => {
                    const url = explorer(p.coin, p.tx_hash);
                    return (
                        <div key={p.id} className="cyber-card p-4 border-l-4 border-l-[#00F0FF]" data-testid={`crypto-payment-row-${p.id}`}>
                            <div className="flex flex-wrap items-start gap-3 justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-rajdhani font-bold text-white">{p.user_name}</span>
                                        <span className="text-xs text-gray-500 font-mono">{p.user_email}</span>
                                        <StatusBadge s={p.status} />
                                    </div>
                                    <div className="text-sm text-gray-400 mb-2">{p.course_title}</div>
                                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                                        <div><span className="text-gray-500">Amount:</span> <span className="text-[#00FF41]">₹{p.amount_inr}</span></div>
                                        <div><span className="text-gray-500">Coin:</span> <span className="text-[#00F0FF]">{p.coin}</span></div>
                                        <div className="col-span-2 break-all"><span className="text-gray-500">TX Hash:</span> <span className="text-white">{p.tx_hash}</span> {url && <a href={url} target="_blank" rel="noopener noreferrer" className="ml-1 text-[#00FF41] inline-flex items-center"><ExternalLink className="w-3 h-3" /></a>}</div>
                                        <div className="col-span-2 break-all"><span className="text-gray-500">To Address:</span> <span className="text-white">{p.address}</span></div>
                                        <div className="col-span-2"><span className="text-gray-500">Submitted:</span> {new Date(p.created_at).toLocaleString()}</div>
                                    </div>
                                </div>
                                {p.status === "pending" && (
                                    <div className="flex flex-col gap-2 shrink-0">
                                        <button onClick={() => approve(p.id)} className="btn-cyber text-xs" data-testid={`approve-crypto-${p.id}`}><CheckCircle2 className="w-3 h-3" /> Approve</button>
                                        <button onClick={() => reject(p.id)} className="btn-cyber text-xs" style={{ color: "#FF003C", borderColor: "#FF003C" }} data-testid={`reject-crypto-${p.id}`}><XCircle className="w-3 h-3" /> Reject</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>}
        </div>
    );
};

export default CryptoTab;
