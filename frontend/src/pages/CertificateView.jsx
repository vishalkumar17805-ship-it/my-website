import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Award, Printer, Shield } from "lucide-react";
import api from "../lib/api";

const CertificateView = () => {
    const { cert_id } = useParams();
    const [data, setData] = useState(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        api.get(`/certificates/${cert_id}`).then((r) => setData(r.data)).catch(() => setError(true));
    }, [cert_id]);

    if (error) return <div className="min-h-[60vh] flex items-center justify-center text-[#FF003C] font-mono">Certificate not found.</div>;
    if (!data) return <div className="min-h-[60vh] flex items-center justify-center text-[#00FF41] font-mono">Loading...</div>;

    return (
        <div className="min-h-[80vh] py-10 px-4 print:py-0 print:px-0" data-testid="certificate-view">
            <div className="max-w-4xl mx-auto print:max-w-none">
                <div className="flex justify-between items-center mb-6 print:hidden">
                    <Link to="/dashboard" className="text-xs font-mono text-gray-500 hover:text-[#00FF41]">&larr; back</Link>
                    <button onClick={() => window.print()} className="btn-cyber" data-testid="print-cert-btn">
                        <Printer className="w-4 h-4" /> Download / Print
                    </button>
                </div>

                <div
                    id="certificate"
                    className="relative bg-[#050505] border-4 border-[#00FF41] p-8 sm:p-16 text-center scanline-bg print:border-2"
                    style={{
                        backgroundImage: "linear-gradient(135deg, rgba(0,255,65,0.04) 0%, transparent 50%, rgba(0,240,255,0.04) 100%)",
                    }}
                >
                    <div className="absolute top-4 left-4 text-[10px] font-mono text-[#00FF41] tracking-widest">// CYBER VISHAL ACADEMY</div>
                    <div className="absolute top-4 right-4 text-[10px] font-mono text-[#00F0FF] tracking-widest">CERT.ID: {data.certificate_id}</div>

                    <Shield className="w-16 h-16 text-[#00FF41] mx-auto mb-4 mt-6" />
                    <p className="font-mono text-xs uppercase tracking-[0.4em] text-[#00F0FF] mb-3">Certificate of Completion</p>
                    <h1 className="font-orbitron text-4xl sm:text-6xl neon-text-green mb-6">CYBER VISHAL ACADEMY</h1>

                    <p className="text-gray-300 mb-2 font-rajdhani text-lg">This is to certify that</p>
                    <p className="font-orbitron text-2xl sm:text-4xl text-white mb-6">{data.student_name}</p>
                    <p className="text-gray-300 mb-2 font-rajdhani text-lg">has successfully completed the course</p>
                    <p className="font-orbitron text-xl sm:text-3xl text-[#00F0FF] mb-8">{data.course_title}</p>

                    <div className="flex flex-wrap justify-around items-center gap-4 mt-12 pt-8 border-t border-[#00FF41]/30">
                        <div>
                            <Award className="w-8 h-8 text-[#00FF41] mx-auto mb-1" />
                            <p className="text-[10px] uppercase tracking-widest font-mono text-gray-500">Duration</p>
                            <p className="text-white font-rajdhani">{data.course_duration || "N/A"}</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] uppercase tracking-widest font-mono text-gray-500 mb-1">Issued On</p>
                            <p className="text-white font-rajdhani">{data.completed_at ? new Date(data.completed_at).toLocaleDateString() : ""}</p>
                            <p className="text-[10px] font-mono text-gray-600 mt-2">Verifiable at /certificates/{data.certificate_id}</p>
                        </div>
                        <div>
                            <p className="font-orbitron text-[#00FF41] text-lg italic">CV</p>
                            <div className="border-t border-white/30 pt-1 px-4">
                                <p className="text-[10px] uppercase tracking-widest font-mono text-gray-500">Director</p>
                                <p className="text-white text-sm font-rajdhani">Cyber Vishal</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @media print {
                    body { background: white !important; }
                    nav, footer, .print\\:hidden { display: none !important; }
                    #certificate { box-shadow: none !important; }
                }
            `}</style>
        </div>
    );
};

export default CertificateView;
