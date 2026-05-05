/* eslint-disable react-hooks/set-state-in-effect */
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { 
    CheckCircle2, 
    XCircle, 
    Clock, 
    TrendingUp,
    AlertCircle,
    RefreshCcw
} from 'lucide-react';
import axios from 'axios';

import { useSocket } from '../context/SocketContext';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null); // eslint-disable-line no-unused-vars
    const socket = useSocket();
    const servedRef = useRef(null);
    const waitingRef = useRef(null);
    const cancelledRef = useRef(null);

    const animateValue = (ref, value) => {
        if (!ref.current) return;
        gsap.fromTo(ref.current, 
            { innerHTML: 0 }, 
            { 
                innerHTML: value, 
                duration: 2, 
                snap: { innerHTML: 1 },
                ease: "power3.out"
            }
        );
    };

    const fetchStats = useCallback(async () => {
        try {
            const res = await axios.get('/api/admin/stats', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setStats(res.data);
            
            if (res.data.overview) {
                animateValue(servedRef, res.data.overview.totalServed);
                animateValue(waitingRef, res.data.overview.totalWaiting);
                animateValue(cancelledRef, res.data.overview.totalCancelled);
            }
        } catch (err) {
            console.error(err);
        }
    }, []);

    useEffect(() => {
        fetchStats();
        
        if (socket) {
            socket.on('tokenGenerated', () => {
                setStats(prev => {
                    if (!prev) return prev;
                    const newVal = prev.overview.totalWaiting + 1;
                    animateValue(waitingRef, newVal);
                    return {
                        ...prev,
                        overview: { ...prev.overview, totalWaiting: newVal }
                    };
                });
            });

            socket.on('queueUpdate', () => {
                setStats(prev => {
                    if (!prev) return prev;
                    const newWaiting = Math.max(0, prev.overview.totalWaiting - 1);
                    const newServed = prev.overview.totalServed + 1;
                    animateValue(waitingRef, newWaiting);
                    animateValue(servedRef, newServed);
                    return {
                        ...prev,
                        overview: { ...prev.overview, totalWaiting: newWaiting, totalServed: newServed }
                    };
                });
            });
        }

        return () => {
            socket?.off('tokenGenerated');
            socket?.off('queueUpdate');
        };
    }, [socket, fetchStats]);

    const cards = [
        { 
            label: 'Total Served', 
            ref: servedRef, 
            icon: <CheckCircle2 className="text-emerald-500" />, 
            color: 'from-emerald-50 to-emerald-100/50',
            trend: '+12% from yesterday'
        },
        { 
            label: 'Currently Waiting', 
            ref: waitingRef, 
            icon: <Clock className="text-blue-500" />, 
            color: 'from-blue-50 to-blue-100/50',
            trend: 'Peak hour active'
        },
        { 
            label: 'Cancelled', 
            ref: cancelledRef, 
            icon: <XCircle className="text-red-500" />, 
            color: 'from-red-50 to-red-100/50',
            trend: '-5% improvement'
        }
    ];

    return (
        <div className="space-y-6 md:space-y-10">
            <header className="flex flex-col gap-2">
                <h1 className="text-2xl md:text-3xl font-black text-slate-900">System Overview</h1>
                <p className="text-slate-500 font-medium">Welcome back, Admin. Here's what's happening today.</p>
            </header>

            {/* Bento Grid Stats */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
                {cards.map((card, i) => (
                    <motion.div
                        key={card.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`md:col-span-4 bg-gradient-to-br ${card.color} p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-white shadow-xl shadow-slate-200/50 relative overflow-hidden group`}
                    >
                        <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-500">
                            {React.cloneElement(card.icon, { size: 80 })}
                        </div>
                        <div className="flex flex-col h-full justify-between gap-8">
                            <div className="p-3 bg-white w-fit rounded-2xl shadow-sm">
                                {React.cloneElement(card.icon, { size: 24 })}
                            </div>
                            <div>
                                <p className="text-xs md:text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">{card.label}</p>
                                <p className="text-4xl md:text-5xl font-black text-slate-900 flex items-baseline gap-2">
                                    <span ref={card.ref}>0</span>
                                </p>
                            </div>
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                                <TrendingUp size={14} />
                                {card.trend}
                            </div>
                        </div>
                    </motion.div>
                ))}

                {/* System Alert Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="md:col-span-8 bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 sm:gap-0"
                >
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500">
                            <AlertCircle size={32} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-slate-900">Branch Alert</h3>
                            <p className="text-slate-500 font-medium">Counter B-2 is currently offline due to staff break.</p>
                        </div>
                    </div>
                    <button className="px-6 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all">
                        Take Action
                    </button>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="md:col-span-4 bg-slate-900 p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] text-white flex flex-col justify-between overflow-hidden relative group"
                >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-600 rounded-full blur-[80px] opacity-20 -mr-16 -mt-16 group-hover:opacity-40 transition-opacity" />
                    <div>
                        <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                            Emergency Controls
                        </h3>
                        <p className="text-slate-400 text-sm">Force reset system state in case of connectivity issues.</p>
                    </div>
                    <button 
                        onClick={async () => {
                            if (window.confirm('CRITICAL: This will kick all managers off their counters. Proceed?')) {
                                try {
                                    await axios.post('/api/counters/reset', {}, {
                                        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                                    });
                                    alert('All counters have been reset successfully.');
                                } catch {
                                    alert('Failed to reset counters.');
                                }
                            }
                        }}
                        className="mt-8 w-full py-4 bg-red-600/10 border border-red-600/50 text-red-500 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                        <RefreshCcw size={16} />
                        Reset All Counters
                    </button>
                </motion.div>
            </div>
        </div>
    );
};

export default AdminDashboard;
