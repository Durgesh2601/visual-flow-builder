import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { FlowNodeData } from '@/types/flow';
import type { Node } from '@xyflow/react';

function FlowNodeComponent(props: NodeProps<Node<FlowNodeData>>) {
  const { data, selected } = props;
  return (
    <div
      className={`flow-node ${data.isStart ? 'flow-node--start' : ''} ${selected ? 'flow-node--selected' : ''}`}
    >
      {data.isStart && <span className="flow-node__badge">Start</span>}
      <Handle type="target" position={Position.Top} className="flow-node__handle" />
      <div className="flow-node__label">{data.label || data.id}</div>
      <Handle type="source" position={Position.Bottom} className="flow-node__handle" />
    </div>
  );
}

export const FlowNode = memo(FlowNodeComponent);
