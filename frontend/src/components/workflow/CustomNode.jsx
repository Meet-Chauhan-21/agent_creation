import React, { memo, useState, useRef, useEffect } from 'react';
import { Handle, Position, useReactFlow } from 'reactflow';
import {
  Globe, Code, Database, Clock, GitBranch,
  Mail, Webhook, Calendar, Play, Zap,
  Brain, Bot, MessageSquare, FileJson,
  Terminal, Server, Cloud, Lock,
  Headphones, Users, Share2, Briefcase, Settings, Phone, FileText,
  MessageCircle, Check, UserPlus, Ticket, X, History, RefreshCw, AlertTriangle, Shield,
  Power, Trash2, MoreHorizontal, Copy, Edit2
} from 'lucide-react';

const iconMap = {
  // Original
  'Globe': Globe, 'FileJson': FileJson, 'Terminal': Terminal, 'Clock': Clock,
  'GitBranch': GitBranch, 'Code': Code, 'Webhook': Webhook, 'Calendar': Calendar,
  'Mail': Mail, 'Database': Database, 'Bot': Bot, 'Brain': Brain,
  'MessageSquare': MessageSquare, 'Zap': Zap, 'Lock': Lock, 'Cloud': Cloud,
  'Server': Server,

  // New Additions
  'Headphones': Headphones, 'Users': Users, 'Share2': Share2, 'Briefcase': Briefcase,
  'Settings': Settings, 'Phone': Phone, 'FileText': FileText, 'MessageCircle': MessageCircle,
  'Check': Check, 'UserPlus': UserPlus, 'Ticket': Ticket, 'X': X,
  'History': History, 'RefreshCw': RefreshCw, 'AlertTriangle': AlertTriangle, 'Shield': Shield
};

const CustomNode = ({ id, data, selected }) => {
  const { setNodes } = useReactFlow();
  const IconComponent = iconMap[data.icon] || Code;
  const isInactive = data.active === false;
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleDelete = (e) => {
    e.stopPropagation();
    setNodes((nodes) => nodes.filter((n) => n.id !== id));
  };

  const handleToggle = (e) => {
    e.stopPropagation();
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return {
            ...n,
            data: { ...n.data, active: !n.data.active },
          };
        }
        return n;
      })
    );
  };

  const handleDuplicate = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    setNodes((nodes) => {
      const node = nodes.find((n) => n.id === id);
      if (!node) return nodes;
      const newNode = {
        ...node,
        id: `${node.id}-copy-${Date.now()}`,
        position: { x: node.position.x + 20, y: node.position.y + 20 },
        selected: false,
      };
      return [...nodes, newNode];
    });
  };

  const handleRename = (e) => {
    // Allow propagation to trigger onNodeClick (opening properties panel)
    setShowMenu(false);
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Triggers': 'from-orange-500 to-red-500',
      'AI': 'from-purple-500 to-pink-500',
      'Data': 'from-blue-500 to-cyan-500',
      'Logic': 'from-green-500 to-emerald-500',
      'Network': 'from-indigo-500 to-blue-500',
      'Communication': 'from-pink-500 to-rose-500',
      'Database': 'from-cyan-500 to-teal-500',
      'Utilities': 'from-gray-500 to-slate-500',
      'Action': 'from-violet-500 to-indigo-500',
      'Trigger': 'from-amber-500 to-orange-500',
    };
    return colors[data.category] || 'from-primary-500 to-primary-600';
  };

  return (
    <div className="relative group">
      {/* Node Actions Toolbar (n8n style) */}
      {/* Node Actions Toolbar (n8n style) */}
      <div className="absolute -top-10 left-1/2 -translate-x-1/2 pb-2 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-2 group-hover:translate-y-0 pointer-events-none group-hover:pointer-events-auto z-50">
        <div className="bg-white dark:bg-[#1a1a1a] p-1 rounded-full shadow-xl flex items-center gap-1 border border-gray-200 dark:border-gray-800">
          <button
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors text-violet-600 dark:text-violet-400"
            title="Run Node"
            onClick={(e) => e.stopPropagation()}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
          </button>

          <div className="w-px h-4 bg-gray-200 dark:bg-gray-700 mx-0.5" />

          <button
            onClick={handleToggle}
            className={`p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors ${isInactive ? 'text-gray-400 dark:text-gray-500' : 'text-green-500'}`}
            title={isInactive ? "Activate" : "Deactivate"}
          >
            <Power className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleDelete}
            className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 rounded-full transition-colors text-gray-400 dark:text-gray-500"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          <div className="relative" ref={menuRef}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className={`p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors ${showMenu ? 'text-violet-600 dark:text-violet-400 bg-gray-100 dark:bg-gray-800' : 'text-gray-400 dark:text-gray-500'}`}
              title="More Options"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>

            {showMenu && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-40 bg-white dark:bg-[#1a1a1a] rounded-xl shadow-xl border border-gray-200 dark:border-gray-800 py-1 overflow-hidden z-[100] origin-top text-left animate-in fade-in zoom-in-95 duration-100">
                <button
                  onClick={handleRename}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-violet-900/20 hover:text-violet-600 dark:hover:text-violet-300 flex items-center gap-2"
                >
                  <Edit2 className="w-3 h-3" />
                  Rename
                </button>
                <button
                  onClick={handleDuplicate}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-violet-900/20 hover:text-violet-600 dark:hover:text-violet-300 flex items-center gap-2"
                >
                  <Copy className="w-3 h-3" />
                  Duplicate
                </button>
                <div className="h-px bg-gray-100 dark:bg-gray-800 my-1" />
                <button
                  onClick={(e) => { handleDelete(e); setShowMenu(false); }}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        className={`px-4 py-3 shadow-lg rounded-xl border-2 bg-white dark:bg-[#1a1a1a] min-w-[180px] transition-all duration-200 ${selected
          ? 'border-primary-500 dark:border-primary-400 shadow-primary-500/50 scale-105'
          : 'border-gray-200 dark:border-gray-700 hover:border-primary-400 dark:hover:border-primary-600'
          } ${isInactive ? 'opacity-60 saturate-0' : ''}`}
      >
        <Handle
          type="target"
          position={Position.Left}
          className="w-3 h-3 !bg-gradient-to-r from-primary-500 to-primary-600 border-2 border-white dark:border-gray-800"
        />

        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${getCategoryColor(data.category)} flex items-center justify-center shadow-md`}>
            <IconComponent className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-sm text-gray-900 dark:text-white">
              {data.label}
            </div>
            {data.category && (
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {data.category}
              </div>
            )}
          </div>
        </div>

        {data.parameters && Object.keys(data.parameters).length > 0 && (
          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {Object.keys(data.parameters).length} parameter(s)
            </div>
          </div>
        )}

        <Handle
          type="source"
          position={Position.Right}
          className="w-3 h-3 !bg-gradient-to-r from-primary-500 to-primary-600 border-2 border-white dark:border-gray-800"
        />
      </div>
    </div>
  );
};

export default memo(CustomNode);
