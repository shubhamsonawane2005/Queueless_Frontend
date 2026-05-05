import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Landmark, Volume2, BellRing, Info, Clock, Users } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { AnimatePresence, motion } from 'framer-motion';
import axios from 'axios';

const PublicDisplay = () => {
    const tickerRef = useRef();
    const [statusData, setStatusData] = useState({
        counters: [],
        recentTokens: [],
        waitingTokens: [],
        totalWaiting: 0,
        businessName: 'QueueLess Bank',
        settings: null
    });
    const [currentTime, setCurrentTime] = useState(new Date());
    const socket = useSocket();
    const audioRef = useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'));

    const announceToken = (token, counterId) => {
        if (!('speechSynthesis' in window)) return;
        
        // Find counter name for announcement
        const msg = new SpeechSynthesisUtterance();
        msg.text = `Token number ${token.split('').join(' ')}, please proceed to ${counterId}`;
        msg.rate = 0.9;
        msg.pitch = 1;
        window.speechSynthesis.speak(msg);
    };

    useEffect(() => {
        let isMounted = true;
        const fetchStatus = async () => {
            try {
                const res = await axios.get('/api/queue/display-status');
                if (isMounted) setStatusData(res.data);
            } catch {
                console.error('Failed to fetch display status');
            }
        };

        fetchStatus();
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        
        // GSAP Ticker Animation
        const tickerCtx = gsap.context(() => {
            if (tickerRef.current) {
                gsap.to(tickerRef.current, {
                    x: "-50%",
                    duration: 30,
                    repeat: -1,
                    ease: "none"
                });
            }
        });

        if (socket) {
            socket.on('queueUpdate', (data) => {
                // Refresh data for any queue change (Join, Call, Cancel)
                fetchStatus();

                if (data.status === 'serving') {
                    // 1. Play Chime
                    audioRef.current.play().catch(() => console.log("Audio blocked"));
                    
                    // 2. Voice Announcement
                    announceToken(data.tokenDisplay, data.counter);
                }
            });
        }

        return () => {
            isMounted = false;
            clearInterval(timer);
            socket?.off('queueUpdate');
            tickerCtx.revert();
        };
    }, [socket]);

    const getServiceTypeLabel = (type) => {
        const labels = { 'A': 'Cash Deposit', 'B': 'Account/KYC', 'C': 'Loans/Mgmt' };
        return labels[type] || 'General';
    };

    return (
        <div className="h-screen bg-slate-900 flex flex-col overflow-hidden select-none text-white font-['Outfit']">
            {/* Top Bar - Premium Dark Mode */}
            <header className="p-6 md:p-10 bg-slate-900 border-b border-slate-800 flex flex-col md:flex-row justify-between items-center relative z-20 shadow-2xl gap-6 md:gap-0">
                <div className="flex items-center space-x-8">
                    <div className="w-16 h-16 rounded-2xl bg-[#DC2626] flex items-center justify-center shadow-xl shadow-red-500/20 animate-pulse">
                        <Landmark size={36} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter italic text-white text-center md:text-left">{statusData.businessName}</h1>
                        <div className="flex items-center justify-center md:justify-start gap-3">
                            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                            <p className="text-[#DC2626] uppercase tracking-[0.4em] text-xs font-black">Live Display System • Institutional</p>
                        </div>
                    </div>
                </div>
                <div className="text-center md:text-right flex items-center gap-10">
                    <div className="text-center md:text-right">
                        <p className="text-4xl md:text-6xl font-black tabular-nums text-white leading-none mb-1">
                            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </p>
                        <p className="text-[#DC2626] font-bold tracking-widest uppercase text-xs">
                            {currentTime.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex flex-col lg:flex-row p-4 md:p-10 gap-6 md:gap-10 relative z-10 overflow-y-auto md:overflow-hidden">
                {/* Now Serving - Large Grid */}
                <div className="flex-[2] bg-slate-800/50 backdrop-blur-xl p-6 md:p-10 rounded-[2rem] md:rounded-[3.5rem] border border-slate-700/50 flex flex-col shadow-2xl">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 md:gap-0 mb-6 md:mb-10 border-b border-slate-700/50 pb-6 md:pb-8">
                        <h2 className="text-2xl md:text-3xl uppercase tracking-[0.2em] text-[#DC2626] font-black flex items-center gap-4">
                            <BellRing size={36} className="animate-bounce" />
                            Now Serving
                        </h2>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-3 px-4 py-2 bg-slate-900 rounded-xl border border-slate-700">
                                <Users size={20} className="text-slate-400" />
                                <span className="text-sm font-black text-slate-300 uppercase tracking-widest">{statusData.totalWaiting} Waiting</span>
                            </div>
                            <div className="flex items-center space-x-2 text-slate-500">
                                <Volume2 size={24} />
                                <span className="text-xs font-bold uppercase tracking-widest">Voice Enabled</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 overflow-y-auto pr-2 md:pr-4 custom-scrollbar">
                        <AnimatePresence mode="popLayout">
                            {statusData.counters.map((counter) => (
                                <motion.div 
                                    key={counter._id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className={`p-6 md:p-10 rounded-[2rem] md:rounded-[2.5rem] border-2 transition-all relative overflow-hidden ${counter.isOccupied ? 'bg-white border-[#DC2626]' : 'bg-slate-900/50 border-slate-800 opacity-40'}`}
                                >
                                    {counter.isOccupied && (
                                        <div className="absolute top-0 right-0 p-6">
                                            <div className="w-3 h-3 bg-[#DC2626] rounded-full animate-ping" />
                                        </div>
                                    )}
                                    <div className="flex flex-col h-full justify-between">
                                        <div>
                                            <p className={`text-xs font-black uppercase tracking-[0.3em] mb-4 ${counter.isOccupied ? 'text-slate-400' : 'text-slate-600'}`}>
                                                {counter.name}
                                            </p>
                                            <p className={`text-xl font-bold uppercase tracking-widest ${counter.isOccupied ? 'text-[#DC2626]' : 'text-slate-700'}`}>
                                                {getServiceTypeLabel(counter.serviceType)}
                                            </p>
                                        </div>
                                        <div className="mt-8">
                                            <AnimatePresence mode="wait">
                                                <motion.span 
                                                    key={counter.currentServingToken || 'empty'}
                                                    initial={{ y: 20, opacity: 0 }}
                                                    animate={{ y: 0, opacity: 1 }}
                                                    className={`text-6xl md:text-9xl font-black leading-none tracking-tighter ${counter.isOccupied ? 'text-slate-900' : 'text-slate-800'}`}
                                                >
                                                    {counter.isOccupied ? (counter.currentServingToken || '---') : 'OFFLINE'}
                                                </motion.span>
                                            </AnimatePresence>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Sidebar - Recently Called & Next Up */}
                <div className="flex-1 flex flex-col gap-6 md:gap-10 overflow-hidden">
                    {/* Next Up Section */}
                    <div className="bg-slate-800/80 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-slate-700 shadow-xl flex flex-col min-h-[300px] md:h-1/2">
                        <h3 className="text-xl uppercase tracking-[0.2em] text-[#DC2626] mb-6 font-black flex items-center gap-2">
                            <Clock size={20} />
                            Next Up
                        </h3>
                        <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                            <AnimatePresence mode="popLayout">
                                {statusData.waitingTokens.length > 0 ? (
                                    statusData.waitingTokens.map((token) => (
                                        <motion.div 
                                            key={token._id}
                                            initial={{ x: 20, opacity: 0 }}
                                            animate={{ x: 0, opacity: 1 }}
                                            className="flex justify-between items-center p-4 bg-slate-900/50 rounded-2xl border border-slate-700/50"
                                        >
                                            <span className="text-3xl font-black text-white">{token.tokenDisplay}</span>
                                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Waiting</span>
                                        </motion.div>
                                    ))
                                ) : (
                                    <p className="text-slate-600 font-bold italic py-4">No one in queue...</p>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* History Section */}
                    <div className="bg-slate-900/50 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-slate-800 flex flex-col min-h-[300px] md:h-1/2">
                        <h3 className="text-xl uppercase tracking-[0.2em] text-slate-500 mb-6 font-black">Recently Called</h3>
                        <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                            <AnimatePresence mode="popLayout">
                                {statusData.recentTokens.map((token) => (
                                    <motion.div 
                                        key={token._id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="flex justify-between items-center p-4 bg-slate-800/20 rounded-2xl border border-slate-700/50 opacity-60"
                                    >
                                        <span className="text-2xl font-bold text-slate-300">{token.tokenDisplay}</span>
                                        <span className="text-[10px] text-slate-600 font-bold uppercase">Counter {token.assignedCounter}</span>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </main>

            {/* Bottom Live Ticker */}
            <div className="h-20 md:h-28 bg-white border-t border-slate-200 flex items-center overflow-hidden relative z-30 shadow-2xl">
                <div className="h-full bg-[#DC2626] px-6 md:px-12 flex items-center z-40 relative shadow-2xl">
                    <div className="flex items-center space-x-2 md:space-x-4 text-white">
                        <Info size={24} className="md:w-9 md:h-9" strokeWidth={3} />
                        <span className="text-lg md:text-2xl font-black uppercase tracking-[0.2em] italic hidden sm:block">Live Updates</span>
                    </div>
                </div>
                <div ref={tickerRef} className="flex whitespace-nowrap space-x-24 px-24 items-center">
                    {[1, 2].map((group) => (
                        <div key={group} className="flex items-center space-x-24">
                            <span className="text-3xl font-black text-slate-900 tracking-tight uppercase italic flex items-center gap-4">
                                <Clock className="text-[#DC2626]" />
                                Welcome to {statusData.businessName} • Please wait for your turn • Fast & Efficient Banking Services
                            </span>
                            <div className="w-4 h-4 rotate-45 bg-[#DC2626] shadow-lg" />
                            <span className="text-3xl font-black text-slate-900 tracking-tight uppercase italic flex items-center gap-4">
                                <Landmark className="text-[#DC2626]" />
                                Contact our Manager for Home Loans starting at 8.5%
                            </span>
                            <div className="w-4 h-4 rotate-45 bg-[#DC2626] shadow-lg" />
                        </div>
                    ))}
                </div>
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #334155;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #475569;
                }
            `}</style>
        </div>
    );
};

export default PublicDisplay;
