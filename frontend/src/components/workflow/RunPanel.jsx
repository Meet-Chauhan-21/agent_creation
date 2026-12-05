import React, { useEffect, useState } from 'react';
import { X, Clock, PlaySquare, AlertCircle, CheckCircle2, Terminal } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';

export default function RunPanel({ workflowId, socket, onClose }) {
  const { runs, fetchRuns } = useWorkflowStore();
  const [selectedRun, setSelectedRun] = useState(null);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetchRuns(workflowId);
  }, [workflowId]);

  useEffect(() => {
    if (selectedRun && socket) {
      socket.emit('subscribe:run', selectedRun._id);
      socket.on(`run:${selectedRun._id}`, () => fetchRuns(workflowId));
      socket.on(`run:${selectedRun._id}:log`, (log) => setLogs((prev) => [...prev, log]));

      return () => {
        socket.emit('unsubscribe:run', selectedRun._id);
        socket.off(`run:${selectedRun._id}`);
        socket.off(`run:${selectedRun._id}:log`);
      };
    }
  }, [selectedRun, socket]);

  return (
    <div className="absolute top-4 right-4 bottom-4 w-[400px] bg-white dark:bg-[#1a1a1a] rounded-xl shadow-2xl border border-gray-200 dark:border-gray-800 flex flex-col overflow-hidden animate-slide-in-right z-30">

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 backdrop-blur">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          <h2 className="font-bold text-gray-900 dark:text-white">Run History</h2>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg text-gray-500 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Run List */}
        <div className={`flex-1 overflow-y-auto ${selectedRun ? 'hidden md:block md:w-1/2 md:border-r border-gray-100 dark:border-gray-800' : 'w-full'}`}>
          {runs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center text-gray-500">
              <PlaySquare className="w-12 h-12 mb-4 opacity-20" />
              <p>No runs executed yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {runs.map((run) => (
                <div
                  key={run._id}
                  onClick={() => { setSelectedRun(run); setLogs(run.logs || []); }}
                  className={`p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${selectedRun?._id === run._id ? 'bg-violet-50 dark:bg-violet-900/10 border-l-4 border-violet-500' : 'border-l-4 border-transparent'
                    }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`flex items-center gap-1.5 text-xs font-bold px-2 py-1 rounded-full ${run.status === 'success' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        run.status === 'failed' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                          'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      }`}>
                      {run.status === 'success' && <CheckCircle2 className="w-3 h-3" />}
                      {run.status === 'failed' && <AlertCircle className="w-3 h-3" />}
                      {run.status === 'running' && <Clock className="w-3 h-3 animate-spin" />}
                      {run.status.toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-400 font-mono">
                      {new Date(run.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                  {run.error && (
                    <p className="text-xs text-red-500 mt-2 bg-red-50 dark:bg-red-900/20 p-2 rounded border border-red-100 dark:border-red-900/30">
                      {run.error.message}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Logs View (Overlay on mobile, Split on desktop if needed) */}
        {selectedRun && (
          <div className="absolute inset-0 bg-white dark:bg-[#1a1a1a] z-20 flex flex-col md:static md:w-full">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
              <h3 className="font-semibold text-sm text-gray-700 dark:text-gray-200">
                Execution Logs
              </h3>
              <button
                onClick={(e) => { e.stopPropagation(); setSelectedRun(null); }}
                className="text-xs text-violet-600 hover:text-violet-700 font-medium md:hidden"
              >
                Back to List
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-2 bg-[#0d1117] text-gray-300">
              {logs.length === 0 ? (
                <span className="text-gray-600 italic">// Waiting for logs...</span>
              ) : (
                logs.map((log, i) => (
                  <div key={i} className="flex gap-3 font-mono">
                    <span className="text-gray-500 shrink-0 select-none">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    <span className={`font-bold shrink-0 ${log.level === 'error' ? 'text-red-400' :
                        log.level === 'warn' ? 'text-yellow-400' : 'text-blue-400'
                      }`}>
                      [{log.level.toUpperCase()}]
                    </span>
                    <span className="break-all whitespace-pre-wrap">{log.message}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
