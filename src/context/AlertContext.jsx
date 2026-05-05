import { createContext, useState, useContext, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react';

const AlertContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useAlert = () => useContext(AlertContext);

export const AlertProvider = ({ children }) => {
    const [alertState, setAlertState] = useState({
        isOpen: false,
        message: '',
        title: '',
        type: 'info', // 'success', 'error', 'warning', 'info'
        isConfirm: false,
        onConfirm: null,
        onCancel: null,
    });

    const getDefaultTitle = (type) => {
        switch (type) {
            case 'success': return 'Success';
            case 'error': return 'Error';
            case 'warning': return 'Warning';
            default: return 'Information';
        }
    };

    const closeAlert = () => {
        setAlertState(prev => ({ ...prev, isOpen: false }));
    };

    const showAlert = useCallback((message, type = 'info', title = '') => {
        setAlertState({
            isOpen: true,
            message,
            title: title || getDefaultTitle(type),
            type,
            isConfirm: false,
            onConfirm: () => closeAlert(),
            onCancel: null,
        });
    }, []);

    const showConfirm = useCallback((message, onConfirm, type = 'warning', title = 'Are you sure?') => {
        setAlertState({
            isOpen: true,
            message,
            title,
            type,
            isConfirm: true,
            onConfirm: () => {
                closeAlert();
                if (onConfirm) onConfirm();
            },
            onCancel: () => closeAlert(),
        });
    }, []);

    const getIcon = (type) => {
        switch (type) {
            case 'success': return <CheckCircle size={40} className="text-emerald-500" />;
            case 'error': return <XCircle size={40} className="text-red-500" />;
            case 'warning': return <AlertTriangle size={40} className="text-amber-500" />;
            default: return <Info size={40} className="text-blue-500" />;
        }
    };

    const getColors = (type) => {
        switch (type) {
            case 'success': return 'border-emerald-500 shadow-emerald-500/20';
            case 'error': return 'border-red-500 shadow-red-500/20';
            case 'warning': return 'border-amber-500 shadow-amber-500/20';
            default: return 'border-blue-500 shadow-blue-500/20';
        }
    };

    return (
        <AlertContext.Provider value={{ showAlert, showConfirm }}>
            {children}

            <AnimatePresence>
                {alertState.isOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-['Outfit']">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={closeAlert}
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                            className={`relative bg-slate-900 border-2 rounded-3xl p-6 md:p-8 w-[90%] md:max-w-sm md:w-full shadow-2xl flex flex-col items-center text-center ${getColors(alertState.type)}`}
                        >
                            <div className="mb-4 md:mb-6 bg-slate-800 p-4 rounded-full shadow-inner">
                                {getIcon(alertState.type)}
                            </div>
                            
                            <h2 className="text-2xl font-black text-white mb-2">{alertState.title}</h2>
                            <p className="text-slate-300 font-medium mb-8 leading-relaxed">
                                {alertState.message}
                            </p>

                            <div className="flex gap-4 w-full">
                                {alertState.isConfirm && (
                                    <button
                                        onClick={alertState.onCancel}
                                        className="flex-1 py-3 px-4 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white font-bold transition-colors"
                                    >
                                        Cancel
                                    </button>
                                )}
                                <button
                                    onClick={alertState.onConfirm}
                                    className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black shadow-lg shadow-blue-600/30 transition-all active:scale-95"
                                >
                                    {alertState.isConfirm ? 'Confirm' : 'OK'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </AlertContext.Provider>
    );
};
