import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Save, X } from 'lucide-react';

const UnsavedChangesModal = ({
  isOpen,
  setIsOpen,
  onSave,
  onDontSave,
}) => {
  const handleSave = () => {
    onSave();
    setIsOpen(false);
  };

  const handleDontSave = () => {
    onDontSave();
    setIsOpen(false);
  };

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
              <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-6 bg-amber-100 dark:bg-amber-500/10 text-amber-500">
                <AlertCircle className="w-8 h-8" />
              </div>

              <h3 className="text-xl font-bold text-center text-gray-900 dark:text-white mb-2">
                Unsaved Changes
              </h3>

              <p className="text-center text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-8">
                You have unsaved changes in your workflow. Would you like to save them before leaving?
              </p>

              <div className="flex flex-col gap-3">
                <button
                  onClick={handleSave}
                  className="w-full px-4 py-3 rounded-xl text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-[#1a1a1a] flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>

                <button
                  onClick={handleDontSave}
                  className="w-full px-4 py-3 rounded-xl text-sm font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500/50"
                >
                  Don't Save
                </button>

                <button
                  onClick={() => setIsOpen(false)}
                  className="w-full px-4 py-2 text-xs font-medium text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default UnsavedChangesModal;
