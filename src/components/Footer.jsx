import { Landmark } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="py-24 px-12 border-t border-slate-100 bg-slate-50/50">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
                <div className="flex items-center space-x-3 text-slate-900">
                    <div className="w-12 h-12 rounded-xl bg-[#DC2626] flex items-center justify-center">
                        <Landmark size={32} className="text-white" />
                    </div>
                    <span className="text-3xl font-black tracking-tighter uppercase italic">QueueLess</span>
                </div>
                <p className="text-slate-500 text-sm tracking-[0.2em] uppercase font-bold text-center md:text-left">© 2026 QueueLess Institutional Banking. All Rights Reserved.</p>
                <div className="flex space-x-8 text-slate-400 text-xs uppercase tracking-widest font-black">
                    <a href="#" className="hover:text-[#DC2626] transition-colors">Privacy</a>
                    <a href="#" className="hover:text-[#DC2626] transition-colors">Terms</a>
                    <a href="#" className="hover:text-[#DC2626] transition-colors">Contact</a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
