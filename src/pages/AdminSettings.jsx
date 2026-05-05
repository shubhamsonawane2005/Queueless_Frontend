import { useState, useEffect } from 'react';
import { Save, Settings as SettingsIcon, Clock, Bell, Briefcase, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { useAlert } from '../context/AlertContext';

const AdminSettings = () => {
    const { showAlert } = useAlert();
    const [settings, setSettings] = useState({
        businessName: '',
        openingTime: '09:00',
        closingTime: '17:00',
        avgServiceTime: 10,
        isMaintenanceMode: false,
        soundEnabled: true,
        prefixes: { A: 'C', B: 'K', C: 'L' }
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const loadSettings = async () => {
            try {
                const res = await axios.get('/api/admin/settings', {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });

                if (isMounted && res.data) setSettings(res.data);
            } catch {
                console.error('Failed to fetch settings');
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        loadSettings();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await axios.put('/api/admin/settings', settings, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            showAlert('Settings updated successfully!', 'success');
        } catch {
            showAlert('Failed to update settings', 'error');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-10 text-center font-black text-red-600 animate-pulse">Loading System Config...</div>;

    return (
        <div className="space-y-10 font-['Outfit'] max-w-4xl">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 sm:gap-0">
                <div>
                    <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">System Settings</h1>
                    <p className="text-slate-500 font-medium">Global configuration for your branch and services.</p>
                </div>
                <button 
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-slate-900/20 hover:scale-105 transition-all active:scale-95 disabled:opacity-50"
                >
                    <Save size={18} />
                    {saving ? 'Saving...' : 'Save Configuration'}
                </button>
            </header>

            <div className="grid grid-cols-1 gap-8">
                {/* General Settings */}
                <section className="bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 space-y-6 md:space-y-8">
                    <div className="flex items-center gap-4 text-slate-900 mb-2">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
                            <SettingsIcon size={24} />
                        </div>
                        <h2 className="text-xl md:text-2xl font-black">General Configuration</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Organization Name</label>
                            <input 
                                type="text"
                                value={settings.businessName}
                                onChange={(e) => setSettings({...settings, businessName: e.target.value})}
                                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-slate-200"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Avg Service Time (Mins)</label>
                            <input 
                                type="number"
                                value={settings.avgServiceTime}
                                onChange={(e) => setSettings({...settings, avgServiceTime: parseInt(e.target.value)})}
                                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-slate-200"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-red-50 rounded-3xl border border-red-100 gap-4 sm:gap-0">
                        <div className="flex items-center gap-4">
                            <AlertTriangle className="text-red-500 shrink-0" size={24} />
                            <div>
                                <p className="font-black text-slate-900">System Maintenance Mode</p>
                                <p className="text-xs text-slate-500 font-medium">Temporarily disable token generation for all users.</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => setSettings({...settings, isMaintenanceMode: !settings.isMaintenanceMode})}
                            className={`w-16 h-8 rounded-full transition-all relative shrink-0 ${settings.isMaintenanceMode ? 'bg-red-500' : 'bg-slate-200'}`}
                        >
                            <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${settings.isMaintenanceMode ? 'left-9' : 'left-1'}`} />
                        </button>
                    </div>
                </section>

                {/* Timing Settings */}
                <section className="bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 space-y-6 md:space-y-8">
                    <div className="flex items-center gap-4 text-slate-900 mb-2">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
                            <Clock size={24} />
                        </div>
                        <h2 className="text-xl md:text-2xl font-black">Business Hours</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Opening Time</label>
                            <input 
                                type="time"
                                value={settings.openingTime}
                                onChange={(e) => setSettings({...settings, openingTime: e.target.value})}
                                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-slate-200"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Closing Time</label>
                            <input 
                                type="time"
                                value={settings.closingTime}
                                onChange={(e) => setSettings({...settings, closingTime: e.target.value})}
                                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-slate-200"
                            />
                        </div>
                    </div>
                </section>

                {/* Service Prefixes */}
                <section className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 space-y-8">
                    <div className="flex items-center gap-4 text-slate-900 mb-2">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
                            <Briefcase size={24} />
                        </div>
                        <h2 className="text-2xl font-black">Token Prefixes</h2>
                    </div>

                    <div className="grid grid-cols-3 gap-6">
                        {['A', 'B', 'C'].map((service) => (
                            <div key={service} className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">
                                    {service === 'A' ? 'Cash' : service === 'B' ? 'KYC' : 'Loans'} Prefix
                                </label>
                                <input 
                                    type="text"
                                    maxLength="1"
                                    value={settings.prefixes[service]}
                                    onChange={(e) => setSettings({
                                        ...settings, 
                                        prefixes: { ...settings.prefixes, [service]: e.target.value.toUpperCase() }
                                    })}
                                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-center text-xl outline-none focus:ring-2 focus:ring-slate-200"
                                />
                            </div>
                        ))}
                    </div>
                </section>

                {/* Notifications */}
                <section className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 space-y-8">
                    <div className="flex items-center gap-4 text-slate-900 mb-2">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
                            <Bell size={24} />
                        </div>
                        <h2 className="text-2xl font-black">Notification Alerts</h2>
                    </div>

                    <div className="flex items-center justify-between p-6 bg-slate-50 rounded-3xl">
                        <div>
                            <p className="font-black text-slate-900">Audio Announcements</p>
                            <p className="text-xs text-slate-500 font-medium">Play 'Ding-Dong' chime when a token is called.</p>
                        </div>
                        <button 
                            onClick={() => setSettings({...settings, soundEnabled: !settings.soundEnabled})}
                            className={`w-16 h-8 rounded-full transition-all relative ${settings.soundEnabled ? 'bg-slate-900' : 'bg-slate-200'}`}
                        >
                            <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${settings.soundEnabled ? 'left-9' : 'left-1'}`} />
                        </button>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default AdminSettings;
