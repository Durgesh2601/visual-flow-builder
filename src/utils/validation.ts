import type { FlowSchema } from '@/types/schema';

export function validateFlowSchema(schema: FlowSchema): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  let hasEmptyId = false;
  let hasDupId = false;

  if (!schema.nodes?.length) return errors;

  for (const node of schema.nodes) {
    const id = node.id?.trim();
    if (!id) hasEmptyId = true;
    else if (ids.has(id)) hasDupId = true;
    else ids.add(id);
    if (node.description === undefined || node.description === null || String(node.description).trim() === '') {
      errors.push(`${node.id || 'node'}: description required`);
    }
  }
  if (hasEmptyId) errors.push('Node ID is required');
  if (hasDupId) errors.push('Node IDs must be unique');
  if (!schema.start_node_id?.trim()) errors.push('Start node is required');
  else if (!ids.has(schema.start_node_id)) errors.push('Start node must exist');

  return errors;
}

export function getDisconnectedNodeIds(schema: FlowSchema): string[] {
  const nodeMap = new Map(schema.nodes.map((n) => [n.id, n]));
  const reachable = new Set<string>();
  const queue = [schema.start_node_id].filter((id) => nodeMap.has(id));
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (reachable.has(id)) continue;
    reachable.add(id);
    const node = nodeMap.get(id);
    if (node?.edges) {
      for (const e of node.edges) {
        if (e.to_node_id && nodeMap.has(e.to_node_id)) queue.push(e.to_node_id);
      }
    }
  }
  return schema.nodes.map((n) => n.id).filter((id) => !reachable.has(id));
}
