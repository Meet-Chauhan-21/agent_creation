import React, { useState, useEffect } from 'react';
import { X, Settings2, Fingerprint, Type, Activity, List, Code, Database, Globe } from 'lucide-react';
import { secrets } from '../../lib/api';

export default function NodePropertiesPanel({ node, onUpdate, onClose }) {
  const [parameters, setParameters] = useState(node.data.parameters || {});
  const [availableSecrets, setAvailableSecrets] = useState([]);

  useEffect(() => {
    loadSecrets();
  }, []);

  const loadSecrets = async () => {
    try {
      const response = await secrets.getAll();
      setAvailableSecrets(response.data.data.secrets);
    } catch (error) {
      console.error('Failed to load secrets:', error);
    }
  };

  const handleParameterChange = (paramName, value) => {
    const updated = { ...parameters, [paramName]: value };
    setParameters(updated);
    onUpdate(node.id, { parameters: updated });
  };

  const handleLabelChange = (label) => {
    onUpdate(node.id, { label });
  };

  const renderParameterInput = (param) => {
    const value = parameters[param.name] || param.default || '';

    switch (param.type) {
      case 'select':
        return (
          <select
            value={value}
            onChange={(e) => handleParameterChange(param.name, e.target.value)}
            className="w-full bg-white dark:bg-[#252525] border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all dark:text-gray-200"
          >
            {param.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        );

      case 'number':
        return (
          <input
            type="number"
            value={value}
            onChange={(e) => handleParameterChange(param.name, Number(e.target.value))}
            className="w-full bg-white dark:bg-[#252525] border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all dark:text-gray-200"
          />
        );

      case 'text':
      case 'code':
        return (
          <textarea
            value={value}
            onChange={(e) => handleParameterChange(param.name, e.target.value)}
            className="w-full bg-white dark:bg-[#252525] border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all dark:text-gray-200"
            rows={param.type === 'code' ? 6 : 3}
          />
        );

      case 'json':
        return (
          <textarea
            value={typeof value === 'object' ? JSON.stringify(value, null, 2) : value}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value);
                handleParameterChange(param.name, parsed);
              } catch {
                handleParameterChange(param.name, e.target.value);
              }
            }}
            className="w-full bg-white dark:bg-[#252525] border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all dark:text-gray-200"
            rows={4}
          />
        );

      case 'secret':
        return (
          <div className="relative">
            <select
              value={value}
              onChange={(e) => handleParameterChange(param.name, e.target.value)}
              className="w-full bg-white dark:bg-[#252525] border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all dark:text-gray-200 appearance-none"
            >
              <option value="">Select a secret...</option>
              {availableSecrets.map((secret) => (
                <option key={secret._id} value={secret._id}>
                  {secret.name} ({secret.type})
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Database className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        );

      default:
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => handleParameterChange(param.name, e.target.value)}
            className="w-full bg-white dark:bg-[#252525] border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all dark:text-gray-200"
          />
        );
    }
  };

  return (
    <div className="w-[340px] bg-white dark:bg-[#111] border-l border-gray-200 dark:border-gray-800 h-full flex flex-col shadow-2xl z-20 animate-slide-in-right">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/50 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <Settings2 className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          <h2 className="font-bold text-gray-900 dark:text-white text-sm uppercase tracking-wide">Properties</h2>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-800">
        {/* Node Identity Card */}
        <div className="p-4 bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-900/10 dark:to-indigo-900/10 rounded-xl border border-violet-100 dark:border-violet-900/20">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-white dark:bg-[#1a1a1a] rounded-lg shadow-sm border border-violet-100 dark:border-violet-900/30 text-2xl">
              {node.data.icon}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white text-sm">{node.data.label}</h3>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 mt-1 rounded text-[10px] font-medium bg-violet-100 text-violet-700 dark:bg-violet-900/20 dark:text-violet-300 border border-violet-200 dark:border-violet-800">
                <Activity className="w-3 h-3" />
                {node.data.nodeType || 'Custom Node'}
              </span>
            </div>
          </div>
        </div>

        {/* Configuration Fields */}
        <div className="space-y-4">
          {/* Label Field */}
          <div className="group">
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wide">
              <Type className="w-3 h-3" />
              Label
            </label>
            <input
              type="text"
              value={node.data.label}
              onChange={(e) => handleLabelChange(e.target.value)}
              className="w-full bg-white dark:bg-[#252525] border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all dark:text-gray-200"
            />
          </div>

          {/* Node ID */}
          <div className="group">
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wide">
              <Fingerprint className="w-3 h-3" />
              Node ID
            </label>
            <div className="relative">
              <input
                type="text"
                value={node.id}
                readOnly
                className="w-full bg-gray-50 dark:bg-[#0a0a0a] border border-gray-200 dark:border-gray-800 rounded-lg px-3 py-2 text-xs font-mono text-gray-500 dark:text-gray-400 select-all focus:outline-none cursor-default"
              />
            </div>
          </div>
        </div>

        <div className="h-px bg-gray-100 dark:bg-gray-800" />

        {/* Parameters Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <List className="w-4 h-4 text-violet-500" />
              Parameters
            </h3>
            <span className="text-[10px] font-medium px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-500 rounded border border-gray-200 dark:border-gray-700">
              {Object.keys(parameters).length} Configured
            </span>
          </div>

          <div className="space-y-5">
            {node.data.nodeType === 'http-request' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Method</label>
                  {renderParameterInput({ name: 'method', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE'], default: 'GET' })}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 flex items-center justify-between max-w-full">
                    <span>URL</span>
                    <Globe className="w-3 h-3 text-gray-400" />
                  </label>
                  <input
                    type="text"
                    value={parameters.url || ''}
                    onChange={(e) => handleParameterChange('url', e.target.value)}
                    className="w-full bg-white dark:bg-[#252525] border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all dark:text-gray-200"
                    placeholder="https://api.example.com"
                  />
                </div>
              </>
            )}

            {node.data.nodeType === 'log' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Message</label>
                  <textarea
                    value={parameters.message || ''}
                    onChange={(e) => handleParameterChange('message', e.target.value)}
                    className="w-full bg-white dark:bg-[#252525] border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all dark:text-gray-200"
                    rows={3}
                    placeholder="Log message..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Level</label>
                  {renderParameterInput({ name: 'level', type: 'select', options: ['info', 'warn', 'error', 'debug'], default: 'info' })}
                </div>
              </>
            )}

            {/* Generic Editor */}
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 flex items-center gap-1.5">
                <Code className="w-3 h-3" />
                Raw JSON Configuration
              </label>
              <div className="relative">
                <textarea
                  value={JSON.stringify(parameters, null, 2)}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      setParameters(parsed);
                      onUpdate(node.id, { parameters: parsed });
                    } catch {
                      // Ignore invalid
                    }
                  }}
                  className="w-full bg-[#f8f9fa] dark:bg-[#0d1117] border border-gray-200 dark:border-gray-800 rounded-lg px-3 py-2 text-xs font-mono text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                  rows={8}
                  spellCheck={false}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
