// Core TypeScript patterns the cheatsheets use. Type-checks under `tsc --strict`.

// 1) Discriminated union for async state
export type Async<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: string };

export function view<T>(s: Async<T>): string {
  switch (s.status) {
    case "idle": return "idle";
    case "loading": return "…";
    case "success": return JSON.stringify(s.data);
    case "error": return s.error;
    default: {
      const _exhaustive: never = s; // compile error if a case is missed
      return _exhaustive;
    }
  }
}

// 2) satisfies — keep literal types AND check the shape
const config = { env: "prod", retries: 3 } satisfies Record<string, string | number>;
export const retries: number = config.retries;

// 3) as const → union of literals
export const ROLES = ["admin", "user", "guest"] as const;
export type Role = (typeof ROLES)[number];

// 4) generics with constraints
export function first<T>(xs: readonly T[]): T | undefined {
  return xs[0];
}

// 5) narrowing unknown with a type guard (never `any`)
export function isString(x: unknown): x is string {
  return typeof x === "string";
}

// 6) utility types for derived shapes
export type User = { id: string; name: string; email: string };
export type UserPatch = Partial<Pick<User, "name" | "email">>;
