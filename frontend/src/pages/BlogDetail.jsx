import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../lib/api";

const BlogDetail = () => {
    const { slug } = useParams();
    const [post, setPost] = useState(null);
    useEffect(() => {
        api.get(`/blog/${slug}`).then((r) => setPost(r.data)).catch(() => {});
    }, [slug]);
    if (!post) return <div className="max-w-3xl mx-auto px-6 py-16 font-mono text-[#00FF41]">Loading...</div>;
    return (
        <article className="max-w-3xl mx-auto px-6 py-16" data-testid="blog-detail-page">
            <Link to="/blog" className="text-xs font-mono text-gray-500 hover:text-[#00FF41] mb-6 inline-block">&larr; back</Link>
            <div className="aspect-[16/9] bg-gray-900 mb-8 overflow-hidden neon-border-cyan">
                <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover" />
            </div>
            <h1 className="font-orbitron text-3xl sm:text-5xl text-white mb-4">{post.title}</h1>
            <div className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-8">by {post.author} &middot; {new Date(post.created_at).toLocaleDateString()}</div>
            <div className="prose prose-invert max-w-none text-gray-300" dangerouslySetInnerHTML={{ __html: post.content }} />
        </article>
    );
};

export default BlogDetail;
