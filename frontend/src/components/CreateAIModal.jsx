import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Sparkles, Loader2, Check, X, Circle,
    Headphones, Users, Mail, Database, Share2, Briefcase, Settings, // Automation Types
    MessageSquare, Archive, Phone, FileText, // Channels
    MessageCircle, UserPlus, Ticket, // Actions
    Brain, Clock, History, // Memory
    RefreshCw, AlertTriangle, Shield // Failure
} from 'lucide-react';

const CreateAIModal = ({ isOpen, setIsOpen, onConfirm }) => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [answers, setAnswers] = useState({
        automationType: '',
        channels: [],
        aiActions: [],
        memory: '',
        failureHandling: []
    });

    if (!isOpen) return null;

    const handleNext = () => setStep(step + 1);
    const handleCancel = () => {
        setIsOpen(false);
        setStep(1);
        setAnswers({
            automationType: '',
            channels: [],
            aiActions: [],
            memory: '',
            failureHandling: []
        });
    };

    const handleRadioChange = (key, value) => {
        setAnswers({ ...answers, [key]: value });
    };

    const handleCheckboxChange = (key, value) => {
        const currentList = answers[key];
        if (currentList.includes(value)) {
            setAnswers({ ...answers, [key]: currentList.filter(item => item !== value) });
        } else {
            setAnswers({ ...answers, [key]: [...currentList, value] });
        }
    };

    const handleFinish = async () => {
        setLoading(true);
        // Simulate AI Generation delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        const projectData = {
            name: `${answers.automationType} Agent`,
            description: `AI Agent for ${answers.automationType}. Channels: ${answers.channels.join(', ')}. Actions: ${answers.aiActions.join(', ')}.`,
            tags: ['ai-generated', answers.automationType.toLowerCase().replace(/\s+/g, '-'), ...answers.channels],
            settings: {
                aiConfig: answers
            }
        };

        await onConfirm(projectData);
        setLoading(false);
        handleCancel();
    };

    // Icon Mapping
    const iconMap = {
        "Customer Support": { icon: Headphones, color: "text-blue-500" },
        "Lead Handling": { icon: Users, color: "text-green-500" },
        "Email Actions": { icon: Mail, color: "text-yellow-500" },
        "Data Management": { icon: Database, color: "text-indigo-500" },
        "Social Media": { icon: Share2, color: "text-pink-500" },
        "Internal Workflow": { icon: Briefcase, color: "text-orange-500" },
        "Custom": { icon: Settings, color: "text-gray-500" },

        "Website Chat": { icon: MessageSquare, color: "text-blue-500" },
        "Email": { icon: Mail, color: "text-orange-500" },
        "WhatsApp": { icon: Phone, color: "text-green-500" },
        "Support Form": { icon: FileText, color: "text-purple-500" },

        "Reply to questions": { icon: MessageCircle, color: "text-blue-500" },
        "Resolve common issues": { icon: Check, color: "text-green-500" },
        "Escalate to human": { icon: UserPlus, color: "text-red-500" },
        "Create support ticket": { icon: Ticket, color: "text-yellow-500" },

        "No": { icon: X, color: "text-red-500" },
        "Session": { icon: Clock, color: "text-blue-500" },
        "User history": { icon: History, color: "text-purple-500" },

        "Retry": { icon: RefreshCw, color: "text-blue-500" },
        "Notify Admin": { icon: AlertTriangle, color: "text-yellow-500" },
        "Default response": { icon: Shield, color: "text-gray-500" }
    };

    // Step 1 Options
    const steps = [
        {
            id: 1,
            question: "What do you want to automate?",
            type: 'radio',
            key: 'automationType',
            options: [
                "Customer Support", "Lead Handling", "Email Actions",
                "Data Management", "Social Media", "Internal Workflow", "Custom"
            ]
        },
        {
            id: 2,
            question: "How will users contact you?",
            type: 'checkbox',
            key: 'channels',
            options: [
                "Website Chat", "Email", "WhatsApp", "Support Form"
            ]
        },
        {
            id: 3,
            question: "What should AI do?",
            type: 'checkbox',
            key: 'aiActions',
            options: [
                "Reply to questions", "Resolve common issues",
                "Escalate to human", "Create support ticket"
            ]
        },
        {
            id: 4,
            question: "Does AI need memory?",
            type: 'radio',
            key: 'memory',
            options: [
                "No", "Session", "User history"
            ]
        },
        {
            id: 5,
            question: "What if something fails?",
            type: 'checkbox',
            key: 'failureHandling',
            options: [
                "Retry", "Notify Admin", "Default response"
            ]
        }
    ];

    const currentStepData = steps.find(s => s.id === step);

    // Validation
    const canProceed = () => {
        if (currentStepData.type === 'radio') {
            return !!answers[currentStepData.key];
        }
        if (currentStepData.type === 'checkbox') {
            return answers[currentStepData.key].length > 0;
        }
        return false;
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                onClick={handleCancel}
            >
                <motion.div
                    initial={{ scale: 0.95, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.95, opacity: 0, y: 20 }}
                    onClick={e => e.stopPropagation()}
                    className="relative w-full max-w-2xl overflow-hidden bg-white dark:bg-[#1a1a1a] rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800"
                >
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 space-y-8 bg-gradient-to-br from-white to-violet-50 dark:from-[#1a1a1a] dark:to-[#1a1a1a]">
                            <div className="relative">
                                <div className="absolute inset-0 bg-violet-500 rounded-full blur-2xl opacity-20 animate-pulse"></div>
                                <div className="relative bg-white dark:bg-[#252525] p-4 rounded-full shadow-xl">
                                    <Loader2 className="w-12 h-12 text-violet-600 animate-spin" />
                                </div>
                            </div>
                            <div className="text-center space-y-3">
                                <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-indigo-600">
                                    Forging Your Agent
                                </h3>
                                <p className="text-gray-500 dark:text-gray-400">
                                    Constructing neural pathways and workflows...
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="p-8">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2.5 bg-gradient-to-br from-violet-100 to-indigo-100 dark:from-violet-900/40 dark:to-indigo-900/40 rounded-xl shadow-inner">
                                        <Sparkles className="w-6 h-6 text-violet-600 dark:text-violet-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                            Create with AI
                                        </h2>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            Step {step} of 5
                                        </p>
                                    </div>
                                </div>
                                {/* Progress Bar */}
                                <div className="flex space-x-1">
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <div
                                            key={i}
                                            className={`h-2 w-8 rounded-full transition-all duration-300 ${i <= step ? 'bg-violet-600' : 'bg-gray-100 dark:bg-gray-800'
                                                }`}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Question */}
                            <div className="mb-10">
                                <motion.div
                                    key={step}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-6"
                                >
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                        {currentStepData.question}
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {currentStepData.options.map((option) => {
                                            const isSelected = currentStepData.type === 'radio'
                                                ? answers[currentStepData.key] === option
                                                : answers[currentStepData.key].includes(option);

                                            const iconData = iconMap[option] || { icon: Circle, color: "text-gray-500" };
                                            const Icon = iconData.icon;

                                            return (
                                                <div
                                                    key={option}
                                                    onClick={() => currentStepData.type === 'radio'
                                                        ? handleRadioChange(currentStepData.key, option)
                                                        : handleCheckboxChange(currentStepData.key, option)
                                                    }
                                                    className={`
                            relative flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 group
                            ${isSelected
                                                            ? 'border-violet-600 bg-violet-50/50 dark:bg-violet-900/10 shadow-lg shadow-violet-100 dark:shadow-none translate-x-1'
                                                            : 'border-gray-100 dark:border-gray-800 hover:border-violet-200 dark:hover:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:shadow-md'
                                                        }
                          `}
                                                >
                                                    <div className={`
                            p-2 rounded-lg mr-3 transition-colors duration-200
                            ${isSelected
                                                            ? 'bg-violet-600 text-white shadow-inner'
                                                            : `bg-gray-100 dark:bg-gray-800 ${iconData.color} group-hover:bg-white dark:group-hover:bg-[#252525]`
                                                        }
                          `}>
                                                        <Icon className="w-5 h-5" />
                                                    </div>

                                                    <span className={`font-semibold ${isSelected ? 'text-violet-900 dark:text-violet-200' : 'text-gray-700 dark:text-gray-300'
                                                        }`}>
                                                        {option}
                                                    </span>

                                                    {isSelected && (
                                                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                                                                <Check className="w-5 h-5 text-violet-600" />
                                                            </motion.div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </motion.div>
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-6 border-t border-gray-100 dark:border-gray-800">
                                <button
                                    onClick={handleCancel}
                                    className="px-5 py-2.5 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <div className="flex space-x-3">
                                    {step > 1 && (
                                        <button
                                            onClick={() => setStep(step - 1)}
                                            className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-all"
                                        >
                                            Back
                                        </button>
                                    )}
                                    {step < 5 ? (
                                        <button
                                            onClick={handleNext}
                                            disabled={!canProceed()}
                                            className={`
                        px-8 py-2.5 text-sm font-bold text-white rounded-lg transition-all transform
                        ${canProceed()
                                                    ? 'bg-violet-600 hover:bg-violet-700 shadow-lg shadow-violet-200 dark:shadow-none hover:-translate-y-0.5'
                                                    : 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                                                }
                      `}
                                        >
                                            Next
                                        </button>
                                    ) : (
                                        <button
                                            onClick={handleFinish}
                                            disabled={!canProceed()}
                                            className={`
                        px-8 py-2.5 text-sm font-bold text-white rounded-lg transition-all flex items-center space-x-2 transform
                        ${canProceed()
                                                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-200 dark:shadow-none hover:-translate-y-0.5'
                                                    : 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                                                }
                      `}
                                        >
                                            <Sparkles className="w-4 h-4" />
                                            <span>Create Agent</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default CreateAIModal;
