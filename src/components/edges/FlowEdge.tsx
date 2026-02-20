import { memo } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from '@xyflow/react';
import type { FlowEdgeData } from '@/types/flow';
import type { Edge } from '@xyflow/react';

function FlowEdgeComponent(props: EdgeProps<Edge<FlowEdgeData>>) {
  const {
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
    selected,
  } = props;
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });
  const label = (data?.condition ?? '') as string;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        className={selected ? 'flow-edge--selected' : ''}
      />
      <EdgeLabelRenderer>
        <div
          className="flow-edge-label"
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
        >
          {label || '(condition)'}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

export const FlowEdge = memo(FlowEdgeComponent);
