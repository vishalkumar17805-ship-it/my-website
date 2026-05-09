import React from "react";
import { MessageCircle } from "lucide-react";

const WhatsAppButton = ({ number = "919241736863" }) => {
    const href = `https://wa.me/${number}?text=${encodeURIComponent("Hi, I want to know more about Cyber Vishal Academy courses.")}`;
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 rounded-full bg-[#00FF41] text-black shadow-[0_0_30px_rgba(0,255,65,0.6)] hover:scale-110 transition"
            data-testid="whatsapp-float-btn"
            aria-label="Chat on WhatsApp"
        >
            <MessageCircle className="w-7 h-7" />
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#00F0FF] animate-ping" />
        </a>
    );
};

export default WhatsAppButton;
