import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { MapPin, Clock, Landmark, User, ChevronRight, Wallet, ShieldCheck, Briefcase, CheckCircle, FileText } from 'lucide-react';
import Layout from '../components/Layout';
import { useAuth } from '../context/UseAuth';
import { useSocket } from '../context/SocketContext';
import axios from 'axios';

const getIconComponent = (iconName, size = 24) => {
    const icons = {
        Wallet: <Wallet size={size} />,
        Shield: <ShieldCheck size={size} />,
        ShieldCheck: <ShieldCheck size={size} />,
        Briefcase: <Briefcase size={size} />,
        FileText: <FileText size={size} />,
        Clock: <Clock size={size} />
    };
    return icons[iconName] || <Briefcase size={size} />;
};

// ─── NyxUI 3D Layered Service Card (User Side) ───────────────────────────────
const UserServiceCard = ({ service, requirements, onJoin }) => {
    const cardRef = useRef(null);
    const [isHovered, setIsHovered] = useState(false);
    const [isTapped, setIsTapped] = useState(false);   // mobile click-to-reveal

    const reqList = requirements
        ? requirements
            .split('\n')
            .map((line) => line.trim())
            .filter((line) => line !== '')
        : [];
    const serviceLabel = service.label || service.name || 'General Inquiry';

    // ── Mouse tracking (desktop 3D tilt) ──
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), { stiffness: 260, damping: 28 });
    const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), { stiffness: 260, damping: 28 });
    const shineX  = useTransform(mouseX, [-0.5, 0.5], ['-20%', '120%']);
    const shineY  = useTransform(mouseY, [-0.5, 0.5], ['-20%', '120%']);

    const handleMouseMove = (e) => {
        if (!cardRef.current) return;
        const r = cardRef.current.getBoundingClientRect();
        mouseX.set((e.clientX - r.left) / r.width - 0.5);
        mouseY.set((e.clientY - r.top) / r.height - 0.5);
    };
    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => { setIsHovered(false); mouseX.set(0); mouseY.set(0); };

    // Card accent per service
    const ACCENTS = {
        A: { glow: 'rgba(16,185,129,0.18)', color: 'bg-emerald-500/10 text-emerald-600', dot: 'bg-emerald-500' },
        B: { glow: 'rgba(59,130,246,0.18)',  color: 'bg-blue-500/10 text-blue-600',    dot: 'bg-blue-500'    },
        C: { glow: 'rgba(139,92,246,0.18)',  color: 'bg-violet-500/10 text-violet-600', dot: 'bg-violet-500'  },
    };
    const accent = ACCENTS[service.serviceType] || { glow: 'rgba(220,38,38,0.18)', color: 'bg-red-500/10 text-red-600', dot: 'bg-red-500' };

    // How tall the dark info panel needs to be
    const INFO_H = reqList.length > 0 ? Math.max(148, 68 + reqList.length * 30) : 0;
    const isRevealed = isHovered && reqList.length > 0; // desktop reveal state

    return (
        <div className="w-full">
            {/* ── Outer perspective wrapper (desktop 3D) ── */}
            <div
                ref={cardRef}
                onMouseMove={handleMouseMove}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                style={{ perspective: '1100px' }}
                className="w-full select-none hidden md:block"
            >
                <motion.div style={{ rotateX, rotateY, transformStyle: 'preserve-3d', paddingBottom: reqList.length > 0 ? INFO_H : 0 }} className="w-full relative">
                    {/* Glow halo */}
                    <motion.div
                        animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1.05 : 0.85 }}
                        transition={{ duration: 0.4 }}
                        style={{ background: `radial-gradient(ellipse 160% 110% at center, ${accent.glow}, transparent 65%)`, filter: 'blur(32px)' }}
                        className="absolute -inset-6 rounded-[3rem] pointer-events-none"
                    />

                    {/* ── LAYER 1 (back): Dark info panel ── */}
                    {reqList.length > 0 && (
                        <motion.div
                            animate={{ scale: isRevealed ? 1 : 0.97 }}
                            transition={{ type: 'spring', stiffness: 220, damping: 28 }}
                            style={{ translateZ: -28 }}
                            className="absolute inset-x-3 bottom-0 bg-[#0f172a] rounded-3xl px-6 pt-5 pb-6 shadow-2xl"
                        >
                            <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-[#DC2626]/60 to-transparent" />

                            {/* Service label */}
                            <div className="mb-3 pb-3 border-b border-white/5">
                                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold mb-0.5">For Service</p>
                                <p className="text-white font-black text-sm">{serviceLabel}</p>
                            </div>

                            {/* Required docs header */}
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-6 h-6 rounded-lg bg-[#DC2626]/20 flex items-center justify-center">
                                    <FileText size={12} className="text-[#DC2626]" />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">Required Documents</span>
                            </div>

                            {/* Doc list */}
                            <ul className="space-y-2">
                                {reqList.map((doc, i) => (
                                    <motion.li
                                        key={i}
                                        initial={{ opacity: 0, x: -8 }}
                                        animate={{ opacity: isRevealed ? 1 : 0, x: isRevealed ? 0 : -8 }}
                                        transition={{ delay: isRevealed ? 0.06 + i * 0.05 : 0, duration: 0.2 }}
                                        className="flex items-start gap-2"
                                    >
                                        <ChevronRight size={12} className="text-[#DC2626] mt-0.5 shrink-0" />
                                        <span className="text-slate-300 text-xs font-medium leading-snug">{doc}</span>
                                    </motion.li>
                                ))}
                            </ul>
                        </motion.div>
                    )}

                    {/* ── LAYER 2 (front): White card ── */}
                    <motion.button
                        onClick={() => onJoin(service)}
                        animate={{
                            y: isRevealed ? -(INFO_H - 16) : 0,
                            boxShadow: isHovered
                                ? '0 0 36px -6px rgba(220,38,38,0.22), 0 28px 72px -10px rgba(0,0,0,0.28), 0 0 0 1.5px rgba(220,38,38,0.15)'
                                : '0 4px 24px -4px rgba(0,0,0,0.1)',
                        }}
                        transition={{ type: 'spring', stiffness: 220, damping: 28 }}
                        style={{ translateZ: 20, minHeight: 200 }}
                        className="relative w-full text-left bg-white rounded-3xl p-6 border border-slate-100 flex flex-col gap-5 overflow-hidden cursor-pointer"
                    >
                        {/* Cursor shine */}
                        <motion.div
                            style={{ background: `radial-gradient(circle 380px at ${shineX} ${shineY}, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.15) 25%, transparent 60%)` }}
                            animate={{ opacity: isHovered ? 1 : 0 }}
                            transition={{ duration: 0.3 }}
                            className="absolute inset-0 pointer-events-none rounded-3xl"
                        />

                        {/* Accent bar */}
                        <motion.div
                            animate={{ scaleX: isHovered ? 1 : 0.25, opacity: isHovered ? 1 : 0.25 }}
                            style={{ background: `linear-gradient(to right, transparent, ${accent.dot.replace('bg-', '#')}, transparent)` }}
                            className="absolute top-0 left-8 right-8 h-[2px] rounded-full"
                        />

                        {/* Icon */}
                        <motion.div
                            animate={{ scale: isHovered ? 1.08 : 1 }}
                            className={`w-14 h-14 rounded-2xl ${accent.color} flex items-center justify-center shadow-inner`}
                        >
                            {service.icon}
                        </motion.div>

                        {/* Name + service label */}
                        <div>
                            <h3 className="text-2xl font-black text-slate-900 leading-none">{service.name.split(' (')[0]}</h3>
                            <div className="flex items-center gap-2 mt-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
                                <p className="text-slate-500 font-semibold text-sm">{serviceLabel}</p>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                            <div className="flex items-center gap-1.5 text-slate-400">
                                <Clock size={13} />
                                <span className="text-xs font-bold">~12 min wait</span>
                            </div>
                            <motion.div
                                animate={{ backgroundColor: isHovered ? '#DC2626' : '#0f172a', x: isHovered ? 2 : 0 }}
                                transition={{ duration: 0.22 }}
                                className="flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-black text-white"
                            >
                                Join Queue <ChevronRight size={13} />
                            </motion.div>
                        </div>
                    </motion.button>
                </motion.div>
            </div>

            {/* ── MOBILE: Flat card + tap to reveal ── */}
            <div className="md:hidden">
                <button
                    onClick={() => onJoin(service)}
                    className="w-full bg-white p-5 rounded-[2rem] flex items-center gap-4 border border-slate-100 shadow-xl shadow-slate-200/50 relative overflow-hidden active:scale-[0.98] transition-transform"
                >
                    <div className={`w-14 h-14 rounded-2xl ${accent.color} flex items-center justify-center shadow-inner shrink-0`}>
                        {service.icon}
                    </div>
                    <div className="flex-1 text-left">
                        <p className="font-black text-lg text-slate-900">{service.name.split(' (')[0]}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <div className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
                            <p className="text-slate-500 font-semibold text-sm">{serviceLabel}</p>
                        </div>
                        <p className="text-xs text-slate-400 font-bold mt-1">~12 min wait</p>
                    </div>
                    <div className="w-9 h-9 rounded-full bg-slate-900 flex items-center justify-center shrink-0">
                        <ChevronRight size={18} className="text-white" />
                    </div>
                </button>

                {/* Info toggle button */}
                {reqList.length > 0 && (
                    <button
                        onClick={() => setIsTapped(v => !v)}
                        className="mt-2 w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-[#0f172a]/5 border border-slate-100 text-[11px] font-black uppercase tracking-widest text-slate-500 active:bg-[#0f172a]/10 transition-colors"
                    >
                        <FileText size={12} className="text-[#DC2626]" />
                        {isTapped ? 'Hide Documents' : 'View Required Documents'}
                    </button>
                )}

                {/* Expandable dark info box */}
                <AnimatePresence>
                    {isTapped && reqList.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.26 }}
                            className="overflow-hidden"
                        >
                            <div className="mt-2 bg-[#0f172a] rounded-2xl p-5 border border-white/5">
                                {/* Service label in info box */}
                                <div className="mb-3 pb-3 border-b border-white/5">
                                    <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold mb-0.5">For Service</p>
                                    <p className="text-white font-black text-sm">{serviceLabel}</p>
                                </div>
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-6 h-6 rounded-lg bg-[#DC2626]/20 flex items-center justify-center">
                                        <FileText size={12} className="text-[#DC2626]" />
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">Required Documents</span>
                                </div>
                                <ul className="space-y-2.5">
                                    {reqList.map((doc, i) => (
                                        <li key={i} className="flex items-start gap-2">
                                            <ChevronRight size={13} className="text-[#DC2626] mt-0.5 shrink-0" />
                                            <span className="text-slate-300 text-sm font-medium leading-snug">{doc}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const UserMobile = () => {
    const { user } = useAuth();
    const [services, setServices] = useState([]);
    const [activeToken, setActiveToken] = useState(null);
    const [selectedService, setSelectedService] = useState(null);
    const [loading, setLoading] = useState(true);
    const [branchId, setBranchId] = useState(null);
    const socket = useSocket();

    // Audio Chime
    const chimeRef = React.useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'));

    const fetchData = async () => {
        try {
            const resBranches = await axios.get('/api/admin/branches', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            if (resBranches.data.length > 0) setBranchId(resBranches.data[0]._id);

            try {
                const resCatalog = await axios.get('/api/counters/catalog');
                const cards = resCatalog.data.map((item) => ({
                    id: item.counterId,
                    name: item.counterName,
                    label: item.displayName,
                    icon: getIconComponent(item.icon, 24),
                    serviceType: item.serviceType,
                    requirements: item.requirements || ''
                }));
                setServices(cards);

                try {
                    const resToken = await axios.get('/api/queue/my-token', {
                        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                    });
                    if (resToken.data) {
                        setActiveToken(resToken.data);
                        setSelectedService(cards.find((s) => s.serviceType === resToken.data.serviceType) || null);
                    }
                } catch { console.error('No active token'); }
            } catch { console.error('Failed to fetch requirements'); }

            setLoading(false);
        } catch { setLoading(false); }
    };

    // Initial bootstrap from backend catalog + token state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { fetchData(); }, []);

    useEffect(() => {
        if (socket && activeToken) {
            socket.on('queueUpdate', (data) => {
                if (data.tokenDisplay === activeToken.tokenDisplay && data.status === 'serving') {
                    setActiveToken(prev => ({ ...prev, status: 'serving', assignedCounter: data.counter }));
                    if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
                    chimeRef.current.play().catch(() => {});
                    if (Notification.permission === 'granted') {
                        new Notification('Your Turn!', {
                            body: `Token ${data.tokenDisplay}, please proceed to ${data.counter}.`,
                            icon: '/vite.svg',
                        });
                    }
                }
                if (data.tokenDisplay === activeToken.tokenDisplay && data.status === 'served') {
                    setActiveToken(prev => ({ ...prev, status: 'served' }));
                    setTimeout(() => { setActiveToken(null); setSelectedService(null); }, 3000);
                }
                if (data.reset && data.serviceType === activeToken.serviceType) {
                    setActiveToken(null); setSelectedService(null);
                    alert('The service queue has been reset by the administrator.');
                }
            });
        }
        return () => socket?.off('queueUpdate');
    }, [socket, activeToken]);

    const handleJoinQueue = async (service) => {
        if (!branchId) { alert('No active branches found.'); return; }
        try {
            const res = await axios.post('/api/queue/join', {
                businessId: branchId, serviceType: service.serviceType
            }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
            setActiveToken(res.data.entry);
            setSelectedService(service);
            if ('Notification' in window && Notification.permission !== 'granted') Notification.requestPermission();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to join queue');
        }
    };

    const handleCancel = async () => {
        if (!window.confirm('Are you sure you want to cancel your spot in line?')) return;
        try {
            await axios.post('/api/queue/cancel', {}, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
            setActiveToken(null); setSelectedService(null);
            localStorage.removeItem('activeToken'); localStorage.removeItem('currentToken');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to cancel spot.');
        }
    };

    if (loading) return <div className="flex h-screen items-center justify-center font-black text-red-600">Loading...</div>;

    // ── Served Screen ──
    if (activeToken && activeToken.status === 'served') {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-['Outfit'] text-center">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    className="bg-white rounded-[3rem] p-12 shadow-2xl max-w-sm w-full space-y-8 border border-emerald-100"
                >
                    <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle className="text-emerald-500" size={48} />
                    </div>
                    <div className="space-y-4">
                        <h1 className="text-2xl md:text-4xl font-black text-slate-900">Service Complete</h1>
                        <p className="text-slate-500 font-medium leading-relaxed">
                            Your transaction at <span className="text-[#DC2626] font-bold">{activeToken.assignedCounter}</span> is finished. Thank you!
                        </p>
                    </div>
                    <button onClick={() => { setActiveToken(null); setSelectedService(null); }}
                        className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 transition-all">
                        Back to Menu
                    </button>
                </motion.div>
            </div>
        );
    }

    // ── Service Selection Screen (3D Cards) ──
    if (!activeToken) {
        return (
            <Layout>
                <div className="min-h-screen bg-slate-50 font-['Outfit'] overflow-x-hidden">
                    <div className="max-w-2xl mx-auto px-4 md:px-6 pt-10 pb-6 space-y-2">
                        <p className="text-[#DC2626] font-bold uppercase tracking-widest text-sm">Welcome back, {user?.name}</p>
                        <h1 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight">Where can we help<br />you today?</h1>
                        <p className="text-slate-400 text-sm font-medium pt-1">
                            Hover a card to preview documents. Tap to join the queue.
                        </p>
                    </div>

                    {/* 3D Service Cards */}
                    <div className="max-w-2xl mx-auto px-4 md:px-6 pb-16" style={{ paddingBottom: '8rem' }}>
                        <motion.div
                            variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.12 } } }}
                            initial="hidden"
                            animate="visible"
                            className="space-y-6"
                        >
                            {services.map(service => (
                                <motion.div
                                    key={service.id}
                                    variants={{ hidden: { y: 30, opacity: 0 }, visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 90, damping: 16 } } }}
                                >
                                    <UserServiceCard
                                        service={service}
                                        requirements={service.requirements || ''}
                                        onJoin={handleJoinQueue}
                                    />
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>
                </div>
            </Layout>
        );
    }

    // ── Active Token Screen ──
    return (
        <Layout>
            <div className="max-w-md mx-auto p-6 space-y-8 bg-white min-h-screen text-slate-900 font-['Outfit']">
                <header className="flex justify-between items-center border-b border-slate-100 pb-6">
                    <div>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1">Queueing Status</p>
                        <h1 className="text-2xl font-black text-slate-900">{activeToken.business?.businessName || 'Downtown Branch'}</h1>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center shadow-lg shadow-slate-900/20">
                        <User className="text-white" size={24} />
                    </div>
                </header>

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    className="bg-gradient-to-br from-[#DC2626] to-[#991B1B] p-10 rounded-[3rem] relative overflow-hidden shadow-2xl shadow-red-500/30"
                >
                    <div className="absolute top-0 right-0 p-8">
                        <div className={`w-4 h-4 rounded-full animate-ping opacity-75 ${activeToken.status === 'serving' ? 'bg-emerald-400' : 'bg-white'}`} />
                    </div>
                    <h3 className="text-white/60 font-black mb-4 uppercase tracking-[0.3em] text-[10px] italic">
                        {activeToken.status === 'serving' ? 'Currently Serving' : 'Your Spot In Line'}
                    </h3>
                    <AnimatePresence mode="wait">
                        <motion.span key={activeToken.tokenDisplay} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                            className="text-[7rem] font-black text-white leading-none tracking-tighter block">
                            {activeToken.tokenDisplay}
                        </motion.span>
                    </AnimatePresence>
                    <div className="mt-8 flex items-center space-x-3 text-xs text-white/80 font-black uppercase tracking-widest">
                        <div className="p-2 bg-white/10 rounded-lg"><Clock size={16} /></div>
                        <span>{activeToken.status === 'serving' ? 'Proceed to counter' : 'Est. Wait: 12 mins'}</span>
                    </div>
                </motion.div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-6 rounded-3xl flex flex-col space-y-4 border border-slate-100 shadow-sm">
                        <Landmark size={24} className="text-[#DC2626]" />
                        <div>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-tight">Service Line</p>
                            <p className="font-black text-slate-900 text-lg">{selectedService?.label || selectedService?.name || activeToken.serviceType}</p>
                        </div>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-3xl flex flex-col space-y-4 border border-slate-100 shadow-sm">
                        <MapPin size={24} className="text-[#DC2626]" />
                        <div>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-tight">Status</p>
                            <p className="font-black text-[#DC2626] text-lg uppercase italic">{activeToken.status}</p>
                        </div>
                    </div>
                </div>

                <button onClick={handleCancel}
                    className="w-full py-5 rounded-2xl bg-white border-2 border-slate-100 text-slate-400 font-black text-sm uppercase tracking-[0.2em] hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all active:scale-[0.98]">
                    Cancel Spot
                </button>
            </div>
        </Layout>
    );
};

export default UserMobile;
