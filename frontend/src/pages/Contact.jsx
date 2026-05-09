import React, { useState } from "react";
import { toast } from "sonner";
import { Phone, Mail, MessageCircle } from "lucide-react";
import api, { formatApiError } from "../lib/api";

const Contact = () => {
    const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
    const [loading, setLoading] = useState(false);
    const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });
    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post("/contact", form);
            toast.success("Message sent! We will reply soon.");
            setForm({ name: "", email: "", phone: "", subject: "", message: "" });
        } catch (err) {
            toast.error(formatApiError(err.response?.data?.detail));
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="max-w-7xl mx-auto px-6 py-16" data-testid="contact-page">
            <div className="mb-12">
                <div className="text-[#00FF41] font-mono text-xs uppercase tracking-widest mb-2">// contact</div>
                <h1 className="font-orbitron text-4xl sm:text-5xl text-white mb-3">Get in <span className="neon-text-green">touch</span></h1>
                <p className="text-gray-400">Questions about courses, partnerships, or corporate training? Reach out.</p>
            </div>
            <div className="grid lg:grid-cols-3 gap-10">
                <div className="space-y-4">
                    <div className="cyber-card p-5">
                        <Phone className="w-5 h-5 text-[#00FF41] mb-2" />
                        <div className="text-xs uppercase tracking-widest text-gray-500 font-mono mb-1">Call</div>
                        <div className="text-white font-rajdhani text-lg">+91 9241736863</div>
                    </div>
                    <div className="cyber-card p-5">
                        <Mail className="w-5 h-5 text-[#00F0FF] mb-2" />
                        <div className="text-xs uppercase tracking-widest text-gray-500 font-mono mb-1">Email</div>
                        <div className="text-white font-rajdhani text-lg">admin@cybervishal.com</div>
                    </div>
                    <a href="https://wa.me/919241736863" target="_blank" rel="noopener noreferrer" className="cyber-card p-5 block">
                        <MessageCircle className="w-5 h-5 text-[#00FF41] mb-2" />
                        <div className="text-xs uppercase tracking-widest text-gray-500 font-mono mb-1">WhatsApp</div>
                        <div className="text-white font-rajdhani text-lg">Chat with us</div>
                    </a>
                </div>
                <form onSubmit={submit} className="lg:col-span-2 cyber-card p-8 space-y-4" data-testid="contact-form">
                    <div className="grid sm:grid-cols-2 gap-4">
                        <input required className="cyber-input" placeholder="Name" value={form.name} onChange={upd("name")} data-testid="contact-name-input" />
                        <input required type="email" className="cyber-input" placeholder="Email" value={form.email} onChange={upd("email")} data-testid="contact-email-input" />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <input className="cyber-input" placeholder="Phone (optional)" value={form.phone} onChange={upd("phone")} data-testid="contact-phone-input" />
                        <input required className="cyber-input" placeholder="Subject" value={form.subject} onChange={upd("subject")} data-testid="contact-subject-input" />
                    </div>
                    <textarea required rows={6} className="cyber-input" placeholder="Your message" value={form.message} onChange={upd("message")} data-testid="contact-message-input" />
                    <button disabled={loading} className="btn-cyber" type="submit" data-testid="contact-submit-btn">{loading ? "Sending..." : "Send Message"}</button>
                </form>
            </div>
        </div>
    );
};

export default Contact;
