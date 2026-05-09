import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Shield, Terminal, Lock, Zap, ChevronRight, Activity, Eye, Cpu } from "lucide-react";
import MatrixRain from "../components/MatrixRain";
import api from "../lib/api";

const stats = [
    { label: "Students Trained", value: "5,200+", icon: Terminal },
    { label: "Courses", value: "20+", icon: Cpu },
    { label: "Placement Rate", value: "94%", icon: Activity },
    { label: "Industry Partners", value: "40+", icon: Eye },
];

const features = [
    { icon: Lock, title: "Hands-on Labs", desc: "Real-world cyber ranges, CTFs and attack simulations." },
    { icon: Terminal, title: "Expert Mentors", desc: "Trained by certified OSCP, CEH and CISSP professionals." },
    { icon: Zap, title: "Placement Support", desc: "Direct hiring partners, resume reviews and interview prep." },
    { icon: Shield, title: "Industry Curriculum", desc: "Aligned with OWASP, NIST and MITRE ATT&CK frameworks." },
];

const Landing = () => {
    const [courses, setCourses] = useState([]);

    useEffect(() => {
        api.get("/courses").then((r) => setCourses(r.data.slice(0, 3))).catch(() => {});
    }, []);

    return (
        <div data-testid="landing-page">
            {/* HERO */}
            <section className="relative h-[92vh] min-h-[640px] overflow-hidden scanline-bg" data-testid="hero-section">
                <MatrixRain />
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/50 to-black" />
                <div className="relative z-10 h-full max-w-7xl mx-auto px-6 flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-6 fade-in-up">
                        <span className="pulse-dot" />
                        <span className="font-mono text-xs uppercase tracking-[0.3em] text-[#00FF41]">
                            &gt; system.online // training_hackers
                        </span>
                    </div>

                    <h1
                        className="font-orbitron font-black text-5xl sm:text-6xl lg:text-8xl leading-[0.95] mb-4 fade-in-up"
                        style={{ animationDelay: "0.1s" }}
                    >
                        <span className="block text-white">CYBER</span>
                        <span className="block glitch-text neon-text-green" data-text="VISHAL">VISHAL</span>
                        <span className="block text-[#00F0FF] text-3xl sm:text-4xl lg:text-5xl tracking-widest mt-2">
                            ACADEMY
                        </span>
                    </h1>

                    <p
                        className="max-w-2xl text-base sm:text-lg text-gray-300 font-mono leading-relaxed mb-8 fade-in-up"
                        style={{ animationDelay: "0.25s" }}
                    >
                        <span className="text-[#00FF41]">//</span> India की No.1 साइबर सिक्योरिटी एकेडमी।
                        Learn ethical hacking, penetration testing, bug bounty and network defence
                        from industry experts — with real labs and placement support.
                    </p>

                    <div className="flex flex-wrap gap-4 fade-in-up" style={{ animationDelay: "0.4s" }}>
                        <Link to="/courses" className="btn-cyber" data-testid="hero-explore-courses-btn">
                            Explore Courses <ChevronRight className="w-4 h-4" />
                        </Link>
                        <Link to="/register" className="btn-cyber btn-cyber-cyan" data-testid="hero-enroll-btn">
                            Start Free Trial
                        </Link>
                    </div>

                    <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 fade-in-up" style={{ animationDelay: "0.55s" }}>
                        {stats.map((s) => (
                            <div key={s.label} className="cyber-card p-4" data-testid={`stat-${s.label.toLowerCase().replace(/\s+/g, '-')}`}>
                                <s.icon className="w-5 h-5 text-[#00F0FF] mb-2" />
                                <div className="font-orbitron text-2xl text-white">{s.value}</div>
                                <div className="text-xs font-mono text-gray-500 uppercase tracking-wider">{s.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FEATURES */}
            <section className="max-w-7xl mx-auto px-6 py-24 grid-pattern" data-testid="features-section">
                <div className="mb-14">
                    <div className="text-[#00FF41] font-mono text-xs uppercase tracking-widest mb-2">// why_us</div>
                    <h2 className="font-orbitron text-4xl sm:text-5xl text-white">Train like a <span className="neon-text-green">hacker</span>.</h2>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {features.map((f) => (
                        <div key={f.title} className="cyber-card p-6" data-testid={`feature-${f.title.toLowerCase().replace(/\s+/g, '-')}`}>
                            <f.icon className="w-8 h-8 text-[#00FF41] mb-4" />
                            <h3 className="font-rajdhani font-bold text-xl uppercase tracking-wider text-white mb-2">{f.title}</h3>
                            <p className="text-sm text-gray-400">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* FEATURED COURSES */}
            <section className="max-w-7xl mx-auto px-6 py-24" data-testid="featured-courses-section">
                <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
                    <div>
                        <div className="text-[#00F0FF] font-mono text-xs uppercase tracking-widest mb-2">// featured</div>
                        <h2 className="font-orbitron text-4xl sm:text-5xl text-white">Top <span className="neon-text-cyan">Courses</span></h2>
                    </div>
                    <Link to="/courses" className="text-[#00FF41] font-mono text-sm hover:underline">View all &rarr;</Link>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                    {courses.map((c) => (
                        <Link key={c.id} to={`/courses/${c.slug}`} className="cyber-card overflow-hidden group" data-testid={`featured-course-${c.slug}`}>
                            <div className="aspect-[16/10] bg-gray-900 overflow-hidden relative">
                                <img src={c.image_url} alt={c.title} className="w-full h-full object-cover opacity-70 group-hover:opacity-90 group-hover:scale-105 transition duration-500" />
                                <div className="absolute top-2 left-2 bg-black/80 px-2 py-1 text-[10px] font-mono uppercase tracking-widest text-[#00FF41] border border-[#00FF41]/40">
                                    {c.level}
                                </div>
                            </div>
                            <div className="p-5">
                                <h3 className="font-rajdhani font-bold text-lg text-white mb-1">{c.title}</h3>
                                <p className="text-xs text-gray-400 mb-3 line-clamp-2">{c.description}</p>
                                <div className="flex items-center justify-between">
                                    <span className="font-orbitron text-[#00FF41]">₹{c.price_inr?.toLocaleString()}</span>
                                    <span className="text-xs text-gray-500 font-mono">{c.duration}</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="max-w-7xl mx-auto px-6 pb-24">
                <div className="cyber-card p-10 text-center" data-testid="cta-section">
                    <h2 className="font-orbitron text-3xl sm:text-4xl text-white mb-3">Ready to break the matrix?</h2>
                    <p className="text-gray-400 font-mono text-sm mb-6">Join 5,000+ students already hacking their way into cybersecurity careers.</p>
                    <Link to="/register" className="btn-cyber" data-testid="cta-join-btn">Join the Academy</Link>
                </div>
            </section>
        </div>
    );
};

export default Landing;
