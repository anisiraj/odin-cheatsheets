// Typing the everyday React surface. Type-checks with react + @types/react.
import React, { useState, useRef, useReducer, createContext, useContext } from "react";

// props: a `type`, children as React.ReactNode. No React.FC.
type CardProps = { title: string; onClose?: () => void; children: React.ReactNode };
export function Card({ title, onClose, children }: CardProps) {
  return (
    <section>
      <h2>{title}</h2>
      {onClose && <button onClick={onClose}>×</button>}
      {children}
    </section>
  );
}

// state + typed events + DOM ref
export function NameField() {
  const [name, setName] = useState<string>("");
  const ref = useRef<HTMLInputElement>(null);
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value);
  return <input ref={ref} value={name} onChange={onChange} />;
}

// discriminated union state, rendered
type Async<T> =
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: string };

export function View<T>({ s, render }: { s: Async<T>; render: (t: T) => React.ReactNode }) {
  switch (s.status) {
    case "loading": return <p>…</p>;
    case "success": return <>{render(s.data)}</>;
    case "error": return <p role="alert">{s.error}</p>;
    default: {
      const _e: never = s;
      return _e;
    }
  }
}

// generic list component
export function List<T>({ items, row }: { items: readonly T[]; row: (t: T) => React.ReactNode }) {
  return <ul>{items.map((it, i) => <li key={i}>{row(it)}</li>)}</ul>;
}

// typed context
const ThemeCtx = createContext<"light" | "dark">("light");
export const useTheme = () => useContext(ThemeCtx);

// typed reducer with exhaustiveness
type Action = { type: "inc" } | { type: "add"; by: number };
function reducer(n: number, a: Action): number {
  switch (a.type) {
    case "inc": return n + 1;
    case "add": return n + a.by;
    default: {
      const _e: never = a;
      return _e;
    }
  }
}
export function Counter() {
  const [n, dispatch] = useReducer(reducer, 0);
  return <button onClick={() => dispatch({ type: "add", by: 2 })}>{n}</button>;
}
