// Reference SOLUTIONS for the realistic exercises (see ../EXERCISES.md).
// All type-check under `tsc --strict` with noUncheckedIndexedAccess.
import { useState, useEffect, useReducer } from "react";

// Exercise 1 — Typed Todo list (reducer with exhaustive actions)
export type Todo = { id: string; text: string; done: boolean };
type TodoAction =
  | { type: "add"; text: string }
  | { type: "toggle"; id: string }
  | { type: "remove"; id: string };

export function todoReducer(todos: Todo[], a: TodoAction): Todo[] {
  switch (a.type) {
    case "add": return [...todos, { id: crypto.randomUUID(), text: a.text, done: false }];
    case "toggle": return todos.map((t) => (t.id === a.id ? { ...t, done: !t.done } : t));
    case "remove": return todos.filter((t) => t.id !== a.id);
    default: {
      const _e: never = a;
      return _e;
    }
  }
}
export function useTodos() {
  return useReducer(todoReducer, [] as Todo[]);
}

// Exercise 2 — Generic useLocalStorage<T> hook (persisted state)
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : initial;
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}

// Exercise 3 — Search box with a discriminated-union result state
type Result = { id: string; title: string };
type SearchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; results: Result[] }
  | { status: "error"; error: string };

export function SearchBox() {
  const [q, setQ] = useState("");
  const [state, setState] = useState<SearchState>({ status: "idle" });

  async function run(term: string) {
    setState({ status: "loading" });
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setState({ status: "done", results: (await res.json()) as Result[] });
    } catch (e) {
      setState({ status: "error", error: e instanceof Error ? e.message : "failed" });
    }
  }

  return (
    <div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") void run(q); }}
      />
      {state.status === "loading" && <p>…</p>}
      {state.status === "error" && <p role="alert">{state.error}</p>}
      {state.status === "done" && (
        <ul>{state.results.map((r) => <li key={r.id}>{r.title}</li>)}</ul>
      )}
    </div>
  );
}
