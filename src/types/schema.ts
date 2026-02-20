export interface Edge {
  to_node_id: string;
  condition: string;
  parameters?: Record<string, string>;
}

export interface FlowNode {
  id: string;
  description: string;
  prompt: string;
  edges: Edge[];
}

export interface FlowSchema {
  start_node_id: string;
  nodes: FlowNode[];
}

export const DEFAULT_DESCRIPTION = '';
export const DEFAULT_PROMPT = '';
