import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const USAGE = `Spaced repetition store and scheduler (FSRS-6, via ts-fsrs). Run through scripts/sr, which holds the lock.

  sr add              cards as JSON on stdin: {"title","topic","points":[...],"source"} or a list of them
  sr next [id ...]    cards to ask now; with ids, only those cards, due or not
  sr rate             JSON on stdin: {"id","question","answer","rating": "again|hard|good|easy"}
  sr undo             revert the last rating
  sr list             every card, its next date and the chance of recalling it today (R)
  sr pause|resume|remove <id>
  sr learn <id>       move to the learn queue (out of review)
  sr ready <id>       learned it: back to new, schedule restarted

Data: ~/.claude/spaced-repetition/cards.json (override the folder with SPACED_REPETITION_HOME).
Setup: npm install --prefix ~/.claude/spaced-repetition --save-exact ts-fsrs@5.4.2`;

const LIB = join(homedir(), ".claude", "spaced-repetition");
const HOME = process.env.SPACED_REPETITION_HOME || LIB;
const DB = join(HOME, "cards.json");
const SESSION = 2;
const STRUGGLING = 3;
const RATINGS = ["again", "hard", "good", "easy"];

function fail(message) {
  process.stderr.write(message + "\n");
  process.exit(1);
}

async function loadFsrs() {
  let entry;
  try {
    entry = createRequire(join(LIB, "package.json")).resolve("ts-fsrs");
  } catch {
    fail(`ts-fsrs not installed. Run:\n  npm install --prefix ${LIB} --save-exact ts-fsrs@5.4.2`);
  }
  return import(pathToFileURL(entry).href);
}

const { fsrs, generatorParameters, createEmptyCard, Rating, TypeConvert } = await loadFsrs();

const SCHED = fsrs(generatorParameters({ enable_fuzz: false, enable_short_term: true, learning_steps: [], relearning_steps: [] }));
const GRADE = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good, easy: Rating.Easy };

function today() {
  if (process.env.SR_TODAY) return process.env.SR_TODAY;
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function noon(day) {
  return new Date(`${day}T12:00:00Z`);
}

function daysBetween(from, to) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
}

function load() {
  return existsSync(DB) ? JSON.parse(readFileSync(DB, "utf8")) : {};
}

function save(cards) {
  mkdirSync(HOME, { recursive: true });
  const tmp = DB.replace(/\.json$/, ".tmp");
  writeFileSync(tmp, JSON.stringify(cards, null, 2), "utf8");
  renameSync(tmp, DB);
}

function out(x) {
  console.log(JSON.stringify(x, null, 2));
}

function readStdin() {
  return JSON.parse(readFileSync(0, "utf8"));
}

