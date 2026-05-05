import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Wallet, Shield, Briefcase, ChevronRight, User, CheckCircle2, AlertCircle, FileText, Clock } from 'lucide-react';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/UseAuth'
import { useAlert } from '../context/AlertContext';

// Icon mapping function
const getIconComponent = (iconName, size = 32) => {
    const icons = {
        'Wallet': <Wallet size={size} />,
        'Shield': <Shield size={size} />,
        'Briefcase': <Briefcase size={size} />,
        'FileText': <FileText size={size} />,
        'Clock': <Clock size={size} />,
    };
    return icons[iconName] || <Briefcase size={size} />;
};

// Color mapping function
const getColorClass = (colorClass) => {
    const colorMap = {
        'bg-emerald-500': 'bg-emerald-500/10 text-emerald-600',
        'bg-blue-500': 'bg-blue-500/10 text-blue-600',
        'bg-violet-500': 'bg-violet-500/10 text-violet-600',
        'bg-red-500': 'bg-red-500/10 text-red-600',
        'bg-amber-500': 'bg-amber-500/10 text-amber-600',
        'bg-slate-500': 'bg-slate-500/10 text-slate-600',
    };
    return colorMap[colorClass] || 'bg-slate-500/10 text-slate-600';
};

// ─── Simple Teller Counter Card ───────────────────────────────────────────────
const TellerCard = ({ card, isMySession, isOccupiedByOther, onSelect }) => (
    <motion.div
        variants={{
            hidden: { y: 20, opacity: 0 },
            visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100, damping: 15 } }
        }}
    >
        <motion.button
            disabled={isOccupiedByOther}
            onClick={() => onSelect(card)}
            whileHover={!isOccupiedByOther ? { y: -4 } : {}}
            whileTap={!isOccupiedByOther ? { scale: 0.98 } : {}}
            className={`
                w-full text-left bg-white p-8 md:p-10 rounded-3xl
                border shadow-xl shadow-slate-200/50
                flex flex-col space-y-8 relative overflow-hidden
                transition-all duration-300 group
                ${isOccupiedByOther ? 'opacity-50 grayscale cursor-not-allowed border-slate-100' : 'hover:border-[#DC2626]/40 hover:shadow-2xl border-slate-100'}
                ${isMySession ? 'ring-2 ring-[#DC2626]/40 border-[#DC2626]/20' : ''}
            `}
        >
            {/* Accent line */}
            <div className="absolute top-0 left-8 right-8 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#DC2626]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            {/* Badges */}
            {isOccupiedByOther && (
                <div className="absolute top-5 right-5 flex items-center gap-1.5 px-3 py-1.5 bg-red-50 border border-red-100 text-red-600 rounded-xl text-[10px] font-black uppercase tracking-widest">
                    <User size={11} /> In Use
                </div>
            )}
            {isMySession && (
                <div className="absolute top-5 right-5 flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-[10px] font-black uppercase tracking-widest animate-pulse">
                    <CheckCircle2 size={11} /> Active
                </div>
            )}

            {/* Icon */}
            <div className={`w-20 h-20 rounded-2xl ${card.color} flex items-center justify-center shadow-inner`}>
                {card.icon}
            </div>

            {/* Name */}
            <div>
                <h3 className="text-3xl font-black text-slate-900">{card.name}</h3>
                <p className="text-[#DC2626] font-bold uppercase tracking-widest text-sm mt-1">{card.service}</p>
            </div>

            {/* Footer */}
            <div className="flex justify-between items-center pt-6 border-t border-slate-50">
                <span className="text-xs uppercase tracking-widest text-slate-400 font-black">
                    {isOccupiedByOther ? 'Line Busy' : isMySession ? 'Resume Session' : 'Select Line'}
                </span>
                {!isOccupiedByOther
                    ? <ChevronRight className="group-hover:translate-x-2 transition-transform text-[#DC2626]" size={20} />
                    : <AlertCircle size={18} className="text-slate-300" />
                }
            </div>
        </motion.button>
    </motion.div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────
