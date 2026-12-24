"""
check_eval.py — verify the eval set against what was actually scraped.

An eval is only as good as its answer key. This checks, against your own
corpus.json:

  1. every expected work exists for the expected author
  2. every "should refuse" topic is genuinely absent from that author's text

Run it from the mimir folder:

    python3 check_eval.py

It changes nothing. Fix or delete any row it flags before using the set.
"""

import csv
import json
import re
from pathlib import Path


def norm(s):
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def main():
    corpus = json.loads(Path("corpus.json").read_text())
    rows = list(csv.DictReader(open("mimir_eval.csv", newline="", encoding="utf-8")))

    titles = {}   # author -> list of normalised titles
    text = {}     # author -> lowercase full text
    for d in corpus:
        titles.setdefault(d["author"], []).append(norm(d["work_title"]))
        text[d["author"]] = text.get(d["author"], "") + " " + d["raw_text"].lower()
    all_authors = sorted(titles)

    problems = 0
    for r in rows:
        rid, q = r["id"], r["question"]
        exp_authors = [a for a in r["expected_authors"].split("|") if a]
        works = [w for w in r["expected_works"].split("|") if w]
        absent = [t for t in r["absent_terms"].split("|") if t]
        selected = all_authors if r["selected_authors"] == "ALL" \
            else r["selected_authors"].split("|")

        issues = []
        for a in exp_authors + [s for s in selected if s not in all_authors]:
            if a not in titles:
                issues.append(f"author '{a}' not in corpus")

        # Each expected work must match a title by one of the expected authors.
        pool = [t for a in (exp_authors or selected) for t in titles.get(a, [])]
        for w in works:
            if not any(norm(w) in t for t in pool):
                issues.append(f"no scraped title matches '{w}'")

        # Refusal topics must not appear in the selected authors' writing.
        for term in absent:
            pat = re.compile(r"\b" + re.escape(term.lower()) + r"\b")
            for a in selected:
                hits = len(pat.findall(text.get(a, "")))
                if hits:
                    issues.append(f"'{term}' appears {hits}x in {a}'s text — "
                                  "not a clean refusal case")

        if issues:
            problems += 1
            print(f"✗ row {rid}: {q}")
            for i in issues:
                print(f"    - {i}")
        else:
            print(f"✓ row {rid}")

    print(f"\n{len(rows) - problems}/{len(rows)} rows verified against corpus.json.")
    if problems:
        print("Fix or remove the flagged rows: a wrong answer key makes the eval lie.")


if __name__ == "__main__":
    main()
