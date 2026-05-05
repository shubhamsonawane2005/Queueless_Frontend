/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Power, Wallet, Shield, Briefcase, CheckCircle, AlertCircle, RefreshCcw, X } from 'lucide-react';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';

const AdminCounterManagement = () => {
    const [counters, setCounters] = useState([]);
    const [services, setServices] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
    const [newCounter, setNewCounter] = useState({ name: '', serviceId: '', status: 'active', requirements: '' });
    const [counterFormError, setCounterFormError] = useState('');
    const [newService, setNewService] = useState({ name: '', description: '', icon: 'Briefcase', color: 'bg-slate-500' });
    const socket = useSocket();

    const iconOptions = ['Wallet', 'Shield', 'Briefcase', 'AlertCircle', 'CheckCircle'];
    const colorOptions = [
        { name: 'Emerald', class: 'bg-emerald-500', color: 'emerald' },
        { name: 'Blue', class: 'bg-blue-500', color: 'blue' },
        { name: 'Violet', class: 'bg-violet-500', color: 'violet' },
        { name: 'Red', class: 'bg-red-500', color: 'red' },
        { name: 'Amber', class: 'bg-amber-500', color: 'amber' },
    ];


    const getIconComponent = (iconName, size = 16) => {
        const icons = {
            Wallet: <Wallet size={size} />,
            Shield: <Shield size={size} />,
            Briefcase: <Briefcase size={size} />,
            AlertCircle: <AlertCircle size={size} />,
            CheckCircle: <CheckCircle size={size} />
        };
        return icons[iconName] || icons.Briefcase;
    };

    const fetchCounters = useCallback(async () => {
        try {
            const res = await axios.get('/api/admin/counters', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setCounters(res.data);
        } catch {
            console.error('Failed to fetch counters');
        }
    }, []);

    const fetchServices = useCallback(async () => {
        try {
            const res = await axios.get('/api/admin/services', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setServices(res.data);
        } catch {
            console.error('Failed to fetch services');
        }
    }, []);

    useEffect(() => {
        fetchCounters();
        fetchServices();
        if (socket) {
            socket.on('counterStatusChanged', fetchCounters);
        }
        return () => socket?.off('counterStatusChanged');
    }, [socket, fetchCounters, fetchServices]);

    useEffect(() => {
        if (services.length > 0 && !newCounter.serviceId) {
            setNewCounter(prev => ({ ...prev, serviceId: services[0]._id }));
        }
    }, [services, newCounter.serviceId]);

    const handleAddCounter = async (e) => {
        e.preventDefault();
        const payload = {
            ...newCounter,
            name: newCounter.name.trim(),
            serviceId: newCounter.serviceId.trim(),
            requirements: newCounter.requirements.trim()
        };

        if (!payload.name || !payload.serviceId || !payload.requirements) {
            setCounterFormError('Please fill Counter Name, Service Assignment, and Requirements.');
            return;
        }

        setCounterFormError('');
        try {
            await axios.post('/api/admin/counters', payload, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setIsModalOpen(false);
            setNewCounter({ name: '', serviceId: services[0]?._id || '', status: 'active', requirements: '' });
            fetchCounters();
        } catch {
            alert('Failed to add counter');
        }
    };

    const handleAddService = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/admin/services', newService, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setIsServiceModalOpen(false);
            setNewService({ name: '', description: '', icon: 'Briefcase', color: 'bg-slate-500' });
            fetchServices();
        } catch {
            alert('Failed to add service');
        }
    };

    const handleDeleteService = async (id) => {
        if (!window.confirm('Are you sure you want to delete this service?')) return;
        try {
            await axios.delete(`/api/admin/services/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            fetchServices();
        } catch {
            alert('Failed to delete service');
        }
    };

    const handleToggleStatus = async (id, currentStatus) => {
        try {
            await axios.put(`/api/admin/counters/${id}`, {
                status: currentStatus === 'active' ? 'inactive' : 'active'
            }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            fetchCounters();
        } catch {
            alert('Failed to update status');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this counter?')) return;
        try {
            await axios.delete(`/api/admin/counters/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            fetchCounters();
        } catch {
            alert('Failed to delete counter');
        }
    };

    const handleResetSequence = async (id, name) => {
        if (!window.confirm(`Are you sure? This will start today's tokens from 101 for ${name} and cancel all current waiting tokens for this service.`)) return;
        try {
            await axios.post(`/api/admin/counters/${id}/reset-sequence`, {}, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            fetchCounters();
            alert('Sequence reset successfully!');
        } catch {
            alert('Failed to reset sequence');
        }
    };

    const getServiceName = (serviceId) => {
        const service = services.find(s => s._id === serviceId);
        return service?.name || 'Unknown';
    };

    const getServiceIcon = (serviceId) => {
        const service = services.find(s => s._id === serviceId);
        return service ? getIconComponent(service.icon, 16) : null;
    };

    const isCounterFormValid = Boolean(
        newCounter.name.trim() &&
        newCounter.serviceId.trim() &&
        newCounter.requirements.trim()
    );

    return (
        <div className="space-y-8 font-['Outfit']">
            {/* Services Section */}
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 sm:gap-0">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Service Management</h2>
                        <p className="text-slate-500 font-medium text-sm">Manage available services for counters.</p>
                    </div>
                    <button
                        onClick={() => setIsServiceModalOpen(true)}
                        className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-emerald-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-emerald-600/20 hover:scale-105 transition-all"
                    >
                        <Plus size={20} />
                        Add Service
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {services.map(service => (
                        <div key={service._id} className="bg-white border border-slate-100 rounded-2xl p-6 hover:shadow-lg transition-all group">
                            <div className="flex items-start justify-between mb-3">
                                <div className={`w-12 h-12 rounded-xl ${service.color} flex items-center justify-center text-white`}>
                                    {getIconComponent(service.icon, 20)}
                                </div>
                                <button
                                    onClick={() => handleDeleteService(service._id)}
                                    className="opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                            <h3 className="font-black text-slate-900 mb-1">{service.name}</h3>
                            {service.description && <p className="text-xs text-slate-500">{service.description}</p>}
                            <div className="mt-3 flex items-center gap-2">
                                <span className={`inline-block w-2 h-2 rounded-full ${service.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                <span className="text-xs font-bold text-slate-500 uppercase">{service.status}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Counters Section */}
            <div className="space-y-6 border-t pt-8 border-slate-200">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 sm:gap-0">
                    <div>
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Counter Management</h2>
                        <p className="text-slate-500 font-medium">Configure and monitor active service points.</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        disabled={services.length === 0}
                        className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-[#DC2626] text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-red-500/20 hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Plus size={20} />
                        Add New Counter
                    </button>
                </div>

                <div className="bg-transparent md:bg-white md:rounded-[2.5rem] md:border md:border-slate-100 md:shadow-xl md:shadow-slate-200/50 overflow-hidden">
                    <table className="w-full text-left md:border-collapse block md:table">
                        <thead className="hidden md:table-header-group">
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="px-8 py-6 text-xs font-black uppercase tracking-[0.2em] text-slate-400">Counter Name</th>
                                <th className="px-8 py-6 text-xs font-black uppercase tracking-[0.2em] text-slate-400">Service Type</th>
                                <th className="px-8 py-6 text-xs font-black uppercase tracking-[0.2em] text-slate-400">Status</th>
                                <th className="px-8 py-6 text-xs font-black uppercase tracking-[0.2em] text-slate-400">Occupancy</th>
                                <th className="px-8 py-6 text-xs font-black uppercase tracking-[0.2em] text-slate-400 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="block md:table-row-group md:divide-y md:divide-slate-50 space-y-4 md:space-y-0">
                            <AnimatePresence mode="popLayout">
                                {counters.map((counter) => (
                                    <motion.tr
                                        key={counter._id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="block md:table-row bg-white p-4 rounded-2xl shadow-sm border border-slate-100 md:shadow-none md:border-none md:rounded-none hover:bg-slate-50/30 transition-colors group relative"
                                    >
                                        <td className="block md:table-cell px-4 md:px-8 py-2 md:py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-900 font-black italic shrink-0">
                                                    {counter.name.split(' ')[1] || counter.name[0]}
                                                </div>
                                                <span className="font-bold text-slate-900">{counter.name}</span>
                                            </div>
                                        </td>
                                        <td className="block md:table-cell px-4 md:px-8 py-2 md:py-6">
                                            <span className="md:hidden text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Service Type</span>
                                            <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-black uppercase tracking-wider w-fit">
                                                {getServiceIcon(counter.serviceId)}
                                                {getServiceName(counter.serviceId)}
                                            </div>
                                        </td>
                                        <td className="block md:table-cell px-4 md:px-8 py-2 md:py-6">
                                            <span className="md:hidden text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Status</span>
                                            <button
                                                onClick={() => handleToggleStatus(counter._id, counter.status)}
                                                className={`flex items-center gap-2 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${counter.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}
                                            >
                                                <Power size={12} />
                                                {counter.status === 'active' ? 'Online' : 'Maintenance'}
                                            </button>
                                        </td>
                                        <td className="block md:table-cell px-4 md:px-8 py-2 md:py-6">
                                            <span className="md:hidden text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Occupancy</span>
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2 h-2 rounded-full shrink-0 ${counter.isOccupied ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
                                                <span className={`text-sm font-bold ${counter.isOccupied ? 'text-red-600' : 'text-emerald-600'}`}>
                                                    {counter.isOccupied ? `Occupied by ${counter.currentTellerId?.name || 'Staff'}` : 'Available'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="block md:table-cell px-4 md:px-8 py-4 md:py-6 border-t md:border-none border-slate-50 mt-2 md:mt-0 md:text-right">
                                            <div className="flex md:justify-end gap-2 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleResetSequence(counter._id, counter.name)}
                                                    title="Reset Token Sequence"
                                                    className="flex-1 md:flex-none flex items-center justify-center gap-2 p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 bg-slate-50 md:bg-transparent rounded-lg transition-all"
                                                >
                                                    <RefreshCcw size={18} />
                                                    <span className="md:hidden text-xs font-bold">Reset Seq</span>
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(counter._id)}
                                                    className="flex-1 md:flex-none flex items-center justify-center gap-2 p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 bg-slate-50 md:bg-transparent rounded-lg transition-all"
                                                >
                                                    <Trash2 size={18} />
                                                    <span className="md:hidden text-xs font-bold">Delete</span>
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>

                {/* Add Counter Modal */}
                <AnimatePresence>
                    {isModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsModalOpen(false)}
                                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                            />
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                                animate={{ scale: 1, opacity: 1, y: 0 }}
                                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                                className="bg-white rounded-[2.5rem] p-10 w-full max-w-md relative shadow-2xl"
                            >
                                <h3 className="text-2xl font-black text-slate-900 mb-6">New Service Point</h3>
                                <form onSubmit={handleAddCounter} className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Counter Name</label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g. Counter D"
                                            value={newCounter.name}
                                            onChange={(e) => setNewCounter({ ...newCounter, name: e.target.value })}
                                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-[#DC2626]/20 focus:border-[#DC2626] transition-all font-bold outline-none"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Service Assignment</label>
                                        <select
                                            required
                                            value={newCounter.serviceId}
                                            onChange={(e) => {
                                                setCounterFormError('');
                                                setNewCounter({ ...newCounter, serviceId: e.target.value });
                                            }}
                                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-[#DC2626]/20 focus:border-[#DC2626] transition-all font-bold outline-none appearance-none"
                                        >
                                            <option value="" disabled>Select a service</option>
                                            {services.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Requirements</label>
                                        <textarea
                                            required
                                            placeholder="e.g. Original Passbook, Aadhar Card..."
                                            value={newCounter.requirements}
                                            onChange={(e) => {
                                                setCounterFormError('');
                                                setNewCounter({ ...newCounter, requirements: e.target.value });
                                            }}
                                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-[#DC2626]/20 focus:border-[#DC2626] transition-all font-bold outline-none min-h-[100px] resize-none"
                                        />
                                    </div>
                                    {counterFormError && (
                                        <p className="text-xs font-bold text-red-600">{counterFormError}</p>
                                    )}
                                    <div className="pt-4 flex gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setIsModalOpen(false)}
                                            className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={!isCounterFormValid}
                                            className="flex-1 py-4 bg-[#DC2626] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-red-500/20 hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                        >
                                            Create Counter
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Add Service Modal */}
                <AnimatePresence>
                    {isServiceModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsServiceModalOpen(false)}
                                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                            />
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                                animate={{ scale: 1, opacity: 1, y: 0 }}
                                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                                className="bg-white rounded-[2.5rem] p-10 w-full max-w-md relative shadow-2xl"
                            >
                                <h3 className="text-2xl font-black text-slate-900 mb-6">New Service</h3>
                                <form onSubmit={handleAddService} className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Service Name</label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g. Premium Account"
                                            value={newService.name}
                                            onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-bold outline-none"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Description (Optional)</label>
                                        <input
                                            type="text"
                                            placeholder="Brief description..."
                                            value={newService.description}
                                            onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-bold outline-none"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Icon</label>
                                        <select
                                            value={newService.icon}
                                            onChange={(e) => setNewService({ ...newService, icon: e.target.value })}
                                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-bold outline-none"
                                        >
                                            {iconOptions.map(icon => <option key={icon} value={icon}>{icon}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Color</label>
                                        <div className="grid grid-cols-5 gap-2">
                                            {colorOptions.map(color => (
                                                <button
                                                    key={color.color}
                                                    type="button"
                                                    onClick={() => setNewService({ ...newService, color: color.class })}
                                                    className={`w-full h-12 rounded-lg border-2 transition-all ${newService.color === color.class ? 'border-slate-900 scale-105' : 'border-slate-200'} ${color.class}`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="pt-4 flex gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setIsServiceModalOpen(false)}
                                            className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-600/20 hover:scale-105 transition-all"
                                        >
                                            Create Service
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </div>

    );

};


export default AdminCounterManagement;
