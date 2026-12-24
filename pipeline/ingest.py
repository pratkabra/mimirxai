"""
ingest.py — build the v1 corpus.

Runs on your own laptop. Costs nothing to run, burns no Lovable credits,
and you can re-run it as many times as you like while you tune chunking.

    pip install requests beautifulsoup4 trafilatura ftfy google-genai supabase python-dotenv

Create a .env file next to this script:

    GEMINI_API_KEY=...
    SUPABASE_URL=https://xxxx.supabase.co
    SUPABASE_SERVICE_KEY=...        # service_role key, NOT the anon key

Then:

    python ingest.py scrape     # stage 1: download to ./cache (do this once)
    python ingest.py chunk      # stage 2: preview chunks, no API calls, free
    python ingest.py embed      # stage 3: embed + push to Supabase

The stages are separate on purpose. Scraping is slow and polite; chunking
is where you'll iterate; embedding costs money. Keeping them apart means
you can fiddle with chunk size fifty times without re-downloading anything
or paying for anything.
"""

import hashlib
import json
import os
import re
import sys
import time
from pathlib import Path
from urllib.parse import urljoin

import ftfy
import requests
import trafilatura
from bs4 import BeautifulSoup
from dotenv import load_dotenv

load_dotenv()

CACHE = Path("cache")
CACHE.mkdir(exist_ok=True)

# Chunking knobs — this is what you'll tune in stage 2.
CHUNK_WORDS = 400
OVERLAP_WORDS = 60

EMBED_MODEL = "gemini-embedding-001"
EMBED_DIMS = 1536          # must match vector(1536) in schema.sql
EMBED_BATCH = 25          # small enough to stay under free-tier per-minute limits

USER_AGENT = (
    "Mozilla/5.0 (compatible; EssayResearchBot/0.1; "
    "+mailto:you@example.com)"      # <- put a real address here
)

# =====================================================================
# SOURCES
# Each source knows how to list its own essay URLs and how to name the
# author. Text extraction is shared (trafilatura handles it well).
# =====================================================================


def _get(url, retries=3):
    """Polite fetch with a cache, a real UA and a delay."""
    key = hashlib.sha256(url.encode()).hexdigest()[:20]
    path = CACHE / f"{key}.html"
    if path.exists():
        return path.read_text(encoding="utf-8", errors="ignore")

    for attempt in range(retries):
        try:
            r = requests.get(url, headers={"User-Agent": USER_AGENT}, timeout=30)
            r.raise_for_status()
            # Some sites (pmarchive) send no charset, so requests guesses
            # latin-1 and curly quotes turn into "â€™". Trust the content.
            if not r.encoding or r.encoding.lower() == "iso-8859-1":
                r.encoding = r.apparent_encoding or "utf-8"
            html = r.text
            path.write_text(html, encoding="utf-8")
            (CACHE / f"{key}.url").write_text(url)
            time.sleep(1.5)          # be a good citizen
            return html
        except Exception as e:
            print(f"  retry {attempt + 1} for {url}: {e}")
            time.sleep(3 * (attempt + 1))
    print(f"  GAVE UP on {url}")
    return None


def list_paul_graham():
    html = _get("https://paulgraham.com/articles.html")
    if not html:
        return []
    soup = BeautifulSoup(html, "html.parser")
    out = []
    for a in soup.find_all("a", href=True):
        href = a["href"]
        if href.endswith(".html") and not href.startswith("http"):
            title = a.get_text(strip=True)
            if title and len(title) > 2:
                out.append((urljoin("https://paulgraham.com/", href), title))
    # de-dupe, keep order
    seen, uniq = set(), []
    for url, title in out:
        if url not in seen:
            seen.add(url)
            uniq.append((url, title))
    return uniq


def list_sam_altman():
    """
    The /archive page doesn't expose post links to a plain fetch, so walk
    the paginated home page (?page=1, 2, ...) and collect post links until
    a page adds nothing new.
    """
    base = "https://blog.samaltman.com"
    post_re = re.compile(r"^https://blog\.samaltman\.com/[a-z0-9][a-z0-9-]*$")
    not_posts = {"archive", "posts", "tags", "login", "subscribe", "rss", "feed"}
    out, seen = [], set()
    for page in range(1, 60):
        html = _get(f"{base}/?page={page}")
        if not html:
            break
        soup = BeautifulSoup(html, "html.parser")
        added = 0
        for a in soup.find_all("a", href=True):
            href = urljoin(base + "/", a["href"]).split("#")[0].split("?")[0]
            title = a.get_text(" ", strip=True)
            slug = href.rsplit("/", 1)[-1]
            if not post_re.match(href) or slug in not_posts:
                continue
            if not title or len(title) < 4 or title.lower() in ("new post", "read more", "permalink"):
                continue
            if href not in seen:
                seen.add(href)
                out.append((href, title))
                added += 1
        if added == 0:
            break
    return out


