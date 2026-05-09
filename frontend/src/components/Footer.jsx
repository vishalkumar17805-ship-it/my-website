import React from "react";
import { Link } from "react-router-dom";
import { Shield, Mail, MapPin, Phone } from "lucide-react";

const Footer = () => {
    return (
        <footer className="border-t border-white/10 bg-black/80 mt-20" data-testid="site-footer">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid md:grid-cols-4 gap-8">
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <Shield className="w-5 h-5 text-[#00FF41]" />
                        <span className="font-orbitron font-bold text-white">CYBER VISHAL</span>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">
                        India&apos;s premier cybersecurity academy. Training the next generation of ethical hackers and security professionals.
                    </p>
                </div>
                <div>
                    <h4 className="font-rajdhani uppercase tracking-widest text-[#00FF41] text-sm mb-3">Explore</h4>
                    <ul className="space-y-2 text-xs text-gray-400">
                        <li><Link to="/courses" className="hover:text-white">Courses</Link></li>
                        <li><Link to="/services" className="hover:text-white">Services</Link></li>
                        <li><Link to="/blog" className="hover:text-white">Blog</Link></li>
                        <li><Link to="/about" className="hover:text-white">About Us</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-rajdhani uppercase tracking-widest text-[#00FF41] text-sm mb-3">Account</h4>
                    <ul className="space-y-2 text-xs text-gray-400">
                        <li><Link to="/login" className="hover:text-white">Login</Link></li>
                        <li><Link to="/register" className="hover:text-white">Register</Link></li>
                        <li><Link to="/dashboard" className="hover:text-white">Student Panel</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-rajdhani uppercase tracking-widest text-[#00FF41] text-sm mb-3">Contact</h4>
                    <ul className="space-y-2 text-xs text-gray-400">
                        <li className="flex items-start gap-2"><Phone className="w-3 h-3 mt-0.5 text-[#00F0FF]" /> +91 9241736863</li>
                        <li className="flex items-start gap-2"><Mail className="w-3 h-3 mt-0.5 text-[#00F0FF]" /> admin@cybervishal.com</li>
                        <li className="flex items-start gap-2"><MapPin className="w-3 h-3 mt-0.5 text-[#00F0FF]" /> India</li>
                    </ul>
                </div>
            </div>
            <div className="border-t border-white/5 py-4 text-center text-xs text-gray-600 font-mono">
                &copy; {new Date().getFullYear()} Cyber Vishal Academy. All rights reserved. // secure by design
            </div>
        </footer>
    );
};

export default Footer;
