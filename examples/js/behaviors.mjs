// Runnable proof of the JS behaviours the cheatsheets teach.  `node js/behaviors.mjs`
// Exits non-zero if any assertion fails (CI-friendly).
let fails = 0;
const ok = (name, cond) => { console.log((cond ? "PASS" : "FAIL") + ": " + name); if (!cond) fails++; };

// --- Organizing your JS code ---
const counter = () => { let n = 0; return () => ++n; };
const c = counter(); c();
ok("closure keeps private state", c() === 2);

const M = (() => { let secret = 42; return { get: () => secret }; })();
ok("module pattern hides `secret`", M.secret === undefined && M.get() === 42);

function Animal(n) { this.n = n; }
Animal.prototype.speak = function () { return this.n + " sound"; };
function Dog(n) { Animal.call(this, n); }
Dog.prototype = Object.create(Animal.prototype);
Dog.prototype.constructor = Dog;
const d = new Dog("rex");
ok("prototype chain inheritance", d.speak() === "rex sound" && d instanceof Animal);

const make = (x) => ({ get: () => x });
ok("factory closure privacy", make(7).get() === 7 && make(7).x === undefined);

// --- Testing: equality semantics behind toBe vs toEqual ---
ok("toBe/=== is reference equality", ({}) !== ({}));
ok("toEqual is deep equality", JSON.stringify({ a: { b: 1 } }) === JSON.stringify({ a: { b: 1 } }));

// --- Classes ---
ok("Object.is(NaN,NaN) true; (0,-0) false", Object.is(NaN, NaN) === true && Object.is(0, -0) === false);

// --- Async & APIs (event loop + await) ---
async function seq() { let s = 0; for (const p of [1, 2, 3]) s += await Promise.resolve(p); return s; }
async function par() { return (await Promise.all([1, 2, 3].map((x) => Promise.resolve(x)))).reduce((a, b) => a + b, 0); }
const order = [];
order.push("sync1");
queueMicrotask(() => order.push("micro"));
Promise.resolve().then(() => order.push("promise"));
setTimeout(async () => {
  order.push("macro");
  ok("event-loop order sync<micro<promise<macro", order.join("|") === "sync1|sync2|micro|promise|macro");
  ok("await-in-loop is sequential (sum=6)", (await seq()) === 6);
  ok("Promise.all runs in parallel (sum=6)", (await par()) === 6);
  console.log(fails === 0 ? "\nALL PASS" : "\n" + fails + " FAILED");
  process.exit(fails === 0 ? 0 : 1);
}, 0);
order.push("sync2");
