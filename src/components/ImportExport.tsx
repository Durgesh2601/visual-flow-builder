import { useRef } from 'react';
import { useFlowStore } from '@/store/flowStore';
import type { FlowSchema } from '@/types/schema';
import { validateFlowSchema } from '@/utils/validation';

export function ImportExport() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { dispatch } = useFlowStore();

  const handleImport = () => {
    inputRef.current?.click();
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const json = JSON.parse(reader.result as string) as FlowSchema;
        const errs = validateFlowSchema(json);
        if (errs.length > 0) {
          alert(`Invalid flow: ${errs.join('; ')}`);
          return;
        }
        dispatch({ type: 'IMPORT_SCHEMA', payload: json });
      } catch {
        alert('Invalid JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="import-export">
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        onChange={onFileChange}
        className="import-export__hidden"
        aria-hidden
      />
      <button type="button" className="import-export__btn" onClick={handleImport}>
        Import JSON
      </button>
    </div>
  );
}
