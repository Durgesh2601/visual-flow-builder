import type { Node, Edge } from '@xyflow/react';
import type { FlowSchema, FlowNode, Edge as SchemaEdge } from '@/types/schema';
import type { FlowNodeData, FlowEdgeData } from '@/types/flow';

export function flowToSchema(nodes: Node<FlowNodeData>[], edges: Edge<FlowEdgeData>[], startNodeId: string): FlowSchema {
  const edgesBySource = new Map<string, Edge<FlowEdgeData>[]>();
  for (const e of edges) {
    const list = edgesBySource.get(e.source) ?? [];
    list.push(e);
    edgesBySource.set(e.source, list);
  }

  const schemaNodes: FlowNode[] = nodes.map((node) => {
    const data = node.data;
    const outEdges = edgesBySource.get(node.id) ?? [];
    const schemaEdges: SchemaEdge[] = outEdges.map((e) => ({
      to_node_id: e.target,
      condition: e.data?.condition ?? '',
      parameters: e.data?.parameters,
    }));
    return {
      id: data.id,
      description: data.description ?? '',
      prompt: data.prompt ?? '',
      edges: schemaEdges,
    };
  });

  return {
    start_node_id: startNodeId,
    nodes: schemaNodes,
  };
}

export function schemaToFlow(schema: FlowSchema): {
  nodes: Node<FlowNodeData>[];
  edges: Edge<FlowEdgeData>[];
} {
  const nodes: Node<FlowNodeData>[] = schema.nodes.map((n, i) => ({
    id: n.id,
    type: 'flowNode',
    position: { x: 100 + i * 280, y: 100 + (i % 3) * 120 },
    data: {
      id: n.id,
      label: n.id,
      description: n.description ?? '',
      prompt: n.prompt ?? '',
      edges: n.edges ?? [],
      isStart: schema.start_node_id === n.id,
    },
  }));

  const edgeIdSet = new Set<string>();
  const edges: Edge<FlowEdgeData>[] = [];
  for (const node of schema.nodes) {
    for (const e of node.edges ?? []) {
      if (!e.to_node_id) continue;
      const id = `${node.id}-${e.to_node_id}-${e.condition}-${edges.length}`;
      if (edgeIdSet.has(id)) continue;
      edgeIdSet.add(id);
      edges.push({
        id,
        source: node.id,
        target: e.to_node_id,
        data: { condition: e.condition ?? '', parameters: e.parameters },
        type: 'flowEdge',
      });
    }
  }

  return { nodes, edges };
}
