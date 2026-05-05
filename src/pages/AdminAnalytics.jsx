import { useEffect, useState, useCallback } from 'react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { TrendingUp, Users, Clock, ArrowUpRight, RefreshCw } from 'lucide-react';
import axios from 'axios';

const AdminAnalytics = () => {
    const [data, setData] = useState(null);
    const [range, setRange] = useState('today');
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get(`/api/admin/stats?range=${range}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setData(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [range]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchData();
    }, [fetchData]);

    if (!data && loading) return <div className="p-10 text-center font-black text-red-600 animate-pulse">Loading Analytics...</div>;

    return (
        <div className="space-y-10 font-['Outfit']">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 md:gap-0">
                <div>
                    <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">System Analytics</h1>
                    <p className="text-slate-500 font-medium">Deep dive into bank performance and traffic patterns.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex bg-white rounded-2xl p-1 border border-slate-100 shadow-sm">
                        {['today', '7days', '30days'].map((r) => (
                            <button
                                key={r}
                                onClick={() => setRange(r)}
                                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${range === r ? 'bg-slate-900 text-white' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                {r === 'today' ? 'Today' : r === '7days' ? 'Last 7 Days' : 'This Month'}
                            </button>
                        ))}
                    </div>
                    <button 
                        onClick={fetchData}
                        className="p-3 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-red-600 hover:border-red-100 transition-all shadow-sm"
                    >
                        <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Traffic Chart */}
                <div className="lg:col-span-8 bg-white p-6 md:p-10 rounded-4xl md:rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h3 className="text-xl font-bold text-slate-900">Hourly Traffic</h3>
                            <p className="text-sm text-slate-400 font-medium">Peak hours and guest volume</p>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-bold">
                            <TrendingUp size={16} />
                            +24% vs last week
                        </div>
                    </div>
                    
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.hourlyTraffic}>
                                <defs>
                                    <linearGradient id="colorTokens" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#DC2626" stopOpacity={0.1}/>
                                        <stop offset="95%" stopColor="#DC2626" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis 
                                    dataKey="hour" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                                    dy={10}
                                />
                                <YAxis 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                                />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="tokens" 
                                    stroke="#DC2626" 
                                    strokeWidth={4}
                                    fillOpacity={1} 
                                    fill="url(#colorTokens)" 
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Sidebar Stats */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-slate-900 p-8 rounded-[2rem] text-white overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-4 opacity-20">
                            <ArrowUpRight size={100} />
                        </div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Efficiency Rate</p>
                        <h4 className="text-5xl font-black mb-4">
                            {data.overview.totalServed + data.overview.totalCancelled > 0 
                                ? Math.round((data.overview.totalServed / (data.overview.totalServed + data.overview.totalCancelled + data.overview.totalWaiting)) * 100) 
                                : 0}%
                        </h4>
                        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div 
                                className="bg-red-600 h-full transition-all duration-1000" 
                                style={{ width: `${(data.overview.totalServed / (data.overview.totalServed + data.overview.totalCancelled + data.overview.totalWaiting) || 0) * 100}%` }}
                            />
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Avg. Wait Time</p>
                            <h4 className="text-3xl font-black text-slate-900">{data.avgWaitTime}m</h4>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500">
                            <Clock size={24} />
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Guests Waiting</p>
                            <h4 className="text-3xl font-black text-slate-900">{data.overview.totalWaiting}</h4>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-red-500">
                            <Users size={24} />
                        </div>
                    </div>
                </div>

                {/* Performance Chart */}
                <div className="lg:col-span-12 bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50">
                    <div className="mb-10">
                        <h3 className="text-xl font-bold text-slate-900">Teller Performance</h3>
                        <p className="text-sm text-slate-400 font-medium">Average service time in minutes</p>
                    </div>
                    
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.tellerPerformance}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis 
                                    dataKey="name" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                                    dy={10}
                                />
                                <YAxis 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                                />
                                <Tooltip 
                                    cursor={{ fill: '#f8fafc' }}
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar 
                                    dataKey="time" 
                                    fill="#1e293b" 
                                    radius={[8, 8, 0, 0]}
                                    barSize={40}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminAnalytics;
