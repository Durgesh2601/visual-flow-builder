import { FlowStoreProvider } from "@/store/flowStore";
import { FlowCanvas } from "@/components/FlowCanvas";
import { NodeSidebar } from "@/components/NodeSidebar";
import { JsonPreview } from "@/components/JsonPreview";
import { ImportExport } from "@/components/ImportExport";
import { useDeleteKey } from "@/hooks/useDeleteKey";

function AppContent() {
  useDeleteKey();
  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Flow Builder</h1>
        <ImportExport />
      </header>
      <main className="app__main">
        <div className="app__canvas-wrap">
          <FlowCanvas />
        </div>
        <NodeSidebar />
      </main>
      <footer className="app__footer">
        <JsonPreview />
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <FlowStoreProvider>
      <AppContent />
    </FlowStoreProvider>
  );
}
