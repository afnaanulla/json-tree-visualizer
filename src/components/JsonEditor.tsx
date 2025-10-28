import { useState, useEffect } from 'react';

type JsonValue = null | boolean | number | string | JsonObject | JsonArray;
interface JsonObject { [k: string]: JsonValue }
interface JsonArray extends Array<JsonValue> {}

interface JsonEditorProps {
  value: string;
  onChange: (next: string) => void;
}

// Helper: parse JSON string safely
function tryParse(json: string): { ok: true; data: JsonValue } | { ok: false; error: string } {
  try {
    const data = JSON.parse(json);
    return { ok: true, data };
  } catch (e: any) {
    return { ok: false, error: e.message || String(e) };
  }
}

function isObject(v: any): v is JsonObject {
  return v && typeof v === 'object' && !Array.isArray(v);
}

function JsonNodeEditor({
  data,
  onUpdate,
  path = [],
}: {
  data: JsonValue;
  onUpdate: (next: JsonValue) => void;
  path?: (string | number)[];
}) {
  void path; // path is reserved for possible future enhancements
  // Primitive editor
  if (!isObject(data) && !Array.isArray(data)) {
    const type = data === null ? 'null' : typeof data;
    const [local, setLocal] = useState(String(data ?? ''));

    useEffect(() => {
      setLocal(String(data ?? ''));
    }, [data]);

    const commit = (nextStr: string) => {
      let next: JsonValue = nextStr;
      if (type === 'number') {
        const n = Number(nextStr);
        next = Number.isFinite(n) ? n : nextStr;
      } else if (type === 'boolean') {
        next = nextStr === 'true';
      } else if (type === 'null') {
        next = nextStr === '' ? null : nextStr;
      }
      onUpdate(next);
    };

    return (
      <div className="flex gap-2 items-center">
        <input
          className="rounded border px-2 py-1 text-sm w-full"
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onBlur={(e) => commit(e.target.value)}
        />
      </div>
    );
  }

  // Array editor
  if (Array.isArray(data)) {
    const arr = data as JsonArray;
    return (
      <div className="ml-4">
        {arr.map((item, i) => (
          <div key={i} className="mb-2 flex gap-2 items-start">
            <div className="text-xs text-gray-500">[{i}]</div>
            <div className="flex-grow">
              <JsonNodeEditor
                data={item}
                onUpdate={(next) => {
                  const nextArr = [...arr];
                  nextArr[i] = next;
                  onUpdate(nextArr as unknown as JsonValue);
                }}
              />
            </div>
            <button
              className="text-sm text-red-500"
              onClick={() => {
                const nextArr = arr.slice();
                nextArr.splice(i, 1);
                onUpdate(nextArr as unknown as JsonValue);
              }}
              title="Remove item"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          className="mt-2 rounded bg-gray-200 px-2 py-1 text-sm"
          onClick={() => onUpdate([...arr, null] as unknown as JsonValue)}
        >
          Add item
        </button>
      </div>
    );
  }

  // Object editor
  const obj = data as JsonObject;
  return (
    <div className="ml-2">
      {Object.keys(obj).map((key) => (
        <div key={key} className="mb-2 flex gap-2 items-start">
          <input
            className="w-36 rounded border px-2 py-1 text-sm"
            value={key}
            onChange={(e) => {
              const nextKey = e.target.value;
              if (nextKey === key) return;
              const nextObj: JsonObject = {};
              Object.keys(obj).forEach((k) => {
                if (k === key) {
                  nextObj[nextKey] = obj[k];
                } else if (k !== key) {
                  nextObj[k] = obj[k];
                }
              });
              onUpdate(nextObj as unknown as JsonValue);
            }}
          />
          <div className="flex-grow">
            <JsonNodeEditor
              data={obj[key]}
              onUpdate={(next) => {
                const nextObj = { ...obj };
                nextObj[key] = next;
                onUpdate(nextObj as unknown as JsonValue);
              }}
            />
          </div>
          <button
            className="text-sm text-red-500"
            onClick={() => {
              const nextObj = { ...obj };
              delete nextObj[key];
              onUpdate(nextObj as unknown as JsonValue);
            }}
            title="Remove key"
          >
            Remove
          </button>
        </div>
      ))}
      <AddKeyForm
        onAdd={(k) => onUpdate({ ...obj, [k]: null } as unknown as JsonValue)}
      />
    </div>
  );
}

function AddKeyForm({ onAdd }: { onAdd: (key: string) => void }) {
  const [key, setKey] = useState('');
  return (
    <div className="mt-2 flex gap-2 items-center">
      <input
        className="w-36 rounded border px-2 py-1 text-sm"
        placeholder="newKey"
        value={key}
        onChange={(e) => setKey(e.target.value)}
      />
      <button
        className="rounded bg-gray-200 px-2 py-1 text-sm"
        onClick={() => {
          if (!key) return;
          onAdd(key);
          setKey('');
        }}
      >
        Add key
      </button>
    </div>
  );
}

export default function JsonEditor({ value, onChange }: JsonEditorProps) {
  const parsed = tryParse(value);
  const [data, setData] = useState<JsonValue | null>(parsed.ok ? parsed.data : null);
  const [error, setError] = useState<string | null>(parsed.ok ? null : parsed.error);

  useEffect(() => {
    const p = tryParse(value);
    if (p.ok) {
      setData(p.data);
      setError(null);
    } else {
      setData(null);
      setError(p.error);
    }
  }, [value]);

  useEffect(() => {
    if (data !== null) {
      onChange(JSON.stringify(data, null, 2));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  if (error) {
    return (
      <div>
        <div className="mb-2 text-sm text-red-600">Invalid JSON: {error}</div>
        <textarea
          id="json-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-64 min-h-[10rem] w-full rounded-md border border-gray-300 p-2 font-mono text-sm shadow-inner dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
        />
      </div>
    );
  }

  if (data === null) return null;

  return (
    <div>
      <div className="mb-2 text-sm text-gray-600">Edit JSON (form view)</div>
      <div className="rounded border p-2 bg-white dark:bg-gray-800">
        <JsonNodeEditor data={data} onUpdate={(next) => setData(next as JsonValue)} />
      </div>
    </div>
  );
}
