import React from "react";
import { Languages } from "lucide-react";
import { useI18n } from "../lib/i18n";

const LanguageSwitcher = () => {
    const { lang, toggle } = useI18n();
    return (
        <button
            onClick={toggle}
            className="flex items-center gap-1 px-2 py-1 text-xs font-rajdhani uppercase tracking-widest border border-white/20 hover:border-[#00FF41] hover:text-[#00FF41] text-gray-300 transition"
            data-testid="lang-switcher-btn"
            title={lang === "en" ? "Switch to Hindi" : "Switch to English"}
        >
            <Languages className="w-3 h-3" />
            {lang === "en" ? "EN" : "हिं"}
        </button>
    );
};

export default LanguageSwitcher;
