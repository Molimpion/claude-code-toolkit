import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { interleave } from "./sr.mjs";

const SR = join(dirname(fileURLToPath(import.meta.url)), "sr");
const D0 = Date.UTC(2026, 0, 1);

function store(t) {
  const home = mkdtempSync(join(tmpdir(), "sr-test-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const s = { day: 0 };
  const env = () => ({ ...process.env, SPACED_REPETITION_HOME: home, SR_TODAY: new Date(D0 + s.day * 864e5).toISOString().slice(0, 10) });
  s.run = (args, data, ok = true) => {
    const p = spawnSync(SR, args, { input: JSON.stringify(data ?? null), encoding: "utf8", env: env() });
    assert.equal(p.status === 0, ok, p.stderr);
    if (!ok) return p.stderr;
    return args[0] === "list" ? p.stdout : JSON.parse(p.stdout);
  };
  s.runAsync = (args, data) => new Promise((resolve, reject) => {
    const p = spawn(SR, args, { env: env() });
    p.on("error", reject);
    p.on("close", resolve);
    p.stdin.end(JSON.stringify(data));
  });
  s.add = (...titles) => s.run(["add"], titles.map((title) => ({ title, points: ["p"] })));
  s.rate = (id, rating, q, ok = true) => s.run(["rate"], { id, question: q ?? `q${s.day}`, answer: "a", rating }, ok);
  s.ids = (...a) => s.run(["next", ...a]).cards.map((c) => c.id);
  return s;
}

test("um card novo volta em 1, 1, 2 e 8 dias conforme a nota, e Again encurta o intervalo", (t) => {
  const s = store(t);
  s.add("a", "b", "c", "d");
  const first = [["a", "again"], ["b", "hard"], ["c", "good"], ["d", "easy"]].map(([i, r]) => s.rate(i, r).in_days);
  assert.deepEqual(first, [1, 1, 2, 8]);
  s.day = 2;
  const good = s.rate("c", "good").in_days;
  assert.equal(good, 11);
  s.day += good;
  assert.equal(s.rate("c", "again").in_days, 2);
});

test("Good volta pelo menos um dia depois de Hard, e Easy um dia depois de Good", (t) => {
  const s = store(t);
  s.add("a");
  s.rate("a", "again");
  s.day = 1;
  s.rate("a", "again");
  s.day = 2;
  assert.deepEqual(s.run(["next", "a"]).cards[0].days_if_rated, { again: 1, hard: 1, good: 2, easy: 3 });
});

test("a prévia de dias é a mesma que a nota aplica", (t) => {
  const s = store(t);
  s.add("a");
  for (const [day, r] of [[0, "good"], [2, "hard"], [9, "again"]]) {
    s.day = day;
    const days = s.run(["next", "a"]).cards[0].days_if_rated;
    assert.equal(s.rate("a", r).in_days, days[r]);
  }
});

test("título com acento vira id sem acento, e o mesmo id não é adicionado duas vezes", (t) => {
  const s = store(t);
  assert.deepEqual(s.add("Idempotência").added, ["idempotencia"]);
  assert.deepEqual(s.add("idempotencia").already_exists, ["idempotencia"]);
});

test("a sessão traz no máximo dois cards", (t) => {
  const s = store(t);
  s.add("a", "b", "c");
  const n = s.run(["next"]);
  assert.deepEqual([n.cards.map((c) => c.id), n.left_after_this], [["a", "b"], 1]);
  for (const i of ["a", "b"]) s.rate(i, "good");
  assert.deepEqual(s.ids(), ["c"]);
});

test("cards vencidos vêm antes dos novos", (t) => {
  const s = store(t);
  s.add("a");
  s.rate("a", "good");
  s.add("x", "y");
  s.day = 9;
  const n = s.run(["next"]);
  assert.deepEqual([n.cards.map((c) => c.id), n.left_after_this], [["a", "x"], 1]);
});

test("cards do mesmo tópico não ficam em sequência quando há alternativa", () => {
  const cards = { a: { topic: "x" }, b: { topic: "x" }, c: { topic: "y" } };
  assert.deepEqual(interleave(["a", "b", "c"], cards), ["a", "c", "b"]);
});

test("repetir a mesma nota não aplica de novo, outra nota exige undo, e undo restaura o card", (t) => {
  const s = store(t);
  s.add("a");
  assert.deepEqual(s.rate("a", "good"), s.rate("a", "good"));
  assert.match(s.rate("a", "easy", undefined, false), /run undo/);
  s.run(["undo"]);
  assert.deepEqual(s.ids(), ["a"]);
  assert.equal(s.rate("a", "easy").in_days, 8);
});

test("pausar, retomar, fila de aprendizado, pronto e remover", (t) => {
  const s = store(t);
  s.add("a");
  s.run(["pause", "a"]);
  assert.deepEqual(s.ids(), []);
  s.run(["resume", "a"]);
  assert.deepEqual(s.ids(), ["a"]);
  s.run(["learn", "a"]);
  assert.deepEqual(s.run(["next", "a"]).skipped, ["a"]);
  assert.match(s.run(["list"]), /^a \| a \| learn \|/m);
  s.run(["ready", "a"]);
  assert.deepEqual(s.ids(), ["a"]);
  s.run(["remove", "a"]);
  assert.match(s.run(["remove", "a"], undefined, false), /no card "a"/);
});

test("três Again nas últimas quatro notas marcam o card como struggling", (t) => {
  const s = store(t);
  s.add("a");
  let r;
  for (s.day = 0; s.day < 3; s.day++) r = s.rate("a", "again");
  assert.equal(r.struggling, true);
});

test("gravações simultâneas não perdem nenhum card", async (t) => {
  const s = store(t);
  const titles = Array.from({ length: 20 }, (_, i) => `card-${i}`);
  const codes = await Promise.all(titles.map((title) => s.runAsync(["add"], { title, points: ["p"] })));
  assert.deepEqual(codes, titles.map(() => 0));
  const ids = s.run(["list"]).trim().split("\n").slice(1).map((l) => l.split(" | ")[0]).sort();
  assert.deepEqual(ids, [...titles].sort());
});
