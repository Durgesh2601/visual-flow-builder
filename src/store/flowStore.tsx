import {
  createContext,
  useCallback,
  useContext,
  useReducer,
  type ReactNode,
  type Dispatch,
} from 'react';
import type { Node, Edge } from '@xyflow/react';
import type { FlowSchema } from '@/types/schema';
import type { FlowNodeData, FlowEdgeData } from '@/types/flow';
import { flowToSchema, schemaToFlow } from '@/utils/schemaTransform';
import { v4 as uuidv4 } from 'uuid';

type FlowState = {
  nodes: Node<FlowNodeData>[];
  edges: Edge<FlowEdgeData>[];
  startNodeId: string;
  selectedNodeId: string | null;
};

type FlowAction =
  | { type: 'SET_NODES'; payload: Node<FlowNodeData>[] }
  | { type: 'SET_EDGES'; payload: Edge<FlowEdgeData>[] }
  | { type: 'SET_START_NODE'; payload: string }
  | { type: 'SELECT_NODE'; payload: string | null }
  | { type: 'ADD_NODE'; payload: { x: number; y: number } }
  | { type: 'DELETE_NODE'; payload: string }
  | { type: 'DELETE_EDGE'; payload: string }
  | { type: 'UPDATE_NODE_DATA'; payload: { id: string; data: Partial<FlowNodeData> } }
  | { type: 'IMPORT_SCHEMA'; payload: FlowSchema }
  | { type: 'DELETE_SELECTED' };

function flowReducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case 'SET_NODES':
      return { ...state, nodes: action.payload };
    case 'SET_EDGES':
      return { ...state, edges: action.payload };
    case 'SET_START_NODE':
      return { ...state, startNodeId: action.payload };
    case 'SELECT_NODE':
      return { ...state, selectedNodeId: action.payload };
    case 'ADD_NODE': {
      const id = `node_${uuidv4().slice(0, 8)}`;
      const isFirst = state.nodes.length === 0;
      const newNode: Node<FlowNodeData> = {
        id,
        type: 'flowNode',
        position: { x: action.payload.x, y: action.payload.y },
        data: {
          id,
          label: id,
          description: '',
          prompt: '',
          edges: [],
          isStart: isFirst,
        },
      };
      return {
        ...state,
        nodes: [...state.nodes, newNode],
        startNodeId: isFirst ? id : state.startNodeId,
      };
    }
    case 'DELETE_NODE': {
      const nodes = state.nodes.filter((n) => n.id !== action.payload);
      const edges = state.edges.filter((e) => e.source !== action.payload && e.target !== action.payload);
      const startNodeId =
        state.startNodeId === action.payload ? (nodes[0]?.id ?? '') : state.startNodeId;
      return {
        ...state,
        nodes,
        edges,
        startNodeId,
        selectedNodeId: state.selectedNodeId === action.payload ? null : state.selectedNodeId,
      };
    }
    case 'DELETE_EDGE': {
      return {
        ...state,
        edges: state.edges.filter((e) => e.id !== action.payload),
      };
    }
    case 'UPDATE_NODE_DATA': {
      const { id, data } = action.payload;
      const newId = data.id !== undefined ? data.id.trim() : id;
      const nodes = state.nodes.map((n) => {
        if (n.id !== id) return n;
        const updated = { ...n, data: { ...n.data, ...data } };
        if (newId !== id) {
          (updated as Node<FlowNodeData>).id = newId;
          updated.data.id = newId;
          updated.data.label = newId;
        }
        return updated;
      });
      const updateStart = state.startNodeId === id ? newId : state.startNodeId;
      const edges =
        newId !== id
          ? state.edges.map((e) => {
              if (e.source === id) return { ...e, source: newId };
              if (e.target === id) return { ...e, target: newId };
              return e;
            })
          : state.edges;
      return {
        ...state,
        nodes,
        edges,
        startNodeId: updateStart,
        selectedNodeId: state.selectedNodeId === id ? newId : state.selectedNodeId,
      };
    }
    case 'IMPORT_SCHEMA': {
      const { nodes, edges } = schemaToFlow(action.payload);
      return {
        ...state,
        nodes,
        edges,
        startNodeId: action.payload.start_node_id,
        selectedNodeId: null,
      };
    }
    case 'DELETE_SELECTED': {
      if (state.selectedNodeId) {
        return flowReducer(state, { type: 'DELETE_NODE', payload: state.selectedNodeId });
      }
      return state;
    }
    default:
      return state;
  }
}

const initialState: FlowState = {
  nodes: [],
  edges: [],
  startNodeId: '',
  selectedNodeId: null,
};

const FlowContext = createContext<{
  state: FlowState;
  dispatch: Dispatch<FlowAction>;
  getSchema: () => FlowSchema;
} | null>(null);

export function FlowStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(flowReducer, initialState);
  const getSchema = useCallback(() => {
    return flowToSchema(state.nodes, state.edges, state.startNodeId);
  }, [state.nodes, state.edges, state.startNodeId]);
  return (
    <FlowContext.Provider value={{ state, dispatch, getSchema }}>
      {children}
    </FlowContext.Provider>
  );
}

export function useFlowStore() {
  const ctx = useContext(FlowContext);
  if (!ctx) throw new Error('useFlowStore must be used within FlowStoreProvider');
  return ctx;
}
