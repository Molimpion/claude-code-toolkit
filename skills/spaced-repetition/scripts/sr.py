#!/usr/bin/env python3
"""Spaced repetition store and scheduler (FSRS-6, via py-fsrs).

  sr.py add              cards as JSON on stdin: {"title","topic","points":[...],"source"} or a list of them
  sr.py next [id ...]    cards to ask now; with ids, only those cards, due or not
  sr.py rate             JSON on stdin: {"id","question","answer","rating": "again|hard|good|easy"}
  sr.py undo             revert the last rating
  sr.py list             every card, its next date and the chance of recalling it today (R)
  sr.py pause|resume|remove <id>
  sr.py learn <id>       move to the learn queue (out of review)
  sr.py ready <id>       learned it: back to new, schedule restarted

Data: ~/.spaced-repetition/cards.json (override the folder with SPACED_REPETITION_HOME).
Setup: python3 -m venv ~/.cache/spaced-repetition/venv && ~/.cache/spaced-repetition/venv/bin/pip install fsrs==6.3.4
"""
import json, os, re, sys, unicodedata
from datetime import date, datetime, timezone
from pathlib import Path

VENV = Path.home() / ".cache/spaced-repetition/venv"
try:
    from fsrs import Card, Rating, Scheduler
except ImportError:
    py = VENV / "bin/python"
    if Path(sys.prefix).resolve() == VENV.resolve() or not py.exists():
        sys.exit(f"fsrs not installed. Run:\n  python3 -m venv {VENV} && {VENV}/bin/pip install fsrs==6.3.4")
    os.execv(py, [str(py), *sys.argv])

SESSION = 2
STRUGGLING = 3

SCHED = Scheduler(learning_steps=(), relearning_steps=(), enable_fuzzing=False)
HOME = Path(os.environ.get("SPACED_REPETITION_HOME", Path.home() / ".spaced-repetition"))
DB = HOME / "cards.json"


def today():
    return date.fromisoformat(os.environ["SR_TODAY"]) if "SR_TODAY" in os.environ else date.today()


def noon(d):
    return datetime(d.year, d.month, d.day, 12, tzinfo=timezone.utc)


def load():
    return json.loads(DB.read_text("utf-8")) if DB.exists() else {}


def save(cards):
    HOME.mkdir(parents=True, exist_ok=True)
    tmp = DB.with_suffix(".tmp")
    tmp.write_text(json.dumps(cards, ensure_ascii=False, indent=2), "utf-8")
    os.replace(tmp, DB)


def out(x):
    print(json.dumps(x, ensure_ascii=False, indent=2))


def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def get(cards, id):
    return cards[id] if id in cards else sys.exit(f"no card {id!r}; see: sr.py list")


def due(c):
    return Card.from_json(c["fsrs"]).due.date()


def recall(c):
    return SCHED.get_card_retrievability(Card.from_json(c["fsrs"]), noon(today()))


def preview(c):
    return {r.name.lower(): (SCHED.review_card(Card.from_json(c["fsrs"]) if c["fsrs"] else Card(), r, noon(today()))[0]
                             .due.date() - today()).days for r in Rating}


def add(_):
    new, cards, res = json.load(sys.stdin), load(), {"added": [], "already_exists": []}
    for n in new if isinstance(new, list) else [new]:
        if not n.get("title") or not n.get("points"):
            sys.exit("each card needs a title and points; nothing was saved")
        id = slug(n["title"]) or sys.exit("title needs letters or digits; nothing was saved")
        if id in cards:
            res["already_exists"].append(id)
            continue
        cards[id] = {"title": n["title"], "topic": n.get("topic") or n["title"], "points": n["points"],
                     "source": n.get("source", ""), "status": "learn" if n.get("learn") else "new",
                     "paused": False, "added": str(today()), "fsrs": None, "log": []}
        res["added"].append(id)
    save(cards)
    out(res)


def interleave(ids, cards):
    ids, res = list(ids), []
    while ids:
        pick = next((i for i in ids if not res or cards[i]["topic"] != cards[res[-1]]["topic"]), ids[0])
        ids.remove(pick)
        res.append(pick)
    return res


