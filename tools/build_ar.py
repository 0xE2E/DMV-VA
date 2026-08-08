#!/usr/bin/env python3
"""
Build questions-ar.json from English questions.json + Arabic fragments.

Each fragment in _i18n/ contains: [ {questionID, question, answers:[{value,text}x4], feedback}, ... ]
This script overlays the Arabic text onto the original structure, preserving
images, category, correctAnswer and other untouched fields.
"""
import json, os, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with open(os.path.join(ROOT, "questions.json"), encoding="utf-8") as f:
    questions = json.load(f)

by_id = {q["questionID"]: q for q in questions}

fragments = glob.glob(os.path.join(ROOT, "_i18n", "frag_*.json"))
fragments.sort()
merged = {}
for path in fragments:
    with open(path, encoding="utf-8") as f:
        for item in json.load(f):
            qid = item.get("questionID")
            if not qid:
                raise SystemExit(f"Bad fragment {path}: entry missing questionID: {item}")
            if qid in merged:
                raise SystemExit(f"Duplicate questionID {qid} in {path}")
            merged[qid] = item

if len(merged) != len(questions):
    missing = set(by_id) - set(merged)
    extra = set(merged) - set(by_id)
    raise SystemExit(f"count mismatch: {len(merged)} translated vs {len(questions)} total; missing={len(missing)} extra={missing if len(missing)<=10 else len(missing)}")

out = []
for q in questions:
    tr = merged[q["questionID"]]
    q = dict(q)
    q["question"] = tr["question"]
    q["feedback"] = tr["feedback"]
    # overlay answers by value slot
    tr_by_val = {a["value"]: a["text"] for a in tr["answers"]}
    q["answers"] = [{"value": a["value"], "text": tr_by_val.get(a["value"], a["text"])} for a in q["answers"]]
    out.append(q)

target = os.path.join(ROOT, "questions-ar.json")
with open(target, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))

# Sanity report
ar_count = sum(1 for q in out if any("؀" <= ch <= "ۿ" for ch in q["question"]))
print(f"OK: {len(out)} questions -> {target}  (Arabic question field present in {ar_count})")