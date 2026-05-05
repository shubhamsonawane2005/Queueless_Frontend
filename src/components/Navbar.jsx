import { Landmark, User, LogOut, LayoutDashboard, UserPlus, Shield } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/UseAuth';

const Navbar = () => {
    const { user, logout, isAuthenticated, isUser, isManager, isAdmin } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="fixed top-0 w-full z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 py-6 px-12 flex justify-between items-center shadow-sm">
            <Link to="/" className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-[#DC2626] flex items-center justify-center shadow-lg shadow-red-500/20">
                    <Landmark size={24} className="text-white" />
                </div>
                <span className="text-2xl font-black tracking-tighter uppercase italic text-slate-900">QueueLess</span>
            </Link>
            
            <div className="hidden md:flex space-x-12 text-sm font-bold uppercase tracking-widest text-slate-600">
                <a href="/#features" className="hover:text-[#DC2626] transition-colors">Features</a>
                <a href="/#solutions" className="hover:text-[#DC2626] transition-colors">Solutions</a>
                <a href="/#security" className="hover:text-[#DC2626] transition-colors">Security</a>
            </div>

            <div className="flex items-center space-x-4">
                {isAuthenticated ? (
                    <>
                        <Link to="/profile" className="flex items-center gap-2 px-3 py-1 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-100 transition-all mr-2">
                            <User size={16} className="text-slate-500" />
                            <span className="text-xs font-bold text-slate-700">{user.name}</span>
                        </Link>
                        {isAdmin && (
                            <Link to="/admin" className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest py-3 px-6 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-lg">
                                <Shield size={18} />
                                Admin Panel
                            </Link>
                        )}
                        
                        {isManager && (
                            <Link to="/teller" className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest py-3 px-6 rounded-xl border border-slate-200 text-slate-900 hover:bg-slate-50 transition-colors">
                                <LayoutDashboard size={18} />
                                Portal
                            </Link>
                        )}
                        
                        {isUser && (
                            <Link to="/user" className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest py-3 px-6 rounded-xl bg-[#DC2626] text-white hover:bg-[#B91C1C] transition-all shadow-lg shadow-red-500/20">
                                <UserPlus size={18} />
                                Join Queue
                            </Link>
                        )}

                        <button 
                            onClick={handleLogout}
                            className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest py-3 px-6 rounded-xl border border-slate-200 text-red-600 hover:bg-red-50 transition-colors"
                        >
                            <LogOut size={18} />
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="text-sm font-bold uppercase tracking-widest py-3 px-6 rounded-xl border border-slate-200 text-slate-900 hover:bg-slate-50 transition-colors">Login</Link>
                        <Link to="/register" className="text-sm font-bold uppercase tracking-widest py-3 px-6 rounded-xl bg-[#DC2626] text-white hover:bg-[#B91C1C] transition-all shadow-lg shadow-red-500/20">Sign Up</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
