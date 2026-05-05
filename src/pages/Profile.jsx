import { useAuth } from '../context/UseAuth';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Calendar, Award, MapPin } from 'lucide-react';
import Layout from '../components/Layout';

const Profile = () => {
    const { user } = useAuth();

    if (!user) return null;

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-3xl mx-auto">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100"
                    >
                        {/* Profile Header Background */}
                        <div className="h-32 bg-gradient-to-r from-red-600 to-red-800" />
                        
                        <div className="px-8 pb-10">
                            <div className="relative flex justify-center sm:justify-start">
                                <div className="absolute -top-16 p-1 bg-white rounded-full shadow-lg">
                                    <div className="w-32 h-32 rounded-full bg-slate-100 flex items-center justify-center border-4 border-white overflow-hidden">
                                        <User size={64} className="text-red-600" />
                                    </div>
                                </div>
                            </div>
                            
                            <div className="mt-20 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
                                <div>
                                    <h1 className="text-4xl font-black text-slate-900">{user.name}</h1>
                                    <div className="flex items-center gap-2 mt-2 text-red-600">
                                        <Shield size={18} />
                                        <span className="font-bold uppercase tracking-widest text-xs">{user.role} Account</span>
                                    </div>
                                </div>
                                
                                <div className="flex gap-3">
                                    <button className="px-6 py-2 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all active:scale-95 text-sm">
                                        Edit Profile
                                    </button>
                                </div>
                            </div>
                            
                            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Account Information</h3>
                                    
                                    <div className="flex items-center gap-4 group">
                                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-red-600 group-hover:bg-red-50 transition-all">
                                            <Mail size={20} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400 font-bold uppercase tracking-tight">Email Address</p>
                                            <p className="font-bold text-slate-700">{user.email}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-4 group">
                                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-red-600 group-hover:bg-red-50 transition-all">
                                            <Calendar size={20} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400 font-bold uppercase tracking-tight">Member Since</p>
                                            <p className="font-bold text-slate-700">May 2026</p>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="space-y-6">
                                    <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Activity Stats</h3>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                            <Award className="text-red-600 mb-2" size={20} />
                                            <p className="text-2xl font-black text-slate-900">12</p>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Queues Joined</p>
                                        </div>
                                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                            <MapPin className="text-red-600 mb-2" size={20} />
                                            <p className="text-2xl font-black text-slate-900">3</p>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Branches Visited</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </Layout>
    );
};

export default Profile;
