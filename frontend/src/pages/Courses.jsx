import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api";

const Courses = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/courses").then((r) => setCourses(r.data)).finally(() => setLoading(false));
    }, []);

    return (
        <div className="max-w-7xl mx-auto px-6 py-16" data-testid="courses-page">
            <div className="mb-12">
                <div className="text-[#00FF41] font-mono text-xs uppercase tracking-widest mb-2">// courses.list</div>
                <h1 className="font-orbitron text-4xl sm:text-5xl text-white mb-3">All <span className="neon-text-green">Courses</span></h1>
                <p className="text-gray-400">Choose your path in cybersecurity — from beginner to red-team professional.</p>
            </div>
            {loading ? (
                <p className="font-mono text-[#00FF41] text-sm">Loading...</p>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map((c) => (
                        <Link key={c.id} to={`/courses/${c.slug}`} className="cyber-card overflow-hidden group" data-testid={`course-card-${c.slug}`}>
                            <div className="aspect-[16/10] bg-gray-900 overflow-hidden relative">
                                <img src={c.image_url} alt={c.title} className="w-full h-full object-cover opacity-70 group-hover:opacity-90 group-hover:scale-105 transition duration-500" />
                                <div className="absolute top-2 left-2 bg-black/80 px-2 py-1 text-[10px] font-mono uppercase tracking-widest text-[#00FF41] border border-[#00FF41]/40">{c.level}</div>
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
            )}
        </div>
    );
};

export default Courses;
