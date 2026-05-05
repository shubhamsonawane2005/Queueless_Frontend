import { NavLink } from 'react-router-dom';
import { 
    LayoutDashboard, 
    Users, 
    MonitorDot, 
    BarChart3, 
    Settings, 
    LogOut,
    Landmark
} from 'lucide-react';
import { useAuth } from '../context/UseAuth';

const AdminSidebar = ({ isOpen, setIsOpen }) => {
    const { logout } = useAuth();

    const menuItems = [
        { icon: <LayoutDashboard size={20} />, label: 'Overview', path: '/admin' },
        { icon: <Users size={20} />, label: 'User Management', path: '/admin/users' },
        { icon: <MonitorDot size={20} />, label: 'Counter Control', path: '/admin/counters' },
        { icon: <BarChart3 size={20} />, label: 'Analytics', path: '/admin/analytics' },
        { icon: <Settings size={20} />, label: 'Settings', path: '/admin/settings' },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div 
                    className="md:hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <aside className={`w-64 h-screen bg-slate-900 text-white flex flex-col fixed left-0 top-0 z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
            <div className="p-8 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center shadow-lg shadow-red-500/20">
                    <Landmark size={24} className="text-white" />
                </div>
                <span className="text-xl font-black tracking-tighter uppercase italic">Admin</span>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-2">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/admin'}
                        className={({ isActive }) => `
                            flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm
                            ${isActive 
                                ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' 
                                : 'text-slate-400 hover:text-white hover:bg-slate-800'}
                        `}
                        onClick={() => setIsOpen && setIsOpen(false)}
                    >
                        {item.icon}
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <button 
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all font-bold text-sm"
                >
                    <LogOut size={20} />
                    Logout
                </button>
            </div>
        </aside>
        </>
    );
};

export default AdminSidebar;
