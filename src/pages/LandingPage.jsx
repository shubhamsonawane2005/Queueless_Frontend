import  { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ShieldCheck, Zap, Users, Globe } from 'lucide-react';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Link } from 'react-router-dom';

gsap.registerPlugin(ScrollTrigger);

const LandingPage = () => {
    const heroRef = useRef();
    const bentoRef = useRef();

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Hero Entrance Animation
            if (heroRef.current) {
                gsap.from(heroRef.current.querySelectorAll('.hero-anim'), {
                    y: 50,
                    opacity: 0,
                    duration: 1,
                    stagger: 0.2,
                    ease: "power4.out"
                });
            }

            // Bento Grid Scroll Animation
            if (bentoRef.current) {
                gsap.from(bentoRef.current.querySelectorAll('.bento-item'), {
                    scrollTrigger: {
                        trigger: bentoRef.current,
                        start: "top 85%",
                    },
                    y: 30,
                    opacity: 0,
                    duration: 0.8,
                    stagger: 0.1,
                    ease: "power3.out"
                });
            }
        });

        // Ensure ScrollTrigger calculates positions correctly
        ScrollTrigger.refresh();

        return () => ctx.revert(); // Cleanup GSAP animations
    }, []);

    return (
        <Layout>
            <div className=" min-h-screen antialiased text-slate-900 overflow-x-hidden">
                <Navbar />

                {/* Hero Section */}
                <section ref={heroRef} className="pt-48 pb-32 px-12 relative overflow-hidden bg-white">
                    <div className="max-w-7xl mx-auto text-center space-y-8 relative z-10">
                        <div className="hero-anim inline-flex items-center space-x-2 bg-red-50 px-6 py-2 rounded-full border border-red-100">
                            <ShieldCheck size={16} className="text-bank-primary" />
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-bank-primary">Institutional Excellence</span>
                        </div>

                        {/* Yahan text-slate-950 force kiya hai visibility ke liye */}
                        <h1 className="hero-anim text-7xl md:text-9xl font-black tracking-tighter leading-[0.9] text-slate-950">
                            Banking <br />
                            <span className="text-bank-primary">Without Limits</span>
                        </h1>

                        <p className="hero-anim text-xl text-slate-700 max-w-2xl mx-auto leading-relaxed font-medium">
                            QueueLess redefines the premium banking experience. No lines, no physical tickets—just seamless, intelligent queuing for elite institutions.
                        </p>

                        <div className="hero-anim pt-8 flex justify-center">
                            <Link to="/user" className="group flex items-center space-x-4 bg-[#DC2626] text-white px-10 py-5 rounded-2xl font-black text-xl hover:bg-[#B91C1C] transition-all shadow-xl shadow-red-500/20">
                                <span>Get Your Token</span>
                                <ArrowRight className="group-hover:translate-x-2 transition-transform" />
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section id="features" className="py-32 px-12 max-w-7xl mx-auto">
                    <div className="mb-20 space-y-4">
                        <h2 className="text-sm font-black uppercase tracking-[0.4em] text-bank-primary">Core Infrastructure</h2>
                        <h3 className="text-5xl font-black text-slate-900 tracking-tight">The Bento Experience</h3>
                    </div>

                    <div ref={bentoRef} className="grid grid-cols-12 gap-6">
                        {/* Bento Item 1: Large */}
                        <div className="bento-item col-span-12 md:col-span-8 bg-slate-50 p-12 rounded-[3rem] relative overflow-hidden group border border-slate-100 shadow-sm">
                            <Zap className="text-bank-primary mb-6" size={48} />
                            <h3 className="text-4xl font-bold mb-4 text-slate-900">Instant Real-Time Sync</h3>
                            <p className="text-[#475569] text-lg leading-relaxed max-w-lg font-medium">
                                Our Socket-driven engine ensures your position is updated down to the millisecond. No refreshing, just pure real-time feedback.
                            </p>
                            <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-red-500/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
                        </div>

                        {/* Bento Item 2: Small */}
                        <div className="bento-item col-span-12 md:col-span-4 bg-slate-50 p-12 rounded-[3rem] flex flex-col justify-between border border-slate-100 shadow-sm">
                            <Globe className="text-bank-primary" size={32} />
                            <div>
                                <h3 className="text-2xl font-bold mb-2 text-slate-900">Global Access</h3>
                                <p className="text-[#475569] font-medium">Join queues from any branch, anywhere in the world.</p>
                            </div>
                        </div>

                        {/* Bento Item 3: Small Accent */}
                        <div className="bento-item col-span-12 md:col-span-4 bg-red-50/50 p-12 rounded-[3rem] flex flex-col justify-between border border-red-100 shadow-sm">
                            <ShieldCheck className="text-bank-primary" size={32} />
                            <div>
                                <h3 className="text-2xl font-bold mb-2 text-slate-900">Secure & Private</h3>
                                <p className="text-[#475569] font-medium">Military-grade JWT authentication for elite security.</p>
                            </div>
                        </div>

                        {/* Bento Item 4: Large with Stats */}
                        <div className="bento-item col-span-12 md:col-span-8 bg-slate-50 p-12 rounded-[3rem] flex flex-col md:flex-row items-center justify-between gap-8 border border-slate-100 shadow-sm">
                            <div className="flex-1">
                                <Users className="text-bank-primary mb-6" size={48} />
                                <h3 className="text-4xl font-bold mb-4 text-slate-900">Branch Analytics</h3>
                                <p className="text-[#475569] text-lg font-medium">Managers get live insights into lobby traffic and peak hours.</p>
                            </div>
                            <div className="flex items-end space-x-2 h-32">
                                {[0.4, 0.7, 0.5, 0.9, 0.6, 0.8, 0.5].map((h, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ height: 0 }}
                                        whileInView={{ height: `${h * 100}%` }}
                                        className="w-3 bg-bank-primary/30 rounded-t-sm"
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <Footer />
            </div>
        </Layout>
    );
};

export default LandingPage;
