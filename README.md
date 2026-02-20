# Flow Builder

A visual flow builder for creating flowcharts with nodes and conditional edges. Export and import JSON, manage node properties and edges from a sidebar, and see live validation and JSON preview.

## Run locally

### Prerequisites

- Node.js 18+
- npm or yarn

### Setup and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for production

```bash
npm run build
npm run preview
```

## Design choices

- **React + TypeScript + Vite**: Fast dev experience and type safety.
- **@xyflow/react**: Handles canvas, drag-and-drop, pan/zoom, and edge drawing. Custom node and edge types for labels and start badge.
- **Single global store**: One React context + useReducer holds nodes, edges, selected node, and start node. Schema is derived for export; import replaces store state.
- **Schema**: `FlowSchema` has `start_node_id` and `nodes[]`. Each node has `id`, `description`, `prompt`, and `edges[]`. Each edge has `to_node_id`, `condition`, and optional `parameters` (key-value).
- **Validation**: Unique node IDs, required description, start node must exist. Disconnected nodes (not reachable from start) are reported in the JSON preview. Inline errors in the sidebar for ID and description.
- **Bonus**: Import JSON, Copy/Download JSON, Delete key removes selected node, disconnected-node warning, edge parameters editable in sidebar with add/remove.

## Project structure

```
src/
  components/     # FlowCanvas, NodeSidebar, JsonPreview, ImportExport, nodes/, edges/
  store/         # FlowStoreProvider and reducer
  types/         # Schema and flow types
  utils/         # validation, schemaTransform
  hooks/         # useDeleteKey
```

## Usage

1. **Add node**: Drag "+ Add node" from the top-left onto the canvas (or add via sidebar by first adding one node).
2. **Connect nodes**: Drag from a node’s bottom handle to another node’s top handle.
3. **Edit node**: Click a node to open the right sidebar. Set ID (unique), description (required), prompt, and outgoing edges (target + condition + optional parameters). Use "Set as start" to mark the start node.
4. **Delete**: Select a node and press Delete or Backspace.
5. **JSON**: Use Copy or Download in the bottom panel. Paste or load valid JSON via "Import JSON" to replace the flow.
