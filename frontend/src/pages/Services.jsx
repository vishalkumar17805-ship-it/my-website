import React from "react";
import { Building2, UserCheck, FileSearch, Cpu, Shield, Bug } from "lucide-react";

const services = [
    { icon: Building2, title: "Corporate Training", desc: "On-site and virtual security training for your entire engineering team." },
    { icon: FileSearch, title: "Security Audits", desc: "OWASP-aligned web, mobile and network audits with actionable reports." },
    { icon: Bug, title: "Penetration Testing", desc: "Black-box, grey-box and red-team exercises — including social engineering." },
    { icon: Shield, title: "Incident Response", desc: "24/7 IR retainer. Breach containment, forensics and post-mortem." },
    { icon: UserCheck, title: "Consulting", desc: "CISO-as-a-service, compliance (ISO 27001, SOC 2) and risk advisory." },
    { icon: Cpu, title: "Security Tooling", desc: "Custom SIEM, SOAR and detection rule development." },
];

const Services = () => {
    return (
        <div className="max-w-7xl mx-auto px-6 py-16" data-testid="services-page">
            <div className="mb-12">
                <div className="text-[#00FF41] font-mono text-xs uppercase tracking-widest mb-2">// services</div>
                <h1 className="font-orbitron text-4xl sm:text-5xl text-white mb-3">What we <span className="neon-text-cyan">offer</span></h1>
                <p className="text-gray-400 max-w-2xl">Beyond education, Cyber Vishal Academy partners with businesses to secure their digital stacks.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {services.map((s) => (
                    <div key={s.title} className="cyber-card p-6" data-testid={`service-${s.title.toLowerCase().replace(/\s+/g, '-')}`}>
                        <s.icon className="w-8 h-8 text-[#00FF41] mb-4" />
                        <h3 className="font-rajdhani font-bold text-xl uppercase tracking-wider text-white mb-2">{s.title}</h3>
                        <p className="text-sm text-gray-400">{s.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Services;
