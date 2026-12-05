import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle, Trash2, Copy, LogOut, Info, AlertTriangle } from 'lucide-react';

const ConfirmModal = ({
  isOpen,
  setIsOpen,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "warning" // warning, success, danger, info
}) => {
  const handleConfirm = () => {
    onConfirm();
    setIsOpen(false);
  };

  const getTheme = () => {
    switch (type) {
      case "success":
        return {
          icon: <CheckCircle className="w-8 h-8" />,
          color: "text-emerald-500",
          bg: "bg-emerald-100 dark:bg-emerald-500/10",
          button: "bg-emerald-500 hover:bg-emerald-600 focus:ring-emerald-500",
        };
      case "danger":
        return {
          icon: <Trash2 className="w-8 h-8" />,
          color: "text-red-500",
          bg: "bg-red-100 dark:bg-red-500/10",
          button: "bg-red-500 hover:bg-red-600 focus:ring-red-500",
        };
      case "info":
        return {
          icon: <Info className="w-8 h-8" />,
          color: "text-blue-500",
          bg: "bg-blue-100 dark:bg-blue-500/10",
          button: "bg-blue-500 hover:bg-blue-600 focus:ring-blue-500",
        };
      case "logout":
        return {
          icon: <LogOut className="w-8 h-8" />,
          color: "text-orange-500",
          bg: "bg-orange-100 dark:bg-orange-500/10",
          button: "bg-orange-500 hover:bg-orange-600 focus:ring-orange-500",
        };
      default:
        return {
          icon: <AlertTriangle className="w-8 h-8" />,
          color: "text-amber-500",
          bg: "bg-amber-100 dark:bg-amber-500/10",
          button: "bg-amber-500 hover:bg-amber-600 focus:ring-amber-500",
        };
    }
  };

  const theme = getTheme();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] grid place-items-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setIsOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white dark:bg-[#1a1a1a] rounded-2xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800"
          >
            <div className="p-6">
              <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-6 ${theme.bg} ${theme.color}`}>
                {theme.icon}
              </div>

              <h3 className="text-xl font-bold text-center text-gray-900 dark:text-white mb-2">
                {title}
              </h3>

              <p className="text-center text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-8">
                {message}
              </p>

              <div className="flex gap-3">
                {cancelText && (
                  <button
                    onClick={() => setIsOpen(false)}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600"
                  >
                    {cancelText}
                  </button>
                )}
                <button
                  onClick={handleConfirm}
                  className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-[#1a1a1a] ${theme.button}`}
                >
                  {confirmText}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmModal;
