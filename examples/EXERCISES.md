# Realistic exercises (short, well-rounded)

Do these in a fresh Vite `react-ts` app. Reference solutions live in `ts/` and type-check
under `tsc --strict`. Each has acceptance criteria so you can self-check.

### 1. Typed Todo list — `ts/exercises.tsx` → `todoReducer`
Build a todo list with a `useReducer`.
- [ ] `Todo = { id, text, done }`; actions `add | toggle | remove` as a discriminated union.
- [ ] The reducer has an exhaustive `switch` with a `never` default (adding an action without handling it is a **compile error**).
- [ ] No `any`; ids via `crypto.randomUUID()`.

### 2. `useLocalStorage<T>` — `ts/exercises.tsx` → `useLocalStorage`
A generic hook that persists state to `localStorage`.
- [ ] Signature `useLocalStorage<T>(key, initial): readonly [T, setter]`.
- [ ] Lazy initial read from storage; writes on change via `useEffect`.
- [ ] Works for `string`, `number`, and object `T` with no extra typing at the call site.

### 3. Search box with union state — `ts/exercises.tsx` → `SearchBox`
Debounce-free search that fetches on Enter.
- [ ] State is `idle | loading | done | error` (discriminated union — never juggle 3 booleans).
- [ ] `fetch` checks `res.ok` (it does **not** reject on 404/500).
- [ ] Renders exactly one branch per state; errors use `role="alert"`.

### 4. End-to-end feature — `ts/e2e.tsx`
Wire the pro stack: Zod schema → typed `getUser` → `useQuery` → typed RHF form.
- [ ] Types come from `z.infer`, not hand-written duplicates.
- [ ] API response is `Schema.parse(...)`d at the boundary.
- [ ] `useForm<Values>({ resolver: zodResolver(Schema) })`; field errors typed.

Run `npm run verify` to confirm your solutions type-check.