def next_(ids):
    cards = load()
    for i in ids:
        get(cards, i)
    on = {i: c for i, c in cards.items() if not c["paused"] and c["status"] != "learn"}
    if ids:
        pool = [i for i in dict.fromkeys(ids) if i in on]
        pool.sort(key=lambda i: recall(on[i]) if on[i]["fsrs"] else 1)
        pick, left = pool[:SESSION], len(pool) - len(pool[:SESSION])
    else:
        late = sorted((i for i, c in on.items() if c["status"] == "review" and due(c) <= today()),
                      key=lambda i: recall(on[i]))
        fresh = [i for i, c in on.items() if c["status"] == "new"]
        pool = late + fresh
        pick, left = pool[:SESSION], len(pool[SESSION:])
    upcoming = [due(c) for c in on.values() if c["status"] == "review" and due(c) > today()]
    out({"cards": [{"id": i, **{k: cards[i][k] for k in ("title", "topic", "points", "source", "status")},
                    "days_if_rated": preview(cards[i]),
                    "history": [{k: l[k] for k in ("at", "question", "answer", "rating")} for l in cards[i]["log"][-3:]]}
                   for i in interleave(pick, cards)],
         "left_after_this": left,
         "skipped": [i for i in ids if i not in on],
         "next_date": str(min(upcoming)) if upcoming else None})


def rate(_):
    r, cards = json.load(sys.stdin), load()
    c = get(cards, r["id"])
    if c["status"] == "learn":
        sys.exit("card is in the learn queue; run ready first")
    name = r["rating"].lower()
    if name not in ("again", "hard", "good", "easy"):
        sys.exit("rating must be again, hard, good or easy")
    last = c["log"][-1] if c["log"] else None
    if last and last["at"] == str(today()) and last["question"] == r["question"]:
        if last["rating"] != name:
            sys.exit(f"this question was already rated {last['rating']}; run undo, then rate again")
    else:
        card, _ = SCHED.review_card(Card.from_json(c["fsrs"]) if c["fsrs"] else Card(),
                                    Rating[name.capitalize()], noon(today()))
        c["log"].append({"at": str(today()), "seq": 1 + max((l["seq"] for x in cards.values() for l in x["log"]), default=0),
                         "question": r["question"], "answer": r["answer"], "rating": name,
                         "before": {"status": c["status"], "fsrs": c["fsrs"]}})
        c.update(status="review", fsrs=card.to_json())
        save(cards)
    out({"id": r["id"], "rating": name, "next_date": str(due(c)), "in_days": (due(c) - today()).days,
         "struggling": [l["rating"] for l in c["log"][-4:]].count("again") >= STRUGGLING})


def undo(_):
    cards = load()
    rated = [i for i, c in cards.items() if c["log"]]
    if not rated:
        sys.exit("nothing to undo")
    id = max(rated, key=lambda i: cards[i]["log"][-1]["seq"])
    l = cards[id]["log"].pop()
    cards[id].update(l["before"])
    save(cards)
    out({"undone": id, "rating": l["rating"], "question": l["question"], "answer": l["answer"]})


def list_(_):
    cards = load()
    print("id | topic | status | next | R today | reviews")
    order = {"review": 0, "new": 1, "learn": 2}
    for i, c in sorted(cards.items(), key=lambda x: (order[x[1]["status"]], due(x[1]) if x[1]["status"] == "review" else today())):
        rev = c["status"] == "review"
        print(" | ".join([i, c["topic"], c["status"] + (" (paused)" if c["paused"] else ""),
                          str(due(c)) if rev else "-", f"{recall(c):.0%}" if rev else "-", str(len(c["log"]))]))


def change(**kw):
    def run(ids):
        cards = load()
        for i in ids or sys.exit("which card id?"):
            get(cards, i).update(kw)
        save(cards)
        out({"updated": ids, **kw})
    return run


def remove(ids):
    cards = load()
    gone = {i: get(cards, i) for i in ids or sys.exit("which card id?")}
    for i in gone:
        del cards[i]
    save(cards)
    out({"removed": list(gone)})


CMDS = {"add": add, "next": next_, "rate": rate, "undo": undo, "list": list_, "remove": remove,
        "pause": change(paused=True), "resume": change(paused=False),
        "learn": change(status="learn", fsrs=None), "ready": change(status="new", fsrs=None)}

if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] not in CMDS:
        sys.exit(__doc__)
    CMDS[sys.argv[1]](sys.argv[2:])
