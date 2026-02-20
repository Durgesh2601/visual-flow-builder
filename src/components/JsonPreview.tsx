import { useMemo } from 'react';
import { useFlowStore } from '@/store/flowStore';
import { validateFlowSchema, getDisconnectedNodeIds } from '@/utils/validation';

export function JsonPreview() {
  const { getSchema } = useFlowStore();
  const schema = getSchema();
  const raw = useMemo(() => JSON.stringify(schema, null, 2), [schema]);
  const errors = useMemo(() => validateFlowSchema(schema), [schema]);
  const disconnected = useMemo(() => getDisconnectedNodeIds(schema), [schema]);

  const copy = () => navigator.clipboard.writeText(raw);

  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
    a.download = 'flow.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <section className="json-preview">
      <header className="json-preview__header">
        <h2 className="json-preview__title">JSON Preview</h2>
        <div className="json-preview__actions">
          <button type="button" className="json-preview__btn" onClick={copy}>Copy</button>
          <button type="button" className="json-preview__btn" onClick={download}>Download</button>
        </div>
      </header>
      {errors.length > 0 && (
        <ul className="json-preview__errors">
          {errors.map((msg, i) => (
            <li key={i} className="json-preview__error">{msg}</li>
          ))}
        </ul>
      )}
      {disconnected.length > 0 && (
        <div className="json-preview__warn">
          Disconnected: {disconnected.join(', ')}
        </div>
      )}
      <pre className="json-preview__code"><code>{raw}</code></pre>
    </section>
  );
}
