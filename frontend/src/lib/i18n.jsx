import React, { createContext, useContext, useEffect, useState } from "react";

const dict = {
    en: {
        nav_home: "Home", nav_about: "About", nav_courses: "Courses", nav_services: "Services",
        nav_blog: "Blog", nav_contact: "Contact", nav_login: "Login", nav_register: "Enroll Now",
        nav_dashboard: "Dashboard", nav_admin: "Admin", nav_logout: "Logout",
        hero_tag: "system.online // training_hackers",
        hero_subtitle: "India's No.1 Cybersecurity Academy. Learn ethical hacking, penetration testing, bug bounty and network defence from industry experts — with real labs and placement support.",
        cta_explore: "Explore Courses", cta_trial: "Start Free Trial",
        features_title: "Train like a hacker.",
        features_why: "// why_us",
        featured_courses: "Top Courses", view_all: "View all",
        footer_explore: "Explore", footer_account: "Account", footer_contact: "Contact",
        footer_tagline: "India's premier cybersecurity academy. Training the next generation of ethical hackers and security professionals.",
        student_dash: "student.dashboard", admin_panel: "admin.panel",
        my_courses: "My Courses", attendance_log: "Attendance Log",
        wallet: "Wallet Credit", referral_code: "Your Referral Code", copy: "Copy",
        share_referral: "Share this code with friends. You earn 10% of every course they buy.",
        certificates: "Certificates", live_classes: "Live Classes",
        upcoming_classes: "Upcoming Live Classes", no_classes: "No classes scheduled.",
        download_cert: "Download / Print",
        coupon_code: "Coupon Code", apply: "Apply", remove: "Remove",
        use_wallet: "Use Wallet Credit", price: "Price", discount: "Discount",
        wallet_used: "Wallet Used", final: "Final",
        contact_us: "Get in touch", contact_questions: "Questions about courses, partnerships, or corporate training? Reach out.",
        send_msg: "Send Message",
    },
    hi: {
        nav_home: "होम", nav_about: "हमारे बारे में", nav_courses: "कोर्सेज", nav_services: "सेवाएं",
        nav_blog: "ब्लॉग", nav_contact: "संपर्क", nav_login: "लॉगिन", nav_register: "अभी जुड़ें",
        nav_dashboard: "डैशबोर्ड", nav_admin: "एडमिन", nav_logout: "लॉगआउट",
        hero_tag: "सिस्टम.चालू // हैकर्स_ट्रेनिंग",
        hero_subtitle: "भारत की No.1 साइबर सिक्योरिटी एकेडमी। एथिकल हैकिंग, पेनिट्रेशन टेस्टिंग, बग बाउंटी और नेटवर्क डिफेंस सीखें — असली labs और placement support के साथ।",
        cta_explore: "कोर्स देखें", cta_trial: "फ्री ट्रायल शुरू करें",
        features_title: "हैकर की तरह सीखें।",
        features_why: "// क्यों हम",
        featured_courses: "टॉप कोर्स", view_all: "सभी देखें",
        footer_explore: "एक्सप्लोर", footer_account: "अकाउंट", footer_contact: "संपर्क",
        footer_tagline: "भारत की प्रमुख साइबर सिक्योरिटी एकेडमी। एथिकल हैकर्स और सिक्योरिटी प्रोफेशनल्स की अगली पीढ़ी को ट्रेन कर रही है।",
        student_dash: "student.dashboard", admin_panel: "admin.panel",
        my_courses: "मेरे कोर्स", attendance_log: "उपस्थिति रिकॉर्ड",
        wallet: "वॉलेट क्रेडिट", referral_code: "आपका रेफरल कोड", copy: "कॉपी",
        share_referral: "ये कोड दोस्तों को share करें। हर खरीदारी पर आपको 10% मिलेगा।",
        certificates: "सर्टिफिकेट्स", live_classes: "लाइव क्लासेज",
        upcoming_classes: "आने वाली लाइव क्लासेज", no_classes: "अभी कोई क्लास schedule नहीं है।",
        download_cert: "डाउनलोड / प्रिंट",
        coupon_code: "कूपन कोड", apply: "लागू करें", remove: "हटाएं",
        use_wallet: "वॉलेट क्रेडिट उपयोग करें", price: "कीमत", discount: "छूट",
        wallet_used: "वॉलेट उपयोग", final: "अंतिम",
        contact_us: "संपर्क करें", contact_questions: "कोर्स, partnership या corporate training के बारे में प्रश्न? हमसे संपर्क करें।",
        send_msg: "मैसेज भेजें",
    },
};

const I18nContext = createContext(null);

export const I18nProvider = ({ children }) => {
    const [lang, setLang] = useState(() => localStorage.getItem("cva_lang") || "en");
    useEffect(() => { localStorage.setItem("cva_lang", lang); }, [lang]);
    const t = (key) => dict[lang][key] || dict.en[key] || key;
    const toggle = () => setLang(lang === "en" ? "hi" : "en");
    return <I18nContext.Provider value={{ lang, setLang, toggle, t }}>{children}</I18nContext.Provider>;
};

export const useI18n = () => useContext(I18nContext);
export const useT = () => useContext(I18nContext).t;
