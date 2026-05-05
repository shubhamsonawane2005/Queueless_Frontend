import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, ChevronRight, BarChart2, Users, Clock, Landmark, LogOut } from 'lucide-react';
import Layout from '../components/Layout';
import CounterSelection from '../components/CounterSelection';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/UseAuth';
import axios from 'axios';
import { useAlert } from '../context/AlertContext';

const sanitizeCounterForStorage = (counter) => {
    if (!counter) return null;

    return {
        id: counter.id,
        dbId: counter.dbId,
        name: counter.name,
        service: counter.service,
        serviceType: counter.serviceType,
        serviceId: counter.serviceId,
        color: counter.color
    };
};

const TellerDashboard = ({ selectionMode = false }) => {
    const { user } = useAuth();
    const { showAlert, showConfirm } = useAlert();
    const socket = useSocket();
    const navigate = useNavigate();
    const [assignedCounter, setAssignedCounter] = useState(() => {
        const saved = localStorage.getItem('assignedCounter') || localStorage.getItem('activeCounter');
        return saved ? JSON.parse(saved) : null;
    });
    const [isPaused, setIsPaused] = useState(false);
    const [currentToken, setCurrentToken] = useState(0);

    const handleCleanup = useCallback(() => {
        localStorage.removeItem('assignedCounter');
        localStorage.removeItem('activeCounter');
        setAssignedCounter(null);
        navigate('/teller/select-counter');
    }, [navigate]);

    const verifyCounterOccupancy = useCallback(async () => {
        if (!assignedCounter?.dbId) return;
        try {
            const res = await axios.get('/api/counters');
            const dbCounter = res.data.find(c => c._id === assignedCounter.dbId);
            const isOccupant = dbCounter?.currentTellerId?.toString() === user?.id?.toString();
            
            if (!dbCounter?.isOccupied || !isOccupant) {
                showAlert('Session expired or counter taken by someone else.', 'error');
                handleCleanup();
            }
        } catch {
            console.error('Safety check failed');
        }
    }, [assignedCounter, user, showAlert, handleCleanup]);

    useEffect(() => {
        if (assignedCounter) {
            localStorage.setItem('assignedCounter', JSON.stringify(sanitizeCounterForStorage(assignedCounter)));
            setTimeout(verifyCounterOccupancy, 500);
        } else {
            localStorage.removeItem('assignedCounter');
        }

        if (socket && assignedCounter) {
            socket.emit('joinServiceRoom', assignedCounter.serviceType || assignedCounter.id);
            socket.on('allCountersReset', () => {
                showAlert('System Administrator has reset all counters.', 'warning', 'Counters Reset');
                handleCleanup();
            });
        }

        const handleTabClose = () => {
            if (assignedCounter?.dbId) {
                const body = JSON.stringify({ counterId: assignedCounter.dbId });
                navigator.sendBeacon('/api/counters/release', body);
            }
        };

        window.addEventListener('beforeunload', handleTabClose);
        return () => {
            window.removeEventListener('beforeunload', handleTabClose);
            socket?.off('allCountersReset');
        };
    }, [socket, assignedCounter, showAlert, handleCleanup, verifyCounterOccupancy]);

    useEffect(() => {
        // Force redirect logic
        if (!selectionMode && !assignedCounter) {
            navigate('/teller/select-counter');
        } else if (selectionMode && assignedCounter) {
            navigate('/teller/dashboard');
        }
    }, [selectionMode, assignedCounter, navigate]);

    const handleReleaseCounter = () => {
        showConfirm('Are you sure you want to end your counter session?', async () => {
            try {
                await axios.post('/api/counters/release', { counterId: assignedCounter.dbId }, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                handleCleanup();
            } catch {
                handleCleanup();
            }
        });
    };

    const handleCallNext = async () => {
        try {
            const res = await axios.post('/api/queue/next', {
                serviceType: assignedCounter.serviceType || assignedCounter.id,
                counterId: assignedCounter.name
            }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            if (!res.data?.token) {
                showAlert('No more guests in line.', 'info');
                return;
            }
            setCurrentToken(res.data.token);
        } catch (e) {
            console.error(e);
            showAlert('Failed to call next guest.', 'error');
        }
    };

    if (selectionMode) {
        return (
            <CounterSelection onSelect={(card) => {
                const serializableCard = sanitizeCounterForStorage(card);
                setAssignedCounter(serializableCard);
                localStorage.setItem('assignedCounter', JSON.stringify(serializableCard));
                localStorage.setItem('activeCounter', JSON.stringify(serializableCard));
                navigate('/teller/dashboard');
            }} />
        );
    }

    if (!assignedCounter) return null;
    
    return (
        <Layout>
            <div className="p-4 md:p-8 space-y-8 bg-white min-h-screen text-slate-900 font-['Outfit'] max-w-full overflow-x-hidden">
                <header className="flex justify-between items-end border-b border-slate-100 pb-8">
                    <div className="flex items-center space-x-6">
                        <button onClick={() => setAssignedCounter(null)} className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors shadow-sm group">
                            <Landmark className="text-[#DC2626] group-hover:scale-110 transition-transform" size={24} />
                        </button>
                        <div>
                            <h1 className="text-3xl font-black text-slate-900">{assignedCounter.name} Dashboard</h1>
                            <p className="text-[#DC2626] uppercase tracking-widest text-sm font-bold">{assignedCounter.service} • Downtown Branch</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center space-x-6">
                        <button 
                            onClick={handleReleaseCounter}
                            className="flex items-center gap-2 px-6 py-3 bg-[#DC2626] text-white rounded-xl font-black text-sm uppercase tracking-widest shadow-lg shadow-red-500/20 hover:bg-[#B91C1C] transition-all"
                        >
                            <LogOut size={18} />
                            End Session
                        </button>
                        <div className="w-px h-10 bg-slate-200" />
                        <div className="flex space-x-8 text-right">
                            <div>
                                <p className="text-xs text-slate-400 uppercase font-black tracking-widest">Active Token</p>
                                <p className="text-4xl font-black text-slate-900">#{currentToken || '---'}</p>
                            </div>
                        </div>
                    </div>
                </header>

                <AnimatePresence mode="wait">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-1 md:grid-cols-12 gap-8"
                    >
                        {/* Main Controls */}
                        <div className="md:col-span-8 space-y-8">
                            <div className="bg-slate-50 p-8 md:p-16 rounded-[2rem] md:rounded-[3rem] flex flex-col items-center text-center space-y-6 md:space-y-10 relative overflow-hidden border border-slate-100 shadow-xl shadow-slate-200/50">
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#DC2626] to-transparent opacity-30" />
                                
                                <h2 className="text-slate-400 uppercase tracking-[0.4em] font-black text-xs md:text-sm italic">Next Priority Guest</h2>
                                <div className="relative">
                                    <div className="absolute -inset-16 bg-red-500/5 rounded-full blur-[100px] animate-pulse" />
                                    <span className="text-7xl md:text-[12rem] font-black text-slate-900 relative leading-none tracking-tighter">
                                        {currentToken ? `#${currentToken}` : 'READY'}
                                    </span>
                                </div>
                                
                                <div className="flex flex-col sm:flex-row gap-4 sm:space-x-6 w-full max-w-2xl">
                                    <button 
                                        onClick={handleCallNext}
                                        className="flex-1 py-6 md:py-8 bg-[#DC2626] text-white rounded-[2rem] font-black text-xl md:text-2xl flex items-center justify-center space-x-4 hover:bg-[#B91C1C] transition-all shadow-xl shadow-red-500/30 hover:-translate-y-1"
                                    >
                                        <ChevronRight size={32} className="hidden sm:block" />
                                        <span>CALL NEXT GUEST</span>
                                    </button>
                                    <button 
                                        onClick={() => setIsPaused(!isPaused)}
                                        className={`w-full sm:w-28 h-20 sm:h-28 rounded-[2rem] flex items-center justify-center border-2 transition-all ${isPaused ? 'bg-red-500/10 border-red-500 text-red-500' : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-400 shadow-sm'}`}
                                    >
                                        {isPaused ? <Play size={40} fill="currentColor" /> : <Pause size={40} fill="currentColor" />}
                                    </button>
                                </div>
                            </div>

                            {/* Analytics Footer */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
                                <div className="bg-white p-6 md:p-8 rounded-[2rem] flex flex-col space-y-2 border border-slate-100 shadow-sm">
                                    <Users className="text-[#DC2626]" size={24} />
                                    <p className="text-3xl font-black text-slate-900">142</p>
                                    <p className="text-xs text-slate-400 uppercase font-black tracking-widest">Daily Total</p>
                                </div>
                                <div className="bg-white p-8 rounded-[2rem] flex flex-col space-y-2 border border-slate-100 shadow-sm">
                                    <Clock className="text-[#DC2626]" size={24} />
                                    <p className="text-3xl font-black text-slate-900">14m</p>
                                    <p className="text-xs text-slate-400 uppercase font-black tracking-widest">Avg. Wait</p>
                                </div>
                                <div className="bg-white p-8 rounded-[2rem] flex flex-col space-y-2 border border-slate-100 shadow-sm">
                                    <BarChart2 className="text-[#DC2626]" size={24} />
                                    <p className="text-3xl font-black text-slate-900">84%</p>
                                    <p className="text-xs text-slate-400 uppercase font-black tracking-widest">Efficiency</p>
                                </div>
                            </div>
                        </div>

                        {/* Recent Service Sidebar */}
                        <div className="md:col-span-4 bg-slate-50 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] flex flex-col border border-slate-100 shadow-lg shadow-slate-200/50">
                            <h3 className="text-xl font-black mb-6 md:mb-8 uppercase tracking-widest italic flex items-center gap-3 text-slate-900">
                                <span className="w-2 h-2 bg-[#DC2626] rounded-full" />
                                Recently Served
                            </h3>
                            <div className="space-y-4 flex-1 overflow-y-auto no-scrollbar">
                                {[currentToken-1, currentToken-2, currentToken-3].filter(n => n > 0).map(num => (
                                    <div key={num} className="p-6 rounded-2xl bg-white border border-slate-100 flex justify-between items-center group hover:border-red-500/30 transition-all shadow-sm">
                                        <div>
                                            <p className="text-2xl font-black italic text-slate-900">#{num}</p>
                                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-1">Transaction Complete</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-bold text-[#DC2626]">2m 45s</p>
                                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Duration</p>
                                        </div>
                                    </div>
                                ))}
                                {currentToken <= 1 && (
                                    <div className="flex flex-col items-center justify-center flex-1 space-y-4 opacity-30">
                                        <Users size={48} className="text-slate-300" />
                                        <p className="text-slate-400 text-sm italic text-center">No recent transactions</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </Layout>
    );
};

export default TellerDashboard;
