# Reproducible examples

Every non-trivial code claim in the cheatsheets has a runnable/checkable home here.

```bash
cd examples
npm install
npm run verify        # runs both checks below
# npm run verify:js   → node runs js/behaviors.mjs (exits non-zero on any failure)
# npm run verify:ts   → tsc --noEmit type-checks all ts/*.ts(x) under --strict
```

- `js/behaviors.mjs` — proves the JS gotchas the sheets teach (closures/module privacy,
  prototype inheritance, reference-vs-deep equality, event-loop order, sequential-await
  vs `Promise.all`). Runnable with `node`.
- `ts/patterns.ts` — core TS patterns (discriminated unions + exhaustive `never`,
  `satisfies`, `as const`, generics, type guards, utility types).
- `ts/react-typing.tsx` — typing the React surface (props/children, state, events, refs,
  generic components, typed context/reducer).
- `ts/e2e.tsx` — the pro stack end-to-end: Zod → typed fetch → TanStack Query → RHF form.
- `ts/exercises.tsx` — reference solutions for `EXERCISES.md`.

If `npm run verify` is green, the code in the docs is correct.
