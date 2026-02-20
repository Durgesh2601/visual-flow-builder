import { useCallback, useEffect, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  type Connection,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { FlowNode } from '@/components/nodes/FlowNode';
import { FlowEdge } from '@/components/edges/FlowEdge';
import { useFlowStore } from '@/store/flowStore';
import type { FlowNodeData, FlowEdgeData } from '@/types/flow';

const nodeTypes = { flowNode: FlowNode };
const edgeTypes = { flowEdge: FlowEdge };

function FlowPositionRef({ positionRef }: { positionRef: React.MutableRefObject<((x: number, y: number) => { x: number; y: number }) | null> }) {
  const { screenToFlowPosition } = useReactFlow();
  positionRef.current = (x: number, y: number) => screenToFlowPosition({ x, y });
  return null;
}

export function FlowCanvas() {
  const { state, dispatch } = useFlowStore();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<FlowNodeData>>(state.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge<FlowEdgeData>>(state.edges);
  const screenToFlowRef = useRef<((x: number, y: number) => { x: number; y: number }) | null>(null);

  useEffect(() => {
    setNodes(state.nodes);
    setEdges(state.edges);
  }, [state.nodes, state.edges, setNodes, setEdges]);

  const syncToStore = useCallback(
    (newNodes: Node<FlowNodeData>[], newEdges: Edge<FlowEdgeData>[]) => {
      dispatch({ type: 'SET_NODES', payload: newNodes });
      dispatch({ type: 'SET_EDGES', payload: newEdges });
    },
    [dispatch]
  );

  const handleNodesChange: OnNodesChange<Node<FlowNodeData>> = useCallback(
    (changes) => {
      onNodesChange(changes);
    },
    [onNodesChange]
  );

  const handleEdgesChange: OnEdgesChange<Edge<FlowEdgeData>> = useCallback(
    (changes) => {
      onEdgesChange(changes);
    },
    [onEdgesChange]
  );

  useEffect(() => {
    syncToStore(nodes, edges);
  }, [nodes, edges]);

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            data: { condition: '' },
            type: 'flowEdge',
          },
          eds
        )
      );
    },
    [setEdges]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node<FlowNodeData>) => {
      dispatch({ type: 'SELECT_NODE', payload: node.id });
    },
    [dispatch]
  );

  const onPaneClick = useCallback(() => {
    dispatch({ type: 'SELECT_NODE', payload: null });
  }, [dispatch]);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    (event.dataTransfer as DataTransfer).dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const pos = screenToFlowRef.current?.(event.clientX, event.clientY);
      if (pos) dispatch({ type: 'ADD_NODE', payload: { x: pos.x - 100, y: pos.y - 30 } });
    },
    [dispatch]
  );

  const onDragStart = useCallback((event: React.DragEvent) => {
    (event.dataTransfer as DataTransfer).setData('application/reactflow', 'node');
    (event.dataTransfer as DataTransfer).effectAllowed = 'move';
  }, []);

  return (
    <div className="flow-canvas">
      <div
        className="flow-canvas__drop-zone"
        onDrop={onDrop}
        onDragOver={onDragOver}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={handleNodesChange}
          onEdgesChange={handleEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes as import('@xyflow/react').NodeTypes}
          edgeTypes={edgeTypes as import('@xyflow/react').EdgeTypes}
          fitView
          snapToGrid
          snapGrid={[16, 16]}
          defaultEdgeOptions={{ type: 'flowEdge' }}
        >
          <FlowPositionRef positionRef={screenToFlowRef} />
          <Background />
          <Controls />
          <MiniMap />
          <Panel position="top-left" className="flow-canvas__add-panel">
            <div
              className="flow-canvas__add-node"
              draggable
              onDragStart={onDragStart}
            >
              + Add node
            </div>
          </Panel>
        </ReactFlow>
      </div>
    </div>
  );
}