const CounterSelection = ({ onSelect }) => {
    const { showAlert } = useAlert();
    const [counters, setCounters] = useState([]);
    const [services, setServices] = useState([]);
    const socket = useSocket();
    const { user, checkSession } = useAuth();

    const fetchServices = useCallback(async () => {
        try {
            if (user?.role !== 'admin') {
                setServices([]);
                return;
            }
            const token = localStorage.getItem('token');
            if (!token) {
                setServices([]);
                return;
            }
            const res = await axios.get('/api/admin/services', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setServices(res.data);
        } catch (e) {
            // Managers/tellers may not have access to admin service APIs.
            if (e?.response?.status === 401 || e?.response?.status === 403) {
                setServices([]);
                return;
            }
            console.error('Failed to fetch services');
        }
    }, [user]);

    const fetchCounters = useCallback(async () => {
        try {
            const res = await axios.get('/api/counters');
            setCounters(res.data);
        } catch {
            console.error('Failed to fetch counters');
        }
    }, []);

    useEffect(() => {
        localStorage.removeItem('assignedCounter');
        localStorage.removeItem('activeCounter');
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchServices();
        fetchCounters();
        if (socket) {
            socket.on('counterStatusChanged', fetchCounters);
            socket.on('allCountersReset', fetchCounters);
        }
        return () => {
            if (socket) {
                socket.off('counterStatusChanged', fetchCounters);
                socket.off('allCountersReset', fetchCounters);
            }
        };
    }, [socket, user?.role, fetchServices, fetchCounters]);

    const handleSelect = async (card) => {
        if (!checkSession()) {
            showAlert('Your session has expired. Please log in again.', 'error');
            return;
        }
        const dbCounter = counters.find(c => c.name === card.name);
        if (!dbCounter) {
            showAlert('Counter not found. Please refresh.', 'warning');
            fetchCounters();
            return;
        }
        const myId = user?.id?.toString();
        const occupantId = dbCounter?.currentTellerId?.toString();
        if (dbCounter?.isOccupied && occupantId && occupantId !== myId) {
            showAlert('This counter is currently being used by another staff member.', 'warning');
            return;
        }
        try {
            await axios.post('/api/counters/occupy', { counterId: dbCounter._id }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            onSelect({ ...card, dbId: dbCounter._id, serviceType: dbCounter.serviceType });
        } catch (err) {
            showAlert(err.response?.data?.message || 'Failed to occupy counter', 'error');
            fetchCounters();
        }
    };

    // Build service cards from database services and map to counters
    const serviceCards = (services.length > 0 ? services : counters).map((item) => {
        if (services.length > 0) {
            return {
                id: item._id,
                name: item.name,
                service: item.description,
                icon: getIconComponent(item.icon, 32),
                color: getColorClass(item.color),
                serviceId: item._id
            };
        }

        return {
            id: item._id,
            name: item.name,
            service: item.serviceType || '',
            icon: getIconComponent('', 32),
            color: getColorClass(''),
            serviceId: item.serviceId || item._id
        };
    });

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-10 bg-slate-50 font-['Outfit'] overflow-x-hidden">
            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-12 md:mb-16 space-y-3 max-w-xl px-4"
            >
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#DC2626]/10 rounded-full border border-[#DC2626]/15">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#DC2626] animate-pulse" />
                    <span className="text-[#DC2626] uppercase tracking-[0.3em] font-black text-[10px]">Staff Portal</span>
                </div>
                <h1 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight">Assign Your Counter</h1>
                <p className="text-slate-500 font-medium text-sm md:text-base">Select your designated service line to begin serving customers.</p>
            </motion.header>

            <motion.div
                variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.12 } } }}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-5xl w-full"
            >
                {serviceCards.length > 0 ? serviceCards.map(card => {
                    const dbCounter = counters.find(c => c.name === card.name);
                    const myId = user?.id?.toString();
                    const isMySession = dbCounter?.isOccupied && dbCounter?.currentTellerId?.toString() === myId;
                    const isOccupiedByOther = dbCounter?.isOccupied && !isMySession;
                    return (
                        <TellerCard
                            key={card.id}
                            card={card}
                            isMySession={isMySession}
                            isOccupiedByOther={isOccupiedByOther}
                            onSelect={handleSelect}
                        />
                    );
                }) : (
                    <div className="col-span-full text-center py-12">
                        <p className="text-slate-500 font-medium">Loading services...</p>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default CounterSelection;
