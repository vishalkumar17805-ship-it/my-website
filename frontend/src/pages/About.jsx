import React from "react";
import { Shield, Target, Award, Users } from "lucide-react";

const About = () => {
    return (
        <div className="max-w-7xl mx-auto px-6 py-16" data-testid="about-page">
            <div className="mb-16">
                <div className="text-[#00FF41] font-mono text-xs uppercase tracking-widest mb-2">// about_us</div>
                <h1 className="font-orbitron text-4xl sm:text-6xl text-white mb-4">About <span className="neon-text-green">the Academy</span></h1>
                <p className="text-gray-400 text-lg max-w-3xl leading-relaxed">
                    Cyber Vishal Academy was founded with one mission: to create a generation of
                    ethical hackers and cybersecurity professionals who can defend India&apos;s digital frontier.
                </p>
            </div>

            <div className="grid md:grid-cols-2 gap-10 mb-20">
                <div>
                    <h2 className="font-orbitron text-2xl text-white mb-4">Our <span className="neon-text-cyan">Mission</span></h2>
                    <p className="text-gray-400 leading-relaxed mb-4">
                        We believe that cybersecurity is no longer optional — it&apos;s a national priority. Every company,
                        bank, hospital and government office needs skilled security professionals.
                    </p>
                    <p className="text-gray-400 leading-relaxed">
                        Through our industry-aligned programs, hands-on labs and placement support, we aim to train
                        <span className="text-[#00FF41]"> 100,000 cybersecurity warriors</span> by 2030.
                    </p>
                </div>
                <div className="cyber-card p-6 scanline-bg">
                    <h3 className="font-rajdhani font-bold text-xl uppercase tracking-wider text-[#00F0FF] mb-4">What makes us different</h3>
                    <ul className="space-y-3 text-gray-300 text-sm font-mono">
                        <li className="flex items-start gap-2"><span className="text-[#00FF41]">▸</span> Live practical labs, not recorded lectures</li>
                        <li className="flex items-start gap-2"><span className="text-[#00FF41]">▸</span> Industry certification roadmap (CEH, OSCP, CISSP)</li>
                        <li className="flex items-start gap-2"><span className="text-[#00FF41]">▸</span> Bilingual instruction (Hindi + English)</li>
                        <li className="flex items-start gap-2"><span className="text-[#00FF41]">▸</span> Real bug-bounty mentorship and report reviews</li>
                        <li className="flex items-start gap-2"><span className="text-[#00FF41]">▸</span> Dedicated placement cell</li>
                    </ul>
                </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { icon: Shield, title: "10+ Years", desc: "Industry experience" },
                    { icon: Users, title: "5,200+", desc: "Students trained" },
                    { icon: Award, title: "40+", desc: "Industry partners" },
                    { icon: Target, title: "94%", desc: "Placement rate" },
                ].map((s) => (
                    <div key={s.title} className="cyber-card p-6 text-center">
                        <s.icon className="w-8 h-8 text-[#00FF41] mx-auto mb-3" />
                        <div className="font-orbitron text-2xl text-white">{s.title}</div>
                        <div className="text-xs text-gray-500 font-mono mt-1 uppercase tracking-widest">{s.desc}</div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default About;
