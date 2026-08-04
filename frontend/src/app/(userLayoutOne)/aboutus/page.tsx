"use client";

import Link from 'next/link';
import { Users, Package, Heart, Globe, ArrowRight, ShieldCheck, Truck, HeadphonesIcon } from 'lucide-react';
import "./../../tailwind.css";
import Header from "../components/layout/Header";
import { useTheme } from "../hooks/useTheme";
import Footer from "../components/layout/Footer";

export default function Home() {
    const stats = [
        { value: '2000+', label: 'Active Vendors', icon: Users },
        { value: '500K+', label: 'Products Listed', icon: Package },
        { value: '2M+', label: 'Happy Customers', icon: Heart },
        { value: '20+', label: 'Countries', icon: Globe },
    ];

    const features = [
        { title: "Secure Transactions", desc: "Buyer protection on every order with encrypted payment processing.", icon: ShieldCheck },
        { title: "Fast Delivery", desc: "Reliable shipping partners ensuring your orders arrive on time.", icon: Truck },
        { title: "24/7 Support", desc: "Our dedicated team is always here to help you with any issue.", icon: HeadphonesIcon },
    ];

    const { darkMode, toggleDarkMode, isLoaded } = useTheme();

    const themeClasses = darkMode ? "bg-theme-dark text-primary-100" : "bg-gray-50 text-gray-900";
    const textColor = darkMode ? "text-primary-100" : "text-gray-900";
    const textMuted = darkMode ? "text-white/50" : "text-gray-500";

    if (!isLoaded) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${darkMode ? "bg-theme-dark" : "bg-gray-50"}`}>
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
            <Header darkMode={darkMode} toggleDarkMode={toggleDarkMode} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-16 md:space-y-24">

                {/* ── 1. Hero / About Section ── */}
                <section className="flex flex-col lg:flex-row gap-10 md:gap-14 items-center">
                    {/* Text */}
                    <div className="lg:w-1/2 space-y-5">
                        <div className="flex items-center gap-2.5">
                            <span className="w-1 h-7 rounded-full bg-primary inline-block" />
                            <span className={`text-sm font-semibold uppercase tracking-widest ${darkMode ? "text-primary-300" : "text-primary"}`}>
                                Our Story
                            </span>
                        </div>
                        <h1 className={`text-3xl md:text-4xl font-bold leading-tight ${textColor}`}>
                            About{" "}
                            <span className="text-primary">Meta X Mart</span>
                        </h1>
                        <p className={`text-lg font-medium ${darkMode ? "text-primary-300" : "text-primary"}`}>
                            Building a Marketplace That Works for Everyone
                        </p>
                        <div className="space-y-3.5">
                            <p className={`leading-relaxed ${textMuted}`}>
                                We&apos;re on a mission to democratize e-commerce by providing a platform
                                where anyone can start and grow their online business. Whether you&apos;re a
                                manufacturer or just starting out, Meta X Mart gives you the tools,
                                audience, and support to succeed.
                            </p>
                            <p className={`leading-relaxed ${textMuted}`}>
                                For shoppers, we&apos;re committed to delivering a seamless, trustworthy
                                experience with access to an incredible variety of products—from
                                everyday essentials to rare finds you won&apos;t see anywhere else.
                            </p>
                        </div>
                        <div className="flex gap-3 pt-2">
                            <Link
                                href="/register"
                                className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 transition-all duration-200 shadow-lg shadow-primary/20"
                            >
                                Start Selling
                                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                            <Link
                                href="/"
                                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-200 ${
                                    darkMode
                                        ? "border-primary/30 text-primary-100 hover:border-primary/60 hover:bg-primary/10"
                                        : "border-primary/30 text-primary hover:border-primary hover:bg-primary/5"
                                }`}
                            >
                                Browse Products
                            </Link>
                        </div>
                    </div>

                    {/* Image */}
                    <div className="lg:w-1/2 rounded-2xl overflow-hidden border shadow-2xl relative aspect-[4/3]"
                        style={{ borderColor: darkMode ? "rgba(92,6,50,0.2)" : "#e5e7eb" }}>
                        <img
                            src="/images/aboutus.png"
                            alt="About Meta X Mart marketplace"
                            className="w-full h-full object-cover"
                            loading="lazy"
                        />
                        {/* Subtle gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent pointer-events-none" />
                    </div>
                </section>

                {/* ── 2. Stats ── */}
                <section className="space-y-8">
                    <div className="text-center space-y-3">
                        <div className="flex items-center justify-center gap-2.5 mb-2">
                            <span className="w-1 h-7 rounded-full bg-primary inline-block" />
                            <span className={`text-sm font-semibold uppercase tracking-widest ${darkMode ? "text-primary-300" : "text-primary"}`}>
                                By the Numbers
                            </span>
                        </div>
                        <h2 className={`text-2xl md:text-3xl lg:text-4xl font-bold ${textColor}`}>
                            Connecting Buyers with Exceptional Vendors
                        </h2>
                        <p className={`max-w-2xl mx-auto text-base md:text-lg ${textMuted}`}>
                            A thriving multi-vendor marketplace bringing together independent sellers and shoppers from around the globe.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                        {stats.map((stat, index) => {
                            const IconComponent = stat.icon;
                            return (
                                <div
                                    key={index}
                                    className={`group rounded-2xl border p-6 text-center transition-all duration-200 hover:border-primary/40 hover:-translate-y-0.5 ${
                                        darkMode
                                            ? "bg-theme-card border-primary/15 hover:shadow-primary/10 hover:shadow-lg"
                                            : "bg-white border-gray-100 shadow-sm hover:shadow-md"
                                    }`}
                                >
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors ${
                                        darkMode ? "bg-primary/15 group-hover:bg-primary/25" : "bg-primary/8 group-hover:bg-primary/15"
                                    }`}>
                                        <IconComponent className="w-6 h-6 text-primary" />
                                    </div>
                                    <p className="text-3xl md:text-4xl font-extrabold text-primary mb-1">
                                        {stat.value}
                                    </p>
                                    <p className={`text-sm font-medium ${textMuted}`}>
                                        {stat.label}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* ── 3. Features ── */}
                <section className="space-y-8">
                    <div className="flex items-center gap-2.5">
                        <span className="w-1 h-7 rounded-full bg-primary inline-block" />
                        <span className={`text-sm font-semibold uppercase tracking-widest ${darkMode ? "text-primary-300" : "text-primary"}`}>
                            Why Choose Us
                        </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {features.map((feature, index) => {
                            const IconComponent = feature.icon;
                            return (
                                <div
                                    key={index}
                                    className={`group rounded-2xl border p-6 transition-all duration-200 hover:border-primary/40 hover:-translate-y-0.5 ${
                                        darkMode
                                            ? "bg-theme-card border-primary/15 hover:shadow-primary/10 hover:shadow-lg"
                                            : "bg-white border-gray-100 shadow-sm hover:shadow-md"
                                    }`}
                                >
                                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 transition-colors ${
                                        darkMode ? "bg-primary/15 group-hover:bg-primary/25" : "bg-primary/8 group-hover:bg-primary/15"
                                    }`}>
                                        <IconComponent className="w-5 h-5 text-primary" />
                                    </div>
                                    <h4 className={`text-base font-semibold mb-2 ${textColor}`}>
                                        {feature.title}
                                    </h4>
                                    <p className={`text-sm leading-relaxed ${textMuted}`}>
                                        {feature.desc}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* ── 4. CTA Banner ── */}
                <section className={`relative rounded-2xl overflow-hidden border ${
                    darkMode ? "border-primary/20 bg-theme-card" : "border-primary/15 bg-white shadow-sm"
                }`}>
                    {/* Decorative gradient blobs */}
                    <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-primary/8 blur-3xl pointer-events-none" />

                    <div className="relative z-10 max-w-3xl mx-auto text-center px-6 py-12 md:py-16 space-y-5">
                        <h2 className={`text-2xl md:text-3xl lg:text-4xl font-bold ${textColor}`}>
                            Ready to Start Your Journey?
                        </h2>
                        <p className={`text-base md:text-lg ${textMuted}`}>
                            Join thousands of vendors and millions of shoppers on Meta X Mart today.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                            <Link
                                href="/register"
                                className="group inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-primary text-white text-base font-semibold hover:opacity-90 transition-all duration-200 shadow-lg shadow-primary/25"
                            >
                                <span>Become a Seller</span>
                                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                            <Link
                                href="/"
                                className={`group inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl border text-base font-semibold transition-all duration-200 ${
                                    darkMode
                                        ? "border-primary/30 text-primary-100 hover:border-primary/60 hover:bg-primary/10"
                                        : "border-primary/30 text-primary hover:border-primary hover:bg-primary/5"
                                }`}
                            >
                                <span>Start Shopping</span>
                                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                        </div>
                    </div>
                </section>

            </div>

            <Footer darkMode={darkMode} />
        </div>
    );
}