import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { Clock, Award, CheckCircle2 } from "lucide-react";
import api, { formatApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";

const CourseDetail = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get(`/courses/${slug}`).then((r) => setCourse(r.data)).catch(() => {});
    }, [slug]);

    const handleStripe = async (useCrypto = false) => {
        if (!user) { navigate("/login"); return; }
        setLoading(true);
        try {
            const { data } = await api.post("/payments/stripe/checkout", {
                course_id: course.id,
                origin_url: window.location.origin,
                use_crypto: useCrypto,
            });
            window.location.href = data.url;
        } catch (e) {
            toast.error(formatApiError(e.response?.data?.detail) || "Payment failed");
            setLoading(false);
        }
    };

    const handleRazorpay = async () => {
        if (!user) { navigate("/login"); return; }
        setLoading(true);
        try {
            const { data: order } = await api.post("/payments/razorpay/order", { course_id: course.id });

            if (order.mock) {
                // No real razorpay keys → auto-verify mock
                await api.post("/payments/razorpay/verify", {
                    course_id: course.id,
                    razorpay_order_id: order.order_id,
                    razorpay_payment_id: `pay_mock_${Date.now()}`,
                    razorpay_signature: "mock_signature",
                });
                toast.success("Enrollment successful (test mode)!");
                navigate("/dashboard");
                return;
            }
            // Real razorpay checkout (assumes razorpay script is loaded via CDN)
            if (!window.Razorpay) {
                toast.error("Razorpay SDK not loaded. Add the script or use Stripe instead.");
                setLoading(false);
                return;
            }
            const rzp = new window.Razorpay({
                key: order.key_id,
                amount: order.amount,
                currency: order.currency,
                name: "Cyber Vishal Academy",
                description: course.title,
                order_id: order.order_id,
                prefill: { name: user.name, email: user.email },
                theme: { color: "#00FF41" },
                handler: async (response) => {
                    try {
                        await api.post("/payments/razorpay/verify", {
                            course_id: course.id,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        });
                        toast.success("Payment successful!");
                        navigate("/dashboard");
                    } catch (err) {
                        toast.error(formatApiError(err.response?.data?.detail));
                    }
                },
            });
            rzp.open();
        } catch (e) {
            toast.error(formatApiError(e.response?.data?.detail));
        } finally {
            setLoading(false);
        }
    };

    if (!course) return <div className="max-w-7xl mx-auto px-6 py-16 font-mono text-[#00FF41]">Loading...</div>;

    return (
        <div className="max-w-7xl mx-auto px-6 py-16" data-testid="course-detail-page">
            <Link to="/courses" className="text-xs font-mono text-gray-500 hover:text-[#00FF41] mb-4 inline-block">&larr; back to courses</Link>
            <div className="grid lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2">
                    <div className="aspect-[16/9] bg-gray-900 overflow-hidden mb-6 neon-border-green">
                        <img src={course.image_url} alt={course.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex gap-3 mb-4 flex-wrap">
                        <span className="text-xs font-mono uppercase tracking-widest text-[#00FF41] border border-[#00FF41]/40 px-2 py-1">{course.level}</span>
                        <span className="text-xs font-mono uppercase tracking-widest text-[#00F0FF] border border-[#00F0FF]/40 px-2 py-1 flex items-center gap-1"><Clock className="w-3 h-3" /> {course.duration}</span>
                    </div>
                    <h1 className="font-orbitron text-3xl sm:text-5xl text-white mb-4">{course.title}</h1>
                    <p className="text-gray-300 text-lg mb-8">{course.description}</p>
                    <div className="prose prose-invert max-w-none">
                        <p className="text-gray-400 leading-relaxed">{course.long_description}</p>
                    </div>
                    <div className="mt-8">
                        <h3 className="font-rajdhani uppercase tracking-widest text-[#00F0FF] text-sm mb-3">What you will learn</h3>
                        <ul className="grid sm:grid-cols-2 gap-2">
                            {course.topics?.map((t) => (
                                <li key={t} className="flex items-center gap-2 text-sm text-gray-300"><CheckCircle2 className="w-4 h-4 text-[#00FF41]" /> {t}</li>
                            ))}
                        </ul>
                    </div>
                </div>

                <aside className="cyber-card p-6 h-fit sticky top-24">
                    <div className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-1">// pricing</div>
                    <div className="font-orbitron text-4xl neon-text-green mb-1">₹{course.price_inr?.toLocaleString()}</div>
                    <div className="text-sm text-gray-400 mb-6">or ${course.price_usd} USD</div>
                    <div className="flex flex-col gap-3">
                        <button onClick={() => handleStripe(false)} disabled={loading} className="btn-cyber w-full justify-center" data-testid="pay-stripe-btn">
                            <Award className="w-4 h-4" /> Pay with Card (Stripe)
                        </button>
                        <button onClick={handleRazorpay} disabled={loading} className="btn-cyber btn-cyber-cyan w-full justify-center" data-testid="pay-razorpay-btn">
                            Pay with Razorpay (India)
                        </button>
                        <button onClick={() => handleStripe(true)} disabled={loading} className="btn-cyber w-full justify-center" style={{ color: "#FFB000", borderColor: "#FFB000" }} data-testid="pay-crypto-btn">
                            Pay with Crypto (USD)
                        </button>
                    </div>
                    {!user && <p className="mt-4 text-xs text-gray-500 font-mono">Login required to enroll.</p>}
                </aside>
            </div>
        </div>
    );
};

export default CourseDetail;
