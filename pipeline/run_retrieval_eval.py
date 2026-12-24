"""
run_retrieval_eval.py — Gate 1: does search return the right passages?

Asks every question in mimir_eval.csv against your Supabase database using
hybrid search, the same way the app will, and scores each one. No AI writes
any answers here: this measures retrieval only, because if the right
passages don't come back, no prompt or model can fix it.

Run from the mimir folder AFTER `python3 ingest.py embed` has finished:

    python3 run_retrieval_eval.py

Writes retrieval_results.csv with the top results for every question.
"""

import csv
import os
import sys

from dotenv import load_dotenv

load_dotenv()

EMBED_MODEL = "gemini-embedding-001"
EMBED_DIMS = 1536
PER_AUTHOR = 3          # comparative / all-author questions: best 3 from each
SINGLE_AUTHOR_K = 8     # one author selected: best 8 from that author

ALL_AUTHORS = ["Warren Buffett", "Paul Graham", "Sam Altman",
               "Marc Andreessen", "Naval Ravikant"]


def norm(s):
    import re
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def main():
    from google import genai
    from supabase import create_client

    gem = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
    sb = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_KEY"])

    rows = list(csv.DictReader(open("mimir_eval.csv", newline="", encoding="utf-8")))
    scored = [r for r in rows if r["should_refuse"] != "true" or r["expected_works"]]

    # One embedding request for every question: stays clear of rate limits.
    resp = gem.models.embed_content(
        model=EMBED_MODEL,
        contents=[r["question"] for r in scored],
        config={"task_type": "RETRIEVAL_QUERY", "output_dimensionality": EMBED_DIMS},
    )
    vectors = [e.values for e in resp.embeddings]

    out, hits, total = [], 0, 0
    by_type = {}
    for r, vec in zip(scored, vectors):
        selected = ALL_AUTHORS if r["selected_authors"] == "ALL" \
            else r["selected_authors"].split("|")

        # Same strategy the app will use: one author -> top 8 from them;
        # several -> top 3 from EACH, so no author drowns out the others.
        results = []
        k = SINGLE_AUTHOR_K if len(selected) == 1 else PER_AUTHOR
        for author in selected:
            res = sb.rpc("hybrid_search", {
                "query_text": r["question"],
                "query_embedding": vec,
                "match_count": k,
                "filter_authors": [author],
            }).execute()
            results.extend(res.data or [])
        results.sort(key=lambda x: -x["score"])

        got_authors = {x["author"] for x in results}
        got_titles = [norm(x["work_title"]) for x in results]
        exp_authors = [a for a in r["expected_authors"].split("|") if a]
        exp_works = [norm(w) for w in r["expected_works"].split("|") if w]

        authors_ok = all(a in got_authors for a in exp_authors)
        work_ok = any(w in t for w in exp_works for t in got_titles) if exp_works else True
        hit = authors_ok and work_ok

        total += 1
        hits += hit
        t = r["type"]
        h, n = by_type.get(t, (0, 0))
        by_type[t] = (h + hit, n + 1)

        first_good = next((i + 1 for i, t2 in enumerate(got_titles)
                           if any(w in t2 for w in exp_works)), None)
        mark = "✓" if hit else "✗"
        print(f"{mark} {r['id']:>2} [{t:<11}] {r['question'][:58]}")
        if not hit:
            why = []
            if not authors_ok:
                why.append("missing author(s): " +
                           ", ".join(a for a in exp_authors if a not in got_authors))
            if not work_ok:
                why.append("expected work not in results")
            print(f"        {'; '.join(why)}")
            for x in results[:3]:
                print(f"        got: {x['author']} — {x['work_title'][:60]}")

        out.append({
            "id": r["id"], "type": t, "question": r["question"], "hit": hit,
            "rank_of_first_expected": first_good or "",
            "top_results": " || ".join(f"{x['author']}: {x['work_title']}"
                                       for x in results[:5]),
        })

    with open("retrieval_results.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0]))
        w.writeheader()
        w.writerows(out)

    print("\n--- by question type ---")
    for t, (h, n) in sorted(by_type.items()):
        print(f"  {t:<12} {h}/{n}")
    print(f"\nRetrieval hit rate: {hits}/{total}  ({100 * hits / total:.0f}%)")
    print("Target from the PRD: 80%+. Refusal rows are scored later, at the answer stage.")
    print("Full results → retrieval_results.csv")


if __name__ == "__main__":
    for key in ("GEMINI_API_KEY", "SUPABASE_URL", "SUPABASE_SERVICE_KEY"):
        if not os.environ.get(key):
            sys.exit(f"{key} missing from .env")
    main()