def list_buffett():
    """1977-1997 are plain HTML. 1998+ are PDFs — deliberately excluded from v1."""
    out = []
    for year in range(1977, 1998):
        out.append((
            f"https://www.berkshirehathaway.com/letters/{year}.html",
            f"Berkshire Hathaway Shareholder Letter {year}",
        ))
    return out


def list_pmarca():
    html = _get("https://pmarchive.com/")
    if not html:
        return []
    soup = BeautifulSoup(html, "html.parser")
    out = []
    for a in soup.find_all("a", href=True):
        href = a["href"]
        if href.endswith(".html"):
            out.append((urljoin("https://pmarchive.com/", href),
                        a.get_text(strip=True) or href))
    return list(dict.fromkeys(out))


# Naval's archive mixes in things that aren't his own writing:
#  - compilation pages that repeat sections already scraped one by one
#  - category index pages
#  - long podcast conversations where a guest does much of the talking,
#    which would get cited as Naval's view. Excluded until speaker-level
#    attribution exists.
NAVAL_SKIP_TITLES = {
    "subscribe", "cancel", "how to get rich", "happiness",
    "american culture", "bubble", "classifieds", "crypto", "interviews",
    "jobs", "podcast", "politics", "quotes", "science", "search",
    "startups", "stories", "sundry", "technology", "uncategorized",
    "venture capital", "wealth",
}
NAVAL_SKIP_PREFIXES = (
    "the deutsch files", "david deutsch:", "vitalik:", "matt ridley:",
    "kapil gupta:", "the beginning of infinity",
)


def list_naval():
    html = _get("https://nav.al/archive")
    if not html:
        return []
    soup = BeautifulSoup(html, "html.parser")
    out = []
    for a in soup.find_all("a", href=True):
        href = urljoin("https://nav.al/", a["href"])
        title = a.get_text(strip=True)
        low = title.lower()
        if not (href.startswith("https://nav.al/") and title and len(title) > 3):
            continue
        if any(x in href for x in ("/archive", "/about", "#", "/feed",
                                   "/category/", "/tag/", "/page/")):
            continue
        if low in NAVAL_SKIP_TITLES or low.startswith(NAVAL_SKIP_PREFIXES):
            continue
        out.append((href, title))
    return list(dict.fromkeys(out))


def clean_title(title):
    """'Part 1Why not to do a startup' -> 'Part 1: Why not to do a startup'."""
    title = ftfy.fix_text(title).strip()
    return re.sub(r"^(Part \d+)(?=[A-Z])", r"\1: ", title)


SOURCES = [
    ("Paul Graham",     list_paul_graham),
    ("Sam Altman",      list_sam_altman),
    ("Warren Buffett",  list_buffett),
    ("Marc Andreessen", list_pmarca),
    ("Naval Ravikant",  list_naval),
]


# =====================================================================
# STAGE 1 — scrape
# =====================================================================

def stage_scrape():
    manifest = []
    seen_text = set()   # catches the same page reached through two URLs
    for author, lister in SOURCES:
        print(f"\n=== {author} ===")
        try:
            items = lister()
        except Exception as e:
            print(f"  could not list: {e}")
            continue
        print(f"  found {len(items)} candidate URLs")
        for url, title in items:
            html = _get(url)
            if not html:
                continue
            text = trafilatura.extract(
                html, include_comments=False, include_tables=False
            ) or ""
            # ftfy repairs mojibake ("â€™" -> "’") even in pages that
            # were cached before the encoding fix, so no re-download needed.
            text = ftfy.fix_text(text)
            text = re.sub(r"\n{3,}", "\n\n", text).strip()
            title = clean_title(title)
            words = len(text.split())
            # PG posts a few essays as images; those extract to ~nothing.
            if words < 200:
                print(f"  skip (too short, {words}w): {title}")
                continue
            fingerprint = hashlib.sha256(text.encode()).hexdigest()
            if fingerprint in seen_text:
                print(f"  skip (duplicate): {title}")
                continue
            seen_text.add(fingerprint)
            manifest.append({
                "author": author,
                "work_title": title,
                "source_url": url,
                "raw_text": text,
                "word_count": words,
            })
            print(f"  ok  {words:>6}w  {title[:60]}")

    Path("corpus.json").write_text(json.dumps(manifest, indent=1))
    total = sum(d["word_count"] for d in manifest)
    print("\n--- per author ---")
    by_author = {}
    for d in manifest:
        n, w = by_author.get(d["author"], (0, 0))
        by_author[d["author"]] = (n + 1, w + d["word_count"])
    for a, (n, w) in by_author.items():
        print(f"  {a:<16} {n:>4} docs  {w:>9,} words")
    print(f"\n{len(manifest)} documents, {total:,} words → corpus.json")


