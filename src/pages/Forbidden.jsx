import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Home, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import gsap from 'gsap';

const Forbidden = () => {
    const iconRef = useRef(null);

    useEffect(() => {
        if (iconRef.current) {
            gsap.to(iconRef.current, {
                rotate: 15,
                repeat: -1,
                yoyo: true,
                duration: 0.5,
                ease: "power1.inOut"
            });
        }
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="max-w-md w-full text-center">
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    className="inline-block p-6 rounded-full bg-red-100 text-red-600 mb-8"
                >
                    <div ref={iconRef}>
                        <Lock size={64} />
                    </div>
                </motion.div>
                
                <motion.h1 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-6xl font-black text-gray-900 mb-4"
                >
                    403
                </motion.h1>
                
                <motion.h2 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-2xl font-bold text-gray-800 mb-6"
                >
                    Access Forbidden
                </motion.h2>
                
                <motion.p 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-gray-600 mb-10"
                >
                    You don't have permission to access this page. Please contact your administrator if you think this is a mistake.
                </motion.p>
                
                <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="flex flex-col sm:flex-row gap-4 justify-center"
                >
                    <Link 
                        to="/" 
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-all shadow-lg hover:shadow-red-500/25 active:scale-95"
                    >
                        <Home size={20} />
                        Back to Home
                    </Link>
                    <button 
                        onClick={() => window.history.back()}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all active:scale-95"
                    >
                        <ArrowLeft size={20} />
                        Go Back
                    </button>
                </motion.div>
            </div>
        </div>
    );
};

export default Forbidden;
