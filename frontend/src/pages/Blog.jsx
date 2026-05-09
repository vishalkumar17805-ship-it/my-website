import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api";

const Blog = () => {
    const [posts, setPosts] = useState([]);
    useEffect(() => {
        api.get("/blog").then((r) => setPosts(r.data)).catch(() => {});
    }, []);
    return (
        <div className="max-w-7xl mx-auto px-6 py-16" data-testid="blog-page">
            <div className="mb-12">
                <div className="text-[#00FF41] font-mono text-xs uppercase tracking-widest mb-2">// blog</div>
                <h1 className="font-orbitron text-4xl sm:text-5xl text-white mb-3">Research & <span className="neon-text-green">Articles</span></h1>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {posts.map((p) => (
                    <Link key={p.id} to={`/blog/${p.slug}`} className="cyber-card overflow-hidden group" data-testid={`blog-card-${p.slug}`}>
                        <div className="aspect-[16/10] bg-gray-900 overflow-hidden">
                            <img src={p.cover_image} alt={p.title} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition" />
                        </div>
                        <div className="p-5">
                            <h3 className="font-rajdhani font-bold text-lg text-white mb-2">{p.title}</h3>
                            <p className="text-xs text-gray-400 line-clamp-2">{p.excerpt}</p>
                            <div className="text-[10px] font-mono text-gray-600 uppercase tracking-widest mt-3">by {p.author}</div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default Blog;
