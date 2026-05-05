import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Search, 
    User, 
    Trash2, 
    UserCog,
    UserPlus,
    X,
    Lock,
    Mail,
    AlertCircle
} from 'lucide-react';
import axios from 'axios';

const AdminUserManagement = () => {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [staffForm, setStaffForm] = useState({ name: '', email: '', password: '', role: 'manager' });
    const [modalError, setModalError] = useState('');

    const fetchUsers = async () => {
        try {
            const res = await axios.get('/api/admin/users', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setUsers(res.data);
        } catch {
            console.error('Failed to fetch users');
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchUsers();
        }, 0);

        return () => clearTimeout(timeoutId);
    }, []);

    const handleAddStaff = async (e) => {
        e.preventDefault();
        setModalError('');
        try {
            await axios.post('/api/admin/staff', staffForm, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setIsModalOpen(false);
            setStaffForm({ name: '', email: '', password: '', role: 'manager' });
            fetchUsers();
        } catch {
            setModalError('Failed to add staff');
        }
    };

    const handleRoleChange = async (userId, newRole) => {
        try {
            await axios.put('/api/admin/users/role', { userId, role: newRole }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            fetchUsers();
        } catch {
            alert('Failed to update role');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            await axios.delete(`/api/admin/users/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            fetchUsers();
        } catch {
            alert('Failed to delete user');
        }
    };

    const filteredUsers = users.filter(u => 
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-10">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 md:gap-0">
                <div>
                    <h1 className="text-3xl font-black text-slate-900">User Management</h1>
                    <p className="text-slate-500 font-medium">Manage staff permissions and account access.</p>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
                    <div className="relative flex-1 sm:flex-none">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search users..." 
                            className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 w-full md:w-64 font-medium text-sm transition-all shadow-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-all shadow-lg shadow-red-500/20 whitespace-nowrap"
                    >
                        <UserPlus size={18} />
                        Add New Staff
                    </button>
                </div>
            </header>

            {/* Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsModalOpen(false)}
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden"
                        >
                            <div className="p-10">
                                <div className="flex justify-between items-start mb-8">
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-900">Add New Staff</h2>
                                        <p className="text-slate-400 font-medium text-sm">Create manager or admin accounts.</p>
                                    </div>
                                    <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                        <X size={20} className="text-slate-400" />
                                    </button>
                                </div>

                                <form onSubmit={handleAddStaff} className="space-y-4">
                                    {modalError && (
                                        <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold flex items-center gap-2">
                                            <AlertCircle size={16} />
                                            {modalError}
                                        </div>
                                    )}
                                    <div className="space-y-1">
                                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                                        <div className="relative">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input 
                                                required
                                                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 font-medium"
                                                placeholder="e.g. John Doe"
                                                value={staffForm.name}
                                                onChange={(e) => setStaffForm({...staffForm, name: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input 
                                                type="email"
                                                required
                                                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 font-medium"
                                                placeholder="staff@queueless.com"
                                                value={staffForm.email}
                                                onChange={(e) => setStaffForm({...staffForm, email: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Temporary Password</label>
                                        <div className="relative">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input 
                                                type="password"
                                                required
                                                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 font-medium"
                                                placeholder="••••••••"
                                                value={staffForm.password}
                                                onChange={(e) => setStaffForm({...staffForm, password: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Assigned Role</label>
                                        <select 
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 font-bold"
                                            value={staffForm.role}
                                            onChange={(e) => setStaffForm({...staffForm, role: e.target.value})}
                                        >
                                            <option value="manager">Manager (Teller)</option>
                                            <option value="admin">Administrator</option>
                                        </select>
                                    </div>
                                    <button 
                                        type="submit"
                                        className="w-full py-4 bg-red-600 text-white font-black rounded-xl hover:bg-red-700 transition-all shadow-xl shadow-red-500/20 mt-4"
                                    >
                                        Create Staff Account
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <div className="bg-transparent md:bg-white md:rounded-[2rem] md:border md:border-slate-100 md:shadow-xl md:shadow-slate-200/50 overflow-hidden">
                <table className="w-full text-left block md:table">
                    <thead className="hidden md:table-header-group">
                        <tr className="bg-slate-50/50 border-b border-slate-100">
                            <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">User</th>
                            <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Current Role</th>
                            <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Status</th>
                            <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="block md:table-row-group md:divide-y md:divide-slate-50 space-y-4 md:space-y-0">
                        {filteredUsers.map((user) => (
                            <tr key={user._id} className="block md:table-row bg-white p-4 rounded-2xl shadow-sm border border-slate-100 md:shadow-none md:border-none md:rounded-none hover:bg-slate-50/50 transition-colors group relative">
                                <td className="block md:table-cell px-4 md:px-8 py-2 md:py-6">
                                    <div className="flex flex-col md:flex-row gap-2 md:gap-4 items-start md:items-center">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-black shrink-0">
                                                {user.name[0]}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-900">{user.name}</p>
                                                <p className="text-sm text-slate-400 font-medium">{user.email}</p>
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="block md:table-cell px-4 md:px-8 py-2 md:py-6">
                                    <span className="md:hidden text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Current Role</span>
                                    <div className="flex flex-wrap gap-2">
                                        {['user', 'manager', 'admin'].map(role => (
                                            <button
                                                key={role}
                                                onClick={() => handleRoleChange(user._id, role)}
                                                className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all ${
                                                    user.role === role 
                                                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' 
                                                    : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                                }`}
                                            >
                                                {role}
                                            </button>
                                        ))}
                                    </div>
                                </td>
                                <td className="block md:table-cell px-4 md:px-8 py-2 md:py-6">
                                    <span className="md:hidden text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Status</span>
                                    <span className="flex items-center gap-2 text-xs font-bold text-emerald-500">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                        Active
                                    </span>
                                </td>
                                <td className="block md:table-cell px-4 md:px-8 py-4 md:py-6 border-t md:border-none border-slate-50 mt-2 md:mt-0 md:text-right">
                                    <div className="flex md:justify-end gap-2 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button className="flex-1 md:flex-none p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 md:hover:bg-white rounded-lg transition-all shadow-sm flex items-center justify-center gap-2">
                                            <UserCog size={18} />
                                            <span className="md:hidden text-xs font-bold">Edit</span>
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(user._id)}
                                            className="flex-1 md:flex-none p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 md:hover:bg-white rounded-lg transition-all shadow-sm flex items-center justify-center gap-2"
                                        >
                                            <Trash2 size={18} />
                                            <span className="md:hidden text-xs font-bold">Delete</span>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUserManagement;
