import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { X, Copy, ExternalLink, Wallet, CheckCircle2, AlertCircle } from "lucide-react";
import api, { formatApiError } from "../lib/api";

const COIN_LABELS = {
    "USDT-TRC20": { label: "USDT (TRC-20)", network: "Tron Network", note: "Lowest fees ⚡", icon: "₮" },
    "USDT-BEP20": { label: "USDT (BEP-20)", network: "BNB Smart Chain", note: "Low fees", icon: "₮" },
    "USDT-ERC20": { label: "USDT (ERC-20)", network: "Ethereum", note: "Higher fees", icon: "₮" },
    "BTC": { label: "Bitcoin", network: "Bitcoin Network", note: "", icon: "₿" },
    "ETH": { label: "Ethereum", network: "Ethereum Network", note: "", icon: "Ξ" },
    "BNB": { label: "BNB", network: "BNB Smart Chain", note: "", icon: "B" },
    "TRX": { label: "TRON", network: "Tron Network", note: "", icon: "T" },
};

const CryptoPayModal = ({ open, onClose, course, finalAmount, couponCode, useWallet, onSuccess }) => {
    const [addresses, setAddresses] = useState([]);
    const [picked, setPicked] = useState(null);
    const [txHash, setTxHash] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [step, setStep] = useState("pick"); // pick | pay | done

    useEffect(() => {
        if (!open) return;
        api.get("/crypto/addresses").then((r) => setAddresses(r.data)).catch(() => {});
        setPicked(null);
        setTxHash("");
        setStep("pick");
    }, [open]);

    if (!open) return null;

    const usdt = (picked && picked.coin.startsWith("USDT")) ? finalAmount / 83 : null; // ~83 INR/USDT
    const submit = async () => {
        if (!txHash || txHash.length < 10) {
            toast.error("Please paste your transaction hash");
            return;
        }
        setSubmitting(true);
        try {
            await api.post("/payments/crypto/submit", {
                course_id: course.id,
                coin: picked.coin,
                tx_hash: txHash.trim(),
                amount_inr: finalAmount,
                coupon_code: couponCode || "",
                use_wallet: useWallet,
            });
            setStep("done");
            toast.success("Submitted! Admin will verify and enroll you shortly.");
            if (onSuccess) onSuccess();
        } catch (e) {
            toast.error(formatApiError(e.response?.data?.detail) || "Submission failed");
        } finally {
            setSubmitting(false);
        }
    };

    const copy = (txt) => {
        navigator.clipboard.writeText(txt);
        toast.success("Copied to clipboard");
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" data-testid="crypto-pay-modal">
            <div className="cyber-card w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-5 border-b border-white/10 sticky top-0 bg-[#11141A] z-10">
                    <div>
                        <div className="text-[10px] font-mono uppercase tracking-widest text-[#00FF41]">// crypto.payment</div>
                        <h3 className="font-orbitron text-xl text-white">{step === "done" ? "Submitted ✓" : "Pay with Crypto Wallet"}</h3>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white" data-testid="crypto-modal-close"><X /></button>
                </div>

                <div className="p-5">
                    {step === "pick" && (
                        <>
                            <p className="text-sm text-gray-400 mb-4">Pick a coin you want to pay with:</p>
                            {addresses.length === 0 ? (
                                <div className="text-center py-10 text-gray-500 font-mono text-sm">
                                    <AlertCircle className="w-8 h-8 mx-auto mb-3 text-[#FFB000]" />
                                    No crypto wallets configured yet.<br />Admin will enable shortly.
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-3">
                                    {addresses.map((a) => {
                                        const meta = COIN_LABELS[a.coin] || { label: a.coin, network: a.network, note: "", icon: a.coin[0] };
                                        return (
                                            <button
                                                key={a.coin}
                                                onClick={() => { setPicked(a); setStep("pay"); }}
                                                className="cyber-card p-4 text-left hover:border-[#00FF41]"
                                                data-testid={`crypto-coin-${a.coin}`}
                                            >
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="font-orbitron text-2xl text-[#00FF41]">{meta.icon}</span>
                                                    <span className="font-rajdhani font-bold text-white">{meta.label}</span>
                                                </div>
                                                <div className="text-[10px] text-gray-500 font-mono">{meta.network}</div>
                                                {meta.note && <div className="text-[10px] text-[#00FF41] font-mono mt-1">{meta.note}</div>}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </>
                    )}

                    {step === "pay" && picked && (
                        <>
                            <button onClick={() => setStep("pick")} className="text-xs font-mono text-gray-500 hover:text-[#00FF41] mb-3">&larr; pick different coin</button>
                            <div className="cyber-card p-4 mb-4 bg-black/40">
                                <div className="text-[10px] uppercase tracking-widest font-mono text-[#00F0FF] mb-1">Send exactly</div>
                                <div className="font-orbitron text-3xl neon-text-green">
                                    ₹{finalAmount.toLocaleString()}
                                    {usdt && <span className="text-[#FFB000] text-lg ml-2">≈ {usdt.toFixed(2)} USDT</span>}
                                </div>
                                <div className="text-xs text-gray-400 font-mono mt-1">{picked.coin} on {COIN_LABELS[picked.coin]?.network || picked.network}</div>
                            </div>

                            {/* QR */}
                            <div className="flex flex-col items-center gap-3 mb-4 bg-white p-3">
                                <img
                                    alt="QR"
                                    src={`https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(picked.address)}&size=240x240&margin=4`}
                                    className="w-60 h-60"
                                />
                            </div>

                            <div className="cyber-card p-3 mb-4 break-all">
                                <div className="text-[10px] uppercase tracking-widest font-mono text-[#00F0FF] mb-1">Wallet Address</div>
                                <div className="flex items-start gap-2">
                                    <code className="text-sm text-white font-mono flex-1">{picked.address}</code>
                                    <button onClick={() => copy(picked.address)} className="text-[#00FF41] hover:text-white shrink-0" data-testid="copy-address-btn"><Copy className="w-4 h-4" /></button>
                                </div>
                            </div>

                            <ol className="text-xs text-gray-400 space-y-1 mb-4 font-mono list-decimal list-inside">
                                <li>Open <span className="text-[#00FF41]">Trust Wallet</span> (or any wallet)</li>
                                <li>Send the exact amount to the address above</li>
                                <li>Copy the transaction hash from your wallet</li>
                                <li>Paste it below and submit</li>
                            </ol>

                            <input
                                value={txHash}
                                onChange={(e) => setTxHash(e.target.value)}
                                placeholder="Paste transaction hash (e.g. 0x... or t...)"
                                className="cyber-input mb-4 text-sm"
                                data-testid="crypto-txhash-input"
                            />

                            <button onClick={submit} disabled={submitting} className="btn-cyber w-full justify-center" data-testid="crypto-submit-btn">
                                <Wallet className="w-4 h-4" /> {submitting ? "Submitting..." : "Submit Transaction"}
                            </button>
                            <p className="text-[10px] text-gray-500 font-mono mt-3 text-center">
                                Admin will verify on-chain and enroll you within 2-12 hours.
                            </p>
                        </>
                    )}

                    {step === "done" && (
                        <div className="text-center py-8">
                            <CheckCircle2 className="w-16 h-16 text-[#00FF41] mx-auto mb-4" />
                            <h3 className="font-orbitron text-2xl neon-text-green mb-2">Transaction Submitted</h3>
                            <p className="text-gray-400 text-sm mb-2">We received your payment proof. Once verified, you will be enrolled.</p>
                            <p className="text-xs font-mono text-gray-500 break-all">tx: {txHash.slice(0, 24)}...</p>
                            <button onClick={onClose} className="btn-cyber mt-6" data-testid="crypto-done-btn">Close</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CryptoPayModal;
