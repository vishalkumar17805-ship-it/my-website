import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import api from "../lib/api";

const PaymentStatus = () => {
    const [params] = useSearchParams();
    const sessionId = params.get("session_id");
    const [status, setStatus] = useState("checking");
    const [txn, setTxn] = useState(null);

    useEffect(() => {
        if (!sessionId) { setStatus("error"); return; }
        let attempts = 0;
        let cancelled = false;

        const poll = async () => {
            if (cancelled) return;
            try {
                const { data } = await api.get(`/payments/stripe/status/${sessionId}`);
                setTxn(data);
                if (data.payment_status === "paid") { setStatus("paid"); return; }
                if (data.status === "expired") { setStatus("expired"); return; }
            } catch {}
            attempts += 1;
            if (attempts >= 6) { setStatus("pending"); return; }
            setTimeout(poll, 2500);
        };
        poll();
        return () => { cancelled = true; };
    }, [sessionId]);

    return (
        <div className="min-h-[60vh] flex items-center justify-center px-6 py-12" data-testid="payment-status-page">
            <div className="cyber-card p-10 max-w-lg w-full text-center scanline-bg">
                {status === "checking" && (
                    <>
                        <Loader2 className="w-12 h-12 text-[#00FF41] mx-auto mb-4 animate-spin" />
                        <h2 className="font-orbitron text-2xl text-white mb-2">Verifying Payment...</h2>
                        <p className="text-gray-400 font-mono text-sm">Please wait while we confirm your transaction.</p>
                    </>
                )}
                {status === "paid" && (
                    <>
                        <CheckCircle2 className="w-16 h-16 text-[#00FF41] mx-auto mb-4" />
                        <h2 className="font-orbitron text-3xl neon-text-green mb-3">Payment Successful</h2>
                        <p className="text-gray-300 mb-6">You are now enrolled. Welcome to the academy!</p>
                        <Link to="/dashboard" className="btn-cyber" data-testid="goto-dashboard-btn">Go to Dashboard</Link>
                    </>
                )}
                {status === "pending" && (
                    <>
                        <Loader2 className="w-12 h-12 text-[#FFB000] mx-auto mb-4" />
                        <h2 className="font-orbitron text-2xl text-white mb-2">Payment Pending</h2>
                        <p className="text-gray-400 text-sm">Check your dashboard in a few minutes.</p>
                    </>
                )}
                {(status === "expired" || status === "error") && (
                    <>
                        <XCircle className="w-12 h-12 text-[#FF003C] mx-auto mb-4" />
                        <h2 className="font-orbitron text-2xl text-white mb-2">Payment Failed</h2>
                        <Link to="/courses" className="btn-cyber mt-4">Try Again</Link>
                    </>
                )}
                {txn?.method && <div className="text-[10px] font-mono text-gray-600 mt-6">session: {sessionId?.slice(0, 24)}...</div>}
            </div>
        </div>
    );
};

export default PaymentStatus;