# =====================================================================
# STAGE 2 — chunk (free, run this as often as you like)
# =====================================================================

SENTENCE_END = re.compile(r"""[.!?:;"”')\]]$""")
SENTENCE_SPLIT = re.compile(r"(?<=[.!?])\s+(?=[\"“'A-Z0-9(\[])")


def _units(text):
    """
    Break a document into sentence-sized units.

    Scraped pages arrive with single line breaks, often hard-wrapped in the
    middle of a sentence ("Space travel is utter\\nbilge."). So: rejoin
    lines that don't end a sentence, treat what's left as paragraphs, then
    split each paragraph into sentences.
    """
    lines = [l.strip() for l in text.replace("\r", "").split("\n")]
    paras, buf = [], []
    for line in lines:
        if not line:                      # blank line = paragraph break
            if buf:
                paras.append(" ".join(buf))
                buf = []
            continue
        buf.append(line)
        if SENTENCE_END.search(line):     # line ends a sentence: close para
            paras.append(" ".join(buf))
            buf = []
    if buf:
        paras.append(" ".join(buf))

    units = []
    for p in paras:
        units.extend(s.strip() for s in SENTENCE_SPLIT.split(p) if s.strip())
    return units


def chunk_text(text, size=CHUNK_WORDS, overlap=OVERLAP_WORDS):
    """
    Pack whole sentences into chunks of ~`size` words, so a chunk never
    starts or ends mid-sentence. The last ~`overlap` words of each chunk
    (whole sentences) are repeated at the start of the next, so an idea
    that straddles a boundary is still findable from either side.
    """
    chunks, current, count = [], [], 0
    hard_cap = int(size * 1.5)

    for unit in _units(text):
        n = len(unit.split())
        # A single absurdly long "sentence" (lists, tables): split by words.
        if n > hard_cap:
            words = unit.split()
            pieces = [" ".join(words[i:i + size]) for i in range(0, n, size)]
        else:
            pieces = [unit]
        for piece in pieces:
            pn = len(piece.split())
            if count + pn > size and current:
                chunks.append(" ".join(current))
                tail, tail_n = [], 0
                for s in reversed(current):
                    sn = len(s.split())
                    if tail_n + sn > overlap:
                        break
                    tail.insert(0, s)
                    tail_n += sn
                current, count = tail, tail_n
            current.append(piece)
            count += pn

    if current:
        chunks.append(" ".join(current))
    return [c for c in chunks if len(c.split()) > 50]


def stage_chunk(preview=True):
    docs = json.loads(Path("corpus.json").read_text())
    all_chunks = []
    for d in docs:
        for i, c in enumerate(chunk_text(d["raw_text"])):
            all_chunks.append({
                "author": d["author"],
                "work_title": d["work_title"],
                "source_url": d["source_url"],
                "chunk_index": i,
                "chunk_text": c,
            })

    Path("chunks.json").write_text(json.dumps(all_chunks, indent=1))
    print(f"{len(all_chunks)} chunks → chunks.json")

    by_author = {}
    for c in all_chunks:
        by_author[c["author"]] = by_author.get(c["author"], 0) + 1
    for a, n in sorted(by_author.items(), key=lambda x: -x[1]):
        print(f"  {n:>5}  {a}")

    sizes = sorted(len(c["chunk_text"].split()) for c in all_chunks)
    if sizes:
        print(f"\nchunk size: min {sizes[0]}, median {sizes[len(sizes)//2]}, "
              f"max {sizes[-1]} words")
        if sizes[-1] > CHUNK_WORDS * 2:
            print("  WARNING: some chunks are far too long — embeddings would "
                  "ignore most of their text. Don't run embed until this is fixed.")

    if preview:
        import random
        random.seed(7)
        for c in random.sample(all_chunks, min(3, len(all_chunks))):
            print(f"\n--- sample: {c['author']} — {c['work_title'][:50]} ---")
            print(c["chunk_text"][:500] + " …")
        print("\n---\nEach sample should start and end on a full sentence.")

    est_tokens = sum(len(c["chunk_text"].split()) for c in all_chunks) * 1.35
    print(f"\nEstimated embedding cost: ${est_tokens / 1_000_000 * 0.20:.2f}")
    return all_chunks


# =====================================================================
# STAGE 3 — embed + upload
# =====================================================================

