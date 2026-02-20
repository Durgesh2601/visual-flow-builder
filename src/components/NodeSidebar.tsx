import { useCallback } from 'react';
import { useFlowStore } from '@/store/flowStore';
import { EdgeParameters } from '@/components/EdgeParameters';

export function NodeSidebar() {
  const { state, dispatch } = useFlowStore();
  const selected = state.nodes.find((n) => n.id === state.selectedNodeId);
  const idTrim = selected?.data.id.trim() ?? '';
  const descTrim = (selected?.data.description ?? '').toString().trim();
  const idError = !idTrim ? 'Required' : state.nodes.some((n) => n.id !== state.selectedNodeId && n.id === idTrim) ? 'Must be unique' : null;
  const descError = !descTrim ? 'Required' : null;

  const update = useCallback(
    (data: Partial<{ id: string; label: string; description: string; prompt: string }>) => {
      if (state.selectedNodeId) {
        dispatch({ type: 'UPDATE_NODE_DATA', payload: { id: state.selectedNodeId, data } });
      }
    },
    [dispatch, state.selectedNodeId]
  );

  const handleSetAsStart = useCallback(() => {
    if (state.selectedNodeId) dispatch({ type: 'SET_START_NODE', payload: state.selectedNodeId });
  }, [dispatch, state.selectedNodeId]);

  const handleAddEdge = useCallback(() => {
    if (!state.selectedNodeId) return;
    const other = state.nodes.find((n) => n.id !== state.selectedNodeId);
    if (!other) return;
    dispatch({
      type: 'SET_EDGES',
      payload: [
        ...state.edges,
        {
          id: `e-${state.selectedNodeId}-${other.id}-${Date.now()}`,
          source: state.selectedNodeId,
          target: other.id,
          data: { condition: '' },
          type: 'flowEdge',
        },
      ],
    });
  }, [state.selectedNodeId, state.nodes, state.edges, dispatch]);

  const setEdges = useCallback(
    (fn: (prev: typeof state.edges) => typeof state.edges) =>
      dispatch({ type: 'SET_EDGES', payload: fn(state.edges) }),
    [dispatch, state.edges]
  );

  if (!selected) {
    return (
      <aside className="sidebar">
        <div className="sidebar__empty">Select a node to edit</div>
      </aside>
    );
  }

  const outgoingEdges = state.edges.filter((e) => e.source === selected.id);
  const otherNodeIds = state.nodes.filter((n) => n.id !== selected.id).map((n) => n.id);

  return (
    <aside className="sidebar">
      <header className="sidebar__header">Edit node</header>
      <div className="sidebar__form">
        <label className="sidebar__label">
          Node ID
          <input
            type="text"
            className="sidebar__input"
            value={selected.data.id}
            onChange={(e) => update({ id: e.target.value, label: e.target.value })}
            placeholder="Unique ID"
          />
          {idError && <span className="sidebar__error">{idError}</span>}
        </label>
        <label className="sidebar__label">
          Description
          <textarea
            className="sidebar__input sidebar__textarea"
            value={selected.data.description}
            onChange={(e) => update({ description: e.target.value })}
            placeholder="Description"
            rows={2}
          />
          {descError && <span className="sidebar__error">{descError}</span>}
        </label>
        <label className="sidebar__label">
          Prompt
          <textarea
            className="sidebar__input sidebar__textarea"
            value={selected.data.prompt}
            onChange={(e) => update({ prompt: e.target.value })}
            placeholder="Prompt"
            rows={3}
          />
        </label>
        <div className="sidebar__actions">
          {state.startNodeId !== selected.id && (
            <button type="button" className="sidebar__btn sidebar__btn--secondary" onClick={handleSetAsStart}>
              Set as start
            </button>
          )}
        </div>
        <section className="sidebar__section">
          <div className="sidebar__section-header">
            <h3 className="sidebar__section-title">Outgoing edges</h3>
            <button
              type="button"
              className="sidebar__btn sidebar__btn--primary"
              onClick={handleAddEdge}
              disabled={otherNodeIds.length === 0}
            >
              Add edge
            </button>
          </div>
          <ul className="sidebar__edge-list">
            {outgoingEdges.map((edge) => (
              <li key={edge.id} className="sidebar__edge-item">
                <select
                  className="sidebar__input sidebar__select"
                  value={edge.target}
                  onChange={(e) => setEdges((eds) => eds.map((x) => (x.id === edge.id ? { ...x, target: e.target.value } : x)))}
                >
                  {otherNodeIds.map((tid) => (
                    <option key={tid} value={tid}>{tid}</option>
                  ))}
                </select>
                <input
                  type="text"
                  className="sidebar__input"
                  placeholder="Condition"
                  value={edge.data?.condition ?? ''}
                  onChange={(e) => setEdges((eds) => eds.map((x) => (x.id === edge.id ? { ...x, data: { ...x.data, condition: e.target.value } } : x)))}
                />
                <EdgeParameters
                  parameters={edge.data?.parameters}
                  onChange={(params) => setEdges((eds) => eds.map((x) => (x.id === edge.id ? { ...x, data: { condition: x.data?.condition ?? '', parameters: params } } : x)))}
                />
                <button
                  type="button"
                  className="sidebar__btn sidebar__btn--danger"
                  onClick={() => dispatch({ type: 'DELETE_EDGE', payload: edge.id })}
                  aria-label="Remove edge"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </aside>
  );
}
