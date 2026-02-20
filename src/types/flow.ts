import type { Node, Edge } from '@xyflow/react';

export type FlowNodeData = {
  id: string;
  label: string;
  description: string;
  prompt: string;
  edges: { to_node_id: string; condition: string; parameters?: Record<string, string> }[];
  isStart: boolean;
};

export type FlowEdgeData = {
  condition: string;
  parameters?: Record<string, string>;
};

export type FlowNodeType = Node<FlowNodeData>;
export type FlowEdgeType = Edge<FlowEdgeData>;