function slug(s) {
  return s.normalize("NFKD").replace(/[^\x00-\x7f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function get(cards, id) {
  if (!(id in cards)) fail(`no card ${JSON.stringify(id)}; see: sr list`);
  return cards[id];
}

function fsrsCard(c) {
  return c.fsrs ? TypeConvert.card(c.fsrs) : createEmptyCard(noon(today()));
}

function due(c) {
  return TypeConvert.card(c.fsrs).due.toISOString().slice(0, 10);
}

function recall(c) {
  return SCHED.get_retrievability(TypeConvert.card(c.fsrs), noon(today()), false);
}

function preview(c) {
  return Object.fromEntries(RATINGS.map((r) => {
    const next = SCHED.next(fsrsCard(c), noon(today()), GRADE[r]).card;
    return [r, daysBetween(today(), next.due.toISOString().slice(0, 10))];
  }));
}

function add() {
  const input = readStdin();
  const cards = load();
  const res = { added: [], already_exists: [] };
  for (const n of Array.isArray(input) ? input : [input]) {
    if (!n.title || !n.points || n.points.length === 0) fail("each card needs a title and points; nothing was saved");
    const id = slug(n.title);
    if (!id) fail("title needs letters or digits; nothing was saved");
    if (id in cards) {
      res.already_exists.push(id);
      continue;
    }
    cards[id] = {
      title: n.title, topic: n.topic || n.title, points: n.points, source: n.source ?? "",
      status: n.learn ? "learn" : "new", paused: false, added: today(), fsrs: null, log: [],
    };
    res.added.push(id);
  }
  save(cards);
  out(res);
}

export function interleave(ids, cards) {
  const rest = [...ids];
  const res = [];
  while (rest.length) {
    const pick = rest.find((i) => !res.length || cards[i].topic !== cards[res.at(-1)].topic) ?? rest[0];
    rest.splice(rest.indexOf(pick), 1);
    res.push(pick);
  }
  return res;
}

function next(ids) {
  const cards = load();
  for (const i of ids) get(cards, i);
  const on = Object.fromEntries(Object.entries(cards).filter(([, c]) => !c.paused && c.status !== "learn"));
  let pick, left;
  if (ids.length) {
    const pool = [...new Set(ids)].filter((i) => i in on);
    pool.sort((a, b) => (on[a].fsrs ? recall(on[a]) : 1) - (on[b].fsrs ? recall(on[b]) : 1));
    pick = pool.slice(0, SESSION);
    left = pool.length - pick.length;
  } else {
    const late = Object.keys(on).filter((i) => on[i].status === "review" && due(on[i]) <= today()).sort((a, b) => recall(on[a]) - recall(on[b]));
    const fresh = Object.keys(on).filter((i) => on[i].status === "new");
    const pool = [...late, ...fresh];
    pick = pool.slice(0, SESSION);
    left = pool.length - pick.length;
  }
  const upcoming = Object.values(on).filter((c) => c.status === "review" && due(c) > today()).map(due).sort();
  out({
    cards: interleave(pick, cards).map((i) => ({
      id: i,
      title: cards[i].title, topic: cards[i].topic, points: cards[i].points, source: cards[i].source, status: cards[i].status,
      days_if_rated: preview(cards[i]),
      history: cards[i].log.slice(-3).map((l) => ({ at: l.at, question: l.question, answer: l.answer, rating: l.rating })),
    })),
    left_after_this: left,
    skipped: ids.filter((i) => !(i in on)),
    next_date: upcoming[0] ?? null,
  });
}

function rate() {
  const r = readStdin();
  const cards = load();
  const c = get(cards, r.id);
  if (c.status === "learn") fail("card is in the learn queue; run ready first");
  const name = String(r.rating).toLowerCase();
  if (!RATINGS.includes(name)) fail("rating must be again, hard, good or easy");
  const last = c.log.at(-1);
  if (last && last.at === today() && last.question === r.question) {
    if (last.rating !== name) fail(`this question was already rated ${last.rating}; run undo, then rate again`);
  } else {
    const card = SCHED.next(fsrsCard(c), noon(today()), GRADE[name]).card;
    const seq = 1 + Math.max(0, ...Object.values(cards).flatMap((x) => x.log.map((l) => l.seq)));
    c.log.push({ at: today(), seq, question: r.question, answer: r.answer, rating: name, before: { status: c.status, fsrs: c.fsrs } });
    c.status = "review";
    c.fsrs = card;
    save(cards);
  }
  out({
    id: r.id, rating: name, next_date: due(c), in_days: daysBetween(today(), due(c)),
    struggling: c.log.slice(-4).filter((l) => l.rating === "again").length >= STRUGGLING,
  });
}

function undo() {
  const cards = load();
  const rated = Object.keys(cards).filter((i) => cards[i].log.length);
  if (!rated.length) fail("nothing to undo");
  const id = rated.reduce((a, b) => (cards[b].log.at(-1).seq > cards[a].log.at(-1).seq ? b : a));
  const l = cards[id].log.pop();
  Object.assign(cards[id], l.before);
  save(cards);
  out({ undone: id, rating: l.rating, question: l.question, answer: l.answer });
}

function list() {
  const cards = load();
  const order = { review: 0, new: 1, learn: 2 };
  const key = ([, c]) => [order[c.status], c.status === "review" ? due(c) : today()];
  const rows = Object.entries(cards).sort((a, b) => {
    const [ka, kb] = [key(a), key(b)];
    return ka[0] - kb[0] || ka[1].localeCompare(kb[1]);
  });
  console.log("id | topic | status | next | R today | reviews");
  for (const [i, c] of rows) {
    const rev = c.status === "review";
    console.log([i, c.topic, c.status + (c.paused ? " (paused)" : ""), rev ? due(c) : "-", rev ? `${Math.round(recall(c) * 100)}%` : "-", String(c.log.length)].join(" | "));
  }
}

function change(fields) {
  return (ids) => {
    if (!ids.length) fail("which card id?");
    const cards = load();
    for (const i of ids) Object.assign(get(cards, i), fields);
    save(cards);
    out({ updated: ids, ...fields });
  };
}

function remove(ids) {
  if (!ids.length) fail("which card id?");
  const cards = load();
  for (const i of ids) get(cards, i);
  for (const i of ids) delete cards[i];
  save(cards);
  out({ removed: [...new Set(ids)] });
}

const CMDS = {
  add, next, rate, undo, list, remove,
  pause: change({ paused: true }), resume: change({ paused: false }),
  learn: change({ status: "learn", fsrs: null }), ready: change({ status: "new", fsrs: null }),
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [cmd, ...args] = process.argv.slice(2);
  if (!(cmd in CMDS)) fail(USAGE);
  CMDS[cmd](args);
}
