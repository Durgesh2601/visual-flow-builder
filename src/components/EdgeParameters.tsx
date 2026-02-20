import { useCallback } from 'react';

type Props = {
  parameters?: Record<string, string>;
  onChange: (params: Record<string, string>) => void;
};

export function EdgeParameters({ parameters = {}, onChange }: Props) {
  const entries = Object.entries(parameters);

  const update = useCallback(
    (key: string, value: string) => {
      if (value === '') {
        const next = { ...parameters };
        delete next[key];
        onChange(next);
      } else {
        onChange({ ...parameters, [key]: value });
      }
    },
    [parameters, onChange]
  );

  const remove = useCallback(
    (key: string) => {
      const next = { ...parameters };
      delete next[key];
      onChange(next);
    },
    [parameters, onChange]
  );

  const add = useCallback(() => {
    const k = `key_${Object.keys(parameters).length}`;
    onChange({ ...parameters, [k]: '' });
  }, [parameters, onChange]);

  return (
    <div className="edge-params">
      <span className="edge-params__label">Parameters</span>
      {entries.map(([k, v]) => (
        <div key={k} className="edge-params__row">
          <input
            type="text"
            className="sidebar__input edge-params__key"
            placeholder="Key"
            value={k}
            onChange={(e) => {
              const newKey = e.target.value;
              if (newKey !== k) {
                const next = { ...parameters };
                delete next[k];
                if (newKey.trim()) next[newKey.trim()] = v;
                onChange(next);
              }
            }}
          />
          <input
            type="text"
            className="sidebar__input edge-params__val"
            placeholder="Value"
            value={v}
            onChange={(e) => update(k, e.target.value)}
          />
          <button
            type="button"
            className="sidebar__btn sidebar__btn--danger edge-params__del"
            onClick={() => remove(k)}
            aria-label="Remove parameter"
          >
            ×
          </button>
        </div>
      ))}
      <button type="button" className="sidebar__btn sidebar__btn--secondary edge-params__add" onClick={add}>
        Add parameter
      </button>
    </div>
  );
}