def _with_retry(fn, what, attempts=8):
    """Retry with backoff. Rate limits are expected on the free tier."""
    for attempt in range(attempts):
        try:
            return fn()
        except Exception as e:
            wait = min(10 * 2 ** attempt, 90)
            msg = str(e).splitlines()[0][:160]
            print(f"    {what} failed ({msg}) — waiting {wait}s, attempt {attempt + 1}/{attempts}")
            time.sleep(wait)
    raise SystemExit(
        f"\nStopped: {what} kept failing. Nothing is lost — run "
        "`python3 ingest.py embed` again and it picks up where it left off."
    )


def _embed_input(c):
    """
    What gets embedded is the chunk plus a one-line header naming the author
    and work. A bare paragraph ("the tapeworm consumes its diet…") means
    little on its own; with the header, the vector knows what it's about.
    The stored chunk_text stays clean — the header is only for search.
    """
    return f"{c['author']} — {c['work_title']}\n\n{c['chunk_text']}"


def stage_embed():
    from google import genai
    from supabase import create_client

    client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
    sb = create_client(os.environ["SUPABASE_URL"],
                       os.environ["SUPABASE_SERVICE_KEY"])

    chunks = json.loads(Path("chunks.json").read_text())
    docs = json.loads(Path("corpus.json").read_text())

    # 1. Parent documents, in batches. Safe to repeat (upsert on URL).
    print(f"uploading {len(docs)} documents...")
    for i in range(0, len(docs), 25):
        rows = [{
            "author": d["author"], "work_title": d["work_title"],
            "source_url": d["source_url"], "raw_text": d["raw_text"],
            "word_count": d["word_count"],
        } for d in docs[i:i + 25]]
        _with_retry(lambda: sb.table("documents")
                    .upsert(rows, on_conflict="source_url").execute(),
                    "document upload")

    # Map each URL to its document id, so chunks link to their parent.
    doc_ids, start = {}, 0
    while True:
        page = _with_retry(lambda: sb.table("documents").select("id,source_url")
                           .range(start, start + 999).execute(), "document lookup").data
        doc_ids.update({r["source_url"]: r["id"] for r in page})
        if len(page) < 1000:
            break
        start += 1000

    # 2. Skip chunks already uploaded, so a re-run resumes instead of duplicating.
    done, start = set(), 0
    while True:
        page = _with_retry(lambda: sb.table("chunks").select("source_url,chunk_index")
                           .range(start, start + 999).execute(), "progress check").data
        done.update((r["source_url"], r["chunk_index"]) for r in page)
        if len(page) < 1000:
            break
        start += 1000

    todo = [c for c in chunks if (c["source_url"], c["chunk_index"]) not in done]
    if done:
        print(f"{len(done)} chunks already in Supabase — resuming with {len(todo)} left.")
    if not todo:
        print("Nothing to do: every chunk is already embedded.")
    else:
        print(f"embedding {len(todo)} chunks in batches of {EMBED_BATCH}. "
              "Free-tier rate limits may add pauses — that's normal.")

    for i in range(0, len(todo), EMBED_BATCH):
        batch = todo[i:i + EMBED_BATCH]
        resp = _with_retry(lambda: client.models.embed_content(
            model=EMBED_MODEL,
            contents=[_embed_input(c) for c in batch],
            config={"task_type": "RETRIEVAL_DOCUMENT",
                    "output_dimensionality": EMBED_DIMS},
        ), "embedding")
        if len(resp.embeddings) != len(batch):
            raise SystemExit(f"Gemini returned {len(resp.embeddings)} vectors "
                             f"for {len(batch)} chunks — stopping to be safe.")
        rows = [{**c, "document_id": doc_ids.get(c["source_url"]),
                 "embedding": e.values} for c, e in zip(batch, resp.embeddings)]
        _with_retry(lambda: sb.table("chunks").insert(rows).execute(), "chunk upload")
        print(f"  {min(i + EMBED_BATCH, len(todo))}/{len(todo)}")

    # 3. Verify against what was expected.
    print("\nverifying...")
    expected = {}
    for c in chunks:
        expected[c["author"]] = expected.get(c["author"], 0) + 1
    all_ok = True
    for author, n in sorted(expected.items()):
        got = _with_retry(lambda: sb.table("chunks").select("id", count="exact")
                          .eq("author", author).limit(1).execute(), "count").count
        mark = "ok" if got == n else "MISMATCH"
        all_ok &= got == n
        print(f"  {author:<16} {got:>5} / {n:<5} {mark}")
    print("\nAll chunks embedded." if all_ok else
          "\nSome counts don't match — run embed again to fill gaps.")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "help"
    if cmd == "scrape":
        stage_scrape()
    elif cmd == "chunk":
        stage_chunk()
    elif cmd == "embed":
        stage_embed()
    else:
        print(__doc__)
