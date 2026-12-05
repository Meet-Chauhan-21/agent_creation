import React, { useCallback, useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useWorkflowStore } from '../store/workflowStore';
import Navbar from '../components/Navbar';
import UnsavedChangesModal from '../components/UnsavedChangesModal';
import NodePalette from '../components/workflow/NodePalette';
import NodePropertiesPanel from '../components/workflow/NodePropertiesPanel';
import RunPanel from '../components/workflow/RunPanel';
import CustomNode from '../components/workflow/CustomNode';
import { Save, Play, ArrowLeft, Clock, Loader } from 'lucide-react';
import { io } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:4000';

const nodeTypes = {
  custom: CustomNode,
};

export default function WorkflowEditor() {
  const { workflowId } = useParams();
  const navigate = useNavigate();
  const { currentWorkflow, fetchWorkflow, updateWorkflow, runWorkflow } = useWorkflowStore();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [showRunPanel, setShowRunPanel] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);
  const ref = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (workflowId) {
      loadWorkflow();
    }

    // Setup socket connection
    socketRef.current = io(WS_URL);

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [workflowId]);

  // Track changes to nodes and edges
  useEffect(() => {
    if (nodes.length > 0 || edges.length > 0) {
      // Don't mark as changed on initial load
      const isInitialLoad = !lastSaved && currentWorkflow;
      if (!isInitialLoad && currentWorkflow) {
        // Check if there are actual changes
        const nodesChanged = JSON.stringify(nodes) !== JSON.stringify(currentWorkflow.nodes || []);
        const edgesChanged = JSON.stringify(edges) !== JSON.stringify(currentWorkflow.edges || []);
        if (nodesChanged || edgesChanged) {
          setHasUnsavedChanges(true);
        }
      }
    }
  }, [nodes, edges]);

  // Warn before closing/refreshing with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const loadWorkflow = async () => {
    const workflow = await fetchWorkflow(workflowId);
    if (workflow) {
      setNodes(workflow.nodes || []);
      setEdges(workflow.edges || []);
      setLastSaved(new Date(workflow.updatedAt));
    }
  };

  const onConnect = useCallback(
    (params) => {
      const edge = {
        ...params,
        id: `edge-${params.source}-${params.target}-${Date.now()}`,
        type: 'smoothstep',
        animated: true,
        markerEnd: {
          type: MarkerType.ArrowClosed,
        },
      };
      setEdges((eds) => addEdge(edge, eds));
      setHasUnsavedChanges(true);
    },
    [setEdges]
  );

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
  }, []);



  const handleAddNode = useCallback(
    (nodeType) => {
      const newNode = {
        id: `node-${Date.now()}`,
        type: 'custom',
        position: {
          x: Math.random() * 500,
          y: Math.random() * 300,
        },
        data: {
          label: nodeType.name,
          nodeType: nodeType.id,
          icon: nodeType.icon,
          category: nodeType.category,
          parameters: {},
        },
      };
      setNodes((nds) => [...nds, newNode]);
      setHasUnsavedChanges(true);
    },
    [setNodes]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);




  const handleNodeUpdate = useCallback(
    (nodeId, data) => {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === nodeId) {
            return { ...node, data: { ...node.data, ...data } };
          }
          return node;
        })
      );
      setHasUnsavedChanges(true);
    },
    [setNodes]
  );

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    const result = await updateWorkflow(workflowId, {
      nodes: nodes.map(n => ({
        id: n.id,
        type: 'custom', // Force custom type to avoid 'default' fallacy
        position: n.position,
        data: n.data, // Data contains the semantic nodeType (e.g. trigger)
      })),
      edges: edges.map(e => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle,
        targetHandle: e.targetHandle,
        type: e.type || 'smoothstep',
        animated: e.animated !== undefined ? e.animated : true
      })),
      version: currentWorkflow?.version,
    });

    if (result.success) {
      setLastSaved(new Date());
      setSaveSuccess(true);
      setHasUnsavedChanges(false);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
    setIsSaving(false);
  };

  const handleRun = async () => {
    const result = await runWorkflow(workflowId, {});
    if (result.success) {
      setShowRunPanel(true);

      // Subscribe to run updates
      if (socketRef.current) {
        socketRef.current.emit('subscribe:run', result.run._id);
      }
    }
  };

  const handleSaveAndLeave = async () => {
    await handleSave();
    if (pendingNavigation) {
      navigate(pendingNavigation);
    }
  };

  const handleLeaveWithoutSaving = () => {
    if (pendingNavigation) {
      navigate(pendingNavigation);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-[#0a0a0a]">
      <Navbar />

      {/* Top Bar */}
      <div className="bg-white dark:bg-[#1a1a1a] border-b border-gray-200 dark:border-gray-800 px-4 py-2">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                if (hasUnsavedChanges) {
                  setPendingNavigation(`/projects/${currentWorkflow?.projectId}`);
                  setShowUnsavedModal(true);
                } else {
                  navigate(`/projects/${currentWorkflow?.projectId}`);
                }
              }}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 bg-gray-100 dark:bg-gray-800 rounded-lg transition-colors"
              title="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="h-6 w-px bg-gray-200 dark:bg-gray-700 mx-2" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">
                  {currentWorkflow?.name || 'Workflow'}
                </h1>
                {hasUnsavedChanges && (
                  <span className="w-2 h-2 rounded-full bg-amber-500" title="Unsaved changes"></span>
                )}
              </div>
              {lastSaved && (
                <p className="text-[10px] text-gray-400 dark:text-gray-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {lastSaved.toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-3 py-1.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-md text-xs font-bold flex items-center space-x-2 hover:opacity-90 transition-opacity"
            >
              {isSaving ? (
                <Loader className="w-3 h-3 animate-spin" />
              ) : saveSuccess ? (
                <div className="w-3 h-3 bg-green-500 rounded-full" />
              ) : (
                <Save className="w-3 h-3" />
              )}
              <span>{isSaving ? 'SAVING' : saveSuccess ? 'SAVED' : 'SAVE'}</span>
            </button>

            <button
              onClick={handleRun}
              className="px-3 py-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-md text-xs font-bold flex items-center space-x-2 hover:shadow-lg hover:shadow-violet-500/20 transition-all"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>RUN</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Node Palette */}
        <NodePalette onAddNode={handleAddNode} />

        {/* Canvas */}
        <div className="flex-1 relative bg-gray-100 dark:bg-[#0a0a0a]">
          <ReactFlow
            ref={ref}
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            snapToGrid={true}
            snapGrid={[15, 15]}
            connectionLineType="smoothstep"
            className="dark:bg-[#0a0a0a]"
            defaultEdgeOptions={{
              type: 'smoothstep',
              animated: true,
              style: { strokeWidth: 2 }
            }}
          >
            <Background className="dark:bg-[#0a0a0a]" gap={16} color="#4B5563" />
            <Controls />
            <MiniMap
              maskColor="rgba(0, 0, 0, 0.6)"
              nodeColor="#a855f7"
              nodeBorderRadius={8}
            />
          </ReactFlow>
        </div>

        {/* Properties Panel */}
        {selectedNode && (
          <NodePropertiesPanel
            node={selectedNode}
            onUpdate={handleNodeUpdate}
            onClose={() => setSelectedNode(null)}
          />
        )}

        {/* Run Panel */}
        {showRunPanel && (
          <RunPanel
            workflowId={workflowId}
            socket={socketRef.current}
            onClose={() => setShowRunPanel(false)}
          />
        )}
      </div>

      {/* Unsaved Changes Modal */}
      <UnsavedChangesModal
        isOpen={showUnsavedModal}
        setIsOpen={setShowUnsavedModal}
        onSave={handleSaveAndLeave}
        onDontSave={handleLeaveWithoutSaving}
      />

      {/* Context Menu */}

    </div >
  );
}
