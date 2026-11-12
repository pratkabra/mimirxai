// Server-only logic for the "ask" and "waitlist" endpoints.
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const MODEL = "gemini-3.8-flash";
export const AUTHORS = ["Warren Buffett", "Paul Graham", "Sam Altman", "Marc Andreessen", "Naval Ravikant"];
const SIGNED_IN_LIMIT = 5;
const ANON_LIMIT = 1;
const GLOBAL_DAILY_CAP = 3000;
const IP_SALT = "mimir-anon-v1";

const ANSWER_PROMPT = `You answer questions using ONLY the numbered excerpts provided. Return JSON only.
Rules:
1. Use only what the excerpts say. Never fill gaps from general knowledge.
2. Write about authors in the third person ("Buffett argues…"). Never write as the author in the first person. Never say what an author "would" think about something they did not write about.
3. Every paragraph cites at least one excerpt.
4. Quotes: at most one short quote per excerpt, under 15 words, copied character for character from the excerpt. Everything else is paraphrase.
5. Decide how the excerpts relate to the question:
   - "direct": the excerpts address the question's subject.
   - "inferred": the question uses different words or a newer framing, but the excerpts discuss the same underlying concept or mechanism (e.g. a question about the Fed raising rates, when the excerpts discuss how interest rates affect business and investment values). Answer from what the author wrote about that concept. Every sentence must be grounded in a cited excerpt; where you draw a conclusion the author did not state outright, say so plainly ("By his reasoning…", "This implies…") and cite the passage it follows from. Set "topic" to a short phrase naming the concept the author wrote about (e.g. "interest rates and business values").
   If the question names a specific product, company, person, event or technology the author never discussed BUT the excerpts cover its underlying concept, return status "answered", framing "inferred", and "unaddressed": a short name of that thing (e.g. "Bitcoin"). The first paragraph must start by saying plainly that the author never wrote about that thing, then explain what the author did write about the underlying concept. Every sentence is grounded in a cited excerpt; mark conclusions "By his reasoning…". Never state what the author thinks or would think about the named thing itself. For multiple authors, distinguish whose indexed writing did not address it.
   - "not_addressed": ONLY when the excerpts are genuinely unrelated to the question's underlying concept.
   Prefer "inferred" over "not_addressed" whenever the underlying concept is covered.
   When status is "not_addressed": say plainly which author did not write about it, and in "closest" give one sentence on the nearest thing they did write about, with a citation, or null if nothing is genuinely related.
6. If more than one author is in the excerpts and the question is answered, fill "agree" and "diverge" (one entry per author). Be specific about real differences; if they genuinely agree, say so rather than inventing a disagreement.
7. Under 350 words. No preamble.
JSON shape:
{"status":"answered"|"not_addressed",
 "framing":"direct"|"inferred" (only when status is "answered"),
 "topic":string or null,
 "unaddressed":string or null,
 "paragraphs":[[fragment,...],...],
 "agree":[fragment,...] or null,
 "diverge":[{"author":string,"stance":string,"body":[fragment,...]}] or null,
 "closest":[fragment,...] or null}
where a fragment is {"kind":"text","text":...} or {"kind":"quote","text":...} or {"kind":"cite","n":number}.`;

const LENS_PROMPT = `The author never wrote about the user's question. Using ONLY the numbered excerpts, return JSON:
{"wrote":[[fragment,...],...], "application":[{"principle":string,"text":string}], "tension":string or null}
"wrote": 2 to 4 principles the author actually published, third person, each cited, at most one short exact quote per excerpt.
"application": for each principle, apply it to the user's situation as Mímir's own analysis. Start by naming the principle. Never write "he would", "she would" or claim what the author thinks. No quotation marks.
"tension": one sentence on where the principles pull in different directions, or null.`;

type Frag = { kind: "text" | "quote"; text: string } | { kind: "cite"; n: number };
type Excerpt = { n: number; author: string; title: string; year: number | null; url: string; text: string };

const db = () => supabaseAdmin as any;
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

function isUnlimitedEmail(email: string | undefined, configured: string | undefined): boolean {
  const normalized = email?.trim().toLowerCase();
  return !!normalized && (configured ?? "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean).includes(normalized);
}

export async function handleMe(request: Request): Promise<Response> {
  const configured = process.env["UNLIMITED_EMAILS"];
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return json(401, { unlimited: false });
  try {
    const { data, error } = await db().auth.getUser(token);
    if (error || !data?.user) return json(401, { unlimited: false });
    return json(200, { unlimited: isUnlimitedEmail(data.user.email, configured) });
  } catch {
    return json(500, { unlimited: false });
  }
}

async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function matchesDemoCode(code: string | null, secret: string | undefined): Promise<boolean> {
  if (!secret || !code) return false;
  const encode = new TextEncoder();
  const [actual, expected] = await Promise.all([
    crypto.subtle.digest("SHA-256", encode.encode(code)),
    crypto.subtle.digest("SHA-256", encode.encode(secret)),
  ]);
  const a = new Uint8Array(actual);
  const b = new Uint8Array(expected);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

export async function handleDemo(request: Request): Promise<Response> {
  const secret = process.env["DEMO_ACCESS_CODE"];
  if (!secret) return json(200, { ok: false });
  try {
    const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const { data: allowed, error } = await db().rpc("consume_anon_credit", {
      p_ip_hash: await sha256("demo-login|" + ip), p_limit: 10,
    });
    if (error || !allowed) return json(200, { ok: false });
    const body = await request.json();
    const code = typeof body?.code === "string" && body.code.length <= 1024 ? body.code : null;
    return json(200, { ok: await matchesDemoCode(code, secret) });
  } catch {
    console.error("demo login failed");
    return json(200, { ok: false });
  }
}

export const norm = (s: string) =>
  s.toLowerCase()
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^["'\s]+|["'\s]+$/g, "");

const stripQuotes = (s: string) => s.replace(/["\u201C\u201D\u201E\u201F\u2018\u2019]/g, (m, i, str) => {
  // keep apostrophes inside words (don't, Buffett's)
  if ((m === "\u2019" || m === "\u2018") && /\w/.test(str[i - 1] ?? "") && /\w/.test(str[i + 1] ?? "")) return m;
  return "";
});

export function yearOf(published_on: string | null, title: string): number | null {
  if (published_on) return Number(published_on.slice(0, 4));
  const m = title.match(/(\d{4})\s*$/);
  return m ? Number(m[1]) : null;
}

const MARKER = /\[(\d+(?:\s*,\s*\d+)*)\]/g;

function splitMarkers(text: string): any[] {
  const out: any[] = [];
  let last = 0;
  for (const m of text.matchAll(MARKER)) {
    if (m.index > last) out.push({ kind: "text", text: text.slice(last, m.index) });
    for (const n of (m[1] ?? "").split(",")) out.push({ kind: "cite", n: Number(n.trim()) });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ kind: "text", text: text.slice(last) });
  return out;
}

/** Coerce loosely-shaped model output into {kind,text}|{kind:"cite",n} fragments. */
export function coerceFrags(frags: unknown): any[] {
  const list = Array.isArray(frags) ? frags : typeof frags === "string" ? [frags] : frags && typeof frags === "object" ? [frags] : [];
  const out: any[] = [];
  for (const f of list) {
    if (typeof f === "string") { out.push(...splitMarkers(f)); continue; }
    if (typeof f === "number") { out.push({ kind: "cite", n: f }); continue; }
    if (!f || typeof f !== "object") continue;
    const kind = String((f as any).kind ?? (f as any).type ?? "").toLowerCase();
    const rawN = (f as any).n ?? (f as any).number ?? (f as any).source;
    const text = (f as any).text ?? (f as any).content;
    if (kind === "cite" || kind === "citation" || (!kind && rawN != null && text == null)) {
      const n = Number(rawN);
      if (Number.isFinite(n)) out.push({ kind: "cite", n });
    } else if (kind === "quote" && typeof text === "string") out.push({ kind: "quote", text });
    else if (typeof text === "string") out.push(...splitMarkers(text));
  }
  return out;
}

export function verifyFrags(frags: unknown, valid: Set<number>, normTexts: Map<number, string>) {
  let converted = 0;
  const out: Frag[] = [];
  const items = coerceFrags(frags);
  const cited = items.filter((f) => f.kind === "cite" && valid.has(f.n)).map((f) => f.n as number);
  for (const f of items) {
    if (f.kind === "cite") {
      if (valid.has(f.n)) out.push({ kind: "cite", n: f.n });
    } else if (f.kind === "quote") {
      const q = norm(f.text);
      const found = !!q && (cited.some((n) => (normTexts.get(n)?.includes(q) ?? false)) || [...normTexts.values()].some((t) => t.includes(q)));
      if (found) out.push({ kind: "quote", text: f.text.trim().replace(/^["'\u201C\u201D\u2018\u2019]+|["'\u201C\u201D\u2018\u2019]+$/g, "") });
      else {
        converted++;
        out.push({ kind: "text", text: stripQuotes(f.text) });
      }
    } else if (f.text) {
      // Split quoted spans inside text: verified → quote fragment, otherwise drop the marks.
      const re = /"([^"]+)"|\u201C([^\u201D]+)\u201D/g;
      let last = 0;
      for (const m of (f.text as string).matchAll(re)) {
        const span = (m[1] ?? m[2] ?? "").trim();
        if (m.index > last) out.push({ kind: "text", text: f.text.slice(last, m.index) });
        const q = norm(span);
        if (q && [...normTexts.values()].some((t) => t.includes(q))) out.push({ kind: "quote", text: span });
        else {
          converted++;
          out.push({ kind: "text", text: span });
        }
        last = m.index + m[0].length;
      }
      if (last < f.text.length) out.push({ kind: "text", text: f.text.slice(last) });
    }
  }
  return { out, converted };
}

const hasText = (frags: Frag[] | null | undefined) => !!frags?.some((f) => f.kind !== "cite" && f.text.trim().length > 0);

// ---- Verbatim-copy detection (runs of >= 12 consecutive words from an excerpt) ----
export const VERBATIM_RUN = 12;
const words = (s: string) => norm(s).replace(/[^a-z0-9'\s]/g, " ").split(/\s+/).filter(Boolean);
export function buildGrams(texts: string[]) {
  const grams = new Set<string>();
  for (const t of texts) {
    const w = words(t);
    for (let i = 0; i + VERBATIM_RUN <= w.length; i++) grams.add(w.slice(i, i + VERBATIM_RUN).join(" "));
  }
  return grams;
}
export function hasVerbatim(text: string, grams: Set<string>) {
  const w = words(text);
  for (let i = 0; i + VERBATIM_RUN <= w.length; i++) if (grams.has(w.slice(i, i + VERBATIM_RUN).join(" "))) return true;
  return false;
}
/** Remove sentences that contain a verbatim run. */
export function stripVerbatim(text: string, grams: Set<string>) {
  const sentences = text.match(/[^.!?]+[.!?]*\s*/g) ?? [text];
  return sentences.filter((s) => !hasVerbatim(s, grams)).join("");
}

/** Apply fn to every text-bearing fragment list in a response. */
function eachFrags(response: any, fn: (frags: Frag[]) => Frag[]) {
  const m = (x: any) => (Array.isArray(x) ? fn(x) : x);
  if (Array.isArray(response.paragraphs)) response.paragraphs = response.paragraphs.map(m);
  if (response.agree) response.agree = m(response.agree);
  if (Array.isArray(response.diverge)) response.diverge = response.diverge.map((d: any) => ({ ...d, body: m(d.body) }));
  if (response.closest) response.closest = m(response.closest);
  if (Array.isArray(response.wrote)) response.wrote = response.wrote.map(m);
}
function responseHasVerbatim(response: any, grams: Set<string>) {
  let hit = false;
  eachFrags(response, (fr) => {
    if (fr.some((f) => f.kind === "text" && hasVerbatim(f.text, grams))) hit = true;
    return fr;
  });
  if (Array.isArray(response.application) && response.application.some((a: any) => hasVerbatim(a.text, grams))) hit = true;
  if (Array.isArray(response.diverge) && response.diverge.some((d: any) => hasVerbatim(d.stance ?? "", grams))) hit = true;
  return hit;
}
function scrubVerbatim(response: any, grams: Set<string>) {
  if (Array.isArray(response.diverge)) response.diverge = response.diverge.map((d: any) => ({ ...d, stance: stripVerbatim(d.stance ?? "", grams) }));
  eachFrags(response, (fr) => fr.map((f) => (f.kind === "text" ? { ...f, text: stripVerbatim(f.text, grams) } : f)));
  if (Array.isArray(response.application))
    response.application = response.application.map((a: any) => ({ ...a, text: stripVerbatim(a.text, grams) })).filter((a: any) => a.text.trim());
}

export function notAddressedLine(authors: string[]) {
  const names = authors.length <= 1 ? authors[0] ?? "" : `${authors.slice(0, -1).join(", ")} and ${authors[authors.length - 1]}`;
  const kinds = [...new Set(authors.map((a) => (a === "Warren Buffett" ? "shareholder letters" : "essays")))];
  return `${names} didn't write about this in any of the indexed ${kinds.join(" or ")}.`;
}

const RETRY_NOTE = "\n\nYour previous reply copied source text word for word without quotation marks. Paraphrase in your own words; only quote short phrases in quotation marks.";

const SECOND_CHECK = '\n\nLook again: the excerpts may discuss the underlying concept in different words. If they do, answer with framing "inferred" from what the author wrote about that concept. If the question names something the author never discussed, set "unaddressed" to its short name and start the first paragraph by plainly saying the author never wrote about it, then explain only the cited underlying principles; mark conclusions "By his reasoning…". Never state the author’s view or hypothetical view on that named thing. Return not_addressed ONLY if the excerpts are genuinely unrelated to the underlying concept.';

export const retrievalPerAuthor = (count: number) => count === 1 ? 10 : 3;
export const cacheKeyInput = (mode: string, question: string, authors: string[]) =>
  `v2|${mode}|${question.toLowerCase()}|${[...authors].sort().join(",")}`;

type SearchRow = { source_url: string; chunk_text: string; score: number; author: string; work_title: string; published_on: string | null };
export function mergeSearchRows(groups: SearchRow[][], per: number): SearchRow[] {
  const unique = new Map<string, SearchRow>();
  for (const row of groups.flat()) {
    const key = JSON.stringify([row.source_url, row.chunk_text]);
    const previous = unique.get(key);
    if (!previous || row.score > previous.score) unique.set(key, row);
  }
  return [...unique.values()].sort((a, b) => b.score - a.score).slice(0, per);
}

export function suggestedAuthors(selected: string[], bestScore: number, rows: SearchRow[]): string[] {
  return [...new Set(rows.filter((row) => !selected.includes(row.author) && row.score > bestScore)
    .sort((a, b) => b.score - a.score).map((row) => row.author))].slice(0, 2);
}

export async function expandQuery(question: string, authors: string[], key: string): Promise<string> {
  try {
    const result = await generate(
      'Rewrite this question as the underlying ideas an essayist or investor from these authors would have written about. Name concepts in their vocabulary, not products, companies or dates. Example: "Should I buy Nvidia?" -> "valuing a business with an uncertain future; price versus value; circle of competence; speculation". Return {"query": string}, at most 25 words.',
      `Question: ${question}\nAuthors: ${authors.join(", ")}`, key, { temperature: 0, maxOutputTokens: 256, attempts: 1 },
    );
    if (typeof result?.query === "string" && result.query.trim()) return result.query.trim().split(/\s+/).slice(0, 25).join(" ");
  } catch {
    // Expansion is optional: retrieval must still work with the original question.
  }
  return question;
}

async function embed(question: string, key: string): Promise<number[]> {
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ content: { parts: [{ text: question }] }, taskType: "RETRIEVAL_QUERY", outputDimensionality: 1536 }),
  });
  if (!r.ok) throw new Error(`embed ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return (await r.json()).embedding.values;
}

async function generate(system: string, user: string, key: string, options: { temperature?: number; maxOutputTokens?: number; attempts?: number } = {}): Promise<any | null> {
  for (let attempt = 0; attempt < (options.attempts ?? 2); attempt++) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: {
          temperature: options.temperature ?? 0.2,
          maxOutputTokens: options.maxOutputTokens ?? 4000,
          responseMimeType: "application/json",
          thinkingConfig: { thinkingLevel: "low" },
        },
      }),
    });
    if (!r.ok) {
      console.error("gemini error", r.status, (await r.text()).slice(0, 300));
      continue;
    }
    const parts: any[] = (await r.json()).candidates?.[0]?.content?.parts ?? [];
    const content = parts.filter((p) => !p.thought && typeof p.text === "string").map((p) => p.text).join("").trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
    console.log("model raw reply:", content.slice(0, 2000));
    try {
      const parsed = JSON.parse(content);
      if (parsed && typeof parsed === "object") return parsed;
    } catch {
      console.error("invalid JSON from model, attempt", attempt + 1);
    }
  }
  return null;
}


/** Both automatic and manual lenses use the same generation, quote and copy checks. */
async function generateVerified(mode: string, authors: string[], excerpts: Excerpt[], valid: Set<number>, normTexts: Map<number, string>, userMsg: string, GEMINI: string) {
      let empty = true;
      let verbatimRetry = false;
      const grams = buildGrams(excerpts.map((e) => e.text));
      let kind = "answer", response: any, converted = 0;
      for (let attempt = 0; attempt < 2 && empty; attempt++) {
        converted = 0;
        const msg = verbatimRetry && attempt === 1 ? userMsg + RETRY_NOTE : userMsg;
        let raw = await generate(mode === "lens" ? LENS_PROMPT : ANSWER_PROMPT, msg, GEMINI);
        if (!raw) return null;
        // Second check: any not_addressed answer gets one more look for the underlying concept.
        if (mode === "answer" && raw.status === "not_addressed") {
          console.log("not_addressed, running second check");
          const second = await generate(ANSWER_PROMPT, msg + SECOND_CHECK, GEMINI);
          if (second) raw = second;
        }
        const v = (f: unknown) => {
          const r = verifyFrags(f, valid, normTexts);
          converted += r.converted;
          return r.out;
        };
        // A list of paragraphs. If the model sent one flat list of fragments,
        // regroup it: a new paragraph starts at each text after a citation.
        const list = (x: unknown): unknown[] => {
          if (typeof x === "string") return [x];
          if (!Array.isArray(x)) return [];
          if (x.some((p) => Array.isArray(p))) return x;
          const groups: unknown[][] = [];
          let cur: unknown[] = [], sawCite = false;
          for (const f of coerceFrags(x)) {
            if (f.kind !== "cite" && sawCite && cur.length) { groups.push(cur); cur = []; sawCite = false; }
            if (f.kind === "cite") sawCite = true;
            cur.push(f);
          }
          if (cur.length) groups.push(cur);
          return groups;
        };
        if (mode === "lens") {
          kind = "lens";
          response = {
            wrote: list(raw.wrote).map(v),
            application: Array.isArray(raw.application)
              ? raw.application.map((a: any) => ({ principle: stripQuotes(String(a?.principle ?? "")), text: stripQuotes(String(a?.text ?? "")) }))
              : [],
            tension: typeof raw.tension === "string" ? raw.tension : null,
          };
          empty = !response.wrote.some(hasText);
        } else {
          const status = raw.status === "not_addressed" ? "not_addressed" : "answered";
          response = {
            status,
            paragraphs: status === "not_addressed" ? [] : list(raw.paragraphs).map(v),
            agree: raw.agree != null ? v(raw.agree) : null,
            diverge: Array.isArray(raw.diverge)
              ? raw.diverge.map((d: any) => ({ author: String(d?.author ?? ""), stance: String(d?.stance ?? ""), body: v(d?.body) }))
              : null,
            closest: raw.closest != null ? v(raw.closest) : null,
          };
          if (status === "answered") {
            const framing = raw.framing === "inferred" ? "inferred" : "direct";
            const topic = typeof raw.topic === "string" && raw.topic.trim() ? raw.topic.trim() : null;
            response.framing = framing;
            response.topic = framing === "inferred" ? topic ?? "related writing" : null;
            response.unaddressed = framing === "inferred" && typeof raw.unaddressed === "string" && raw.unaddressed.trim() ? raw.unaddressed.trim() : null;
          }
          kind = status === "not_addressed" ? "not_addressed" : authors.length > 1 ? "compare" : "answer";
        }

        // Verbatim-copy check: retry once with a note, then strip offending sentences.
        if (responseHasVerbatim(response, grams)) {
          if (attempt === 0) {
            verbatimRetry = true;
            console.error("verbatim copy detected, retrying");
            continue;
          }
          scrubVerbatim(response, grams);
        }
        if (response.status === "not_addressed") {
          response.paragraphs = [[{ kind: "text", text: notAddressedLine(authors) }]];
          if (response.closest && !hasText(response.closest)) response.closest = null;
          empty = false;
        } else if (mode === "lens") {
          empty = !response.wrote.some(hasText);
        } else {
          empty = !response.paragraphs.some(hasText) && !hasText(response.agree) && !response.diverge?.some((d: any) => hasText(d.body));
        }
        if (empty) console.error("empty answer after verification, attempt", attempt + 1);
      }
      if (empty) return null;
      response.verification = { quotes_converted: converted, verbatim_retry: verbatimRetry };

      return { kind, response };
}

export async function handleAsk(request: Request): Promise<Response> {
  const GEMINI = process.env["GEMINI_API_KEY"];
  const demoSecret = process.env["DEMO_ACCESS_CODE"];
  const unlimitedEmails = process.env["UNLIMITED_EMAILS"];
  if (!GEMINI) return json(500, { error: "not_configured" });

  // 1. Validate
  let body: any;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "invalid_json" });
  }
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (question.length < 3 || question.length > 500) return json(400, { error: "invalid_question" });
  const authors: string[] = Array.isArray(body?.authors) ? [...new Set<string>(body.authors)] : [];
  if (!authors.length || !authors.every((a) => typeof a === "string" && AUTHORS.includes(a))) return json(400, { error: "invalid_authors" });
  const mode = body?.mode ?? "answer";
  if (mode !== "answer" && mode !== "lens") return json(400, { error: "invalid_mode" });
  if (mode === "lens" && authors.length !== 1) return json(400, { error: "lens_requires_one_author" });

  const admin = db();
  let stage = "auth";
  try {
    // 2a. Identify user
    let userId: string | null = null;
    let unlimited = false;
    const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (token) {
      const { data } = await admin.auth.getUser(token);
      userId = data?.user?.id ?? null;
      unlimited = !!userId && isUnlimitedEmail(data?.user?.email, unlimitedEmails);
    }
    const demo = !userId && await matchesDemoCode(request.headers.get("x-demo-code"), demoSecret);

    // 3. Kill switch (before spending a credit)
    stage = "kill_switch";
    const today = new Date().toISOString().slice(0, 10);
    const [{ count: qCount }, { data: anonRows }] = await Promise.all([
      admin.from("questions").select("id", { count: "exact", head: true }).gte("created_at", `${today}T00:00:00Z`),
      admin.from("anon_usage").select("count").eq("usage_date", today),
    ]);
    const anonTotal = (anonRows ?? []).reduce((s: number, r: any) => s + (r.count ?? 0), 0);
    if ((qCount ?? 0) + anonTotal > GLOBAL_DAILY_CAP) return json(503, { error: "busy" });

    // 2b. Consume credit
    stage = "credit";
    let remaining: number | null = null;
    if (demo) {
      const { data: ok, error } = await admin.rpc("consume_anon_credit", { p_ip_hash: "demo-mode", p_limit: 200 });
      if (error) throw new Error(error.message);
      if (!ok) return json(503, { error: "busy" });
    } else if (userId && !unlimited) {
      const { data: ok, error } = await admin.rpc("consume_query_credit", { p_user_id: userId, p_limit: SIGNED_IN_LIMIT });
      if (error) throw new Error(error.message);
      if (!ok) return json(429, { error: "daily_limit" });
      const { data: u } = await admin.from("query_usage").select("query_count").eq("user_id", userId).eq("usage_date", today).maybeSingle();
      remaining = Math.max(0, SIGNED_IN_LIMIT - (u?.query_count ?? SIGNED_IN_LIMIT));
    } else if (!userId) {
      const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
      const { data: ok, error } = await admin.rpc("consume_anon_credit", { p_ip_hash: await sha256(IP_SALT + ip), p_limit: ANON_LIMIT });
      if (error) throw new Error(error.message);
      if (!ok) return json(401, { error: "sign_in_required" });
    }

    // 4. Cache
    stage = "cache";
    const cacheKey = await sha256(cacheKeyInput(mode, question, authors));
    const { data: cached } = await admin.from("answer_cache").select("answer, citations, hit_count").eq("query_hash", cacheKey).maybeSingle();
    let kind: string, sources: any[], response: any;

    if (cached) {
      kind = cached.citations.kind;
      sources = cached.citations.sources;
      response = JSON.parse(cached.answer);
      await admin.from("answer_cache").update({ hit_count: (cached.hit_count ?? 0) + 1 }).eq("query_hash", cacheKey);
    } else {
      // 5. Expand and embed. An optional expansion failure never prevents retrieval.
      stage = "embed";
      const [embedding, expanded] = await Promise.all([embed(question, GEMINI), expandQuery(question, authors, GEMINI)]);
      let expandedEmbedding = embedding;
      if (expanded !== question) {
        try { expandedEmbedding = await embed(expanded, GEMINI); }
        catch { console.error("expanded embedding failed, using original retrieval"); }
      }

      // 6. Two hybrid searches per author, all in parallel; retain each author's best unique passages.
      stage = "retrieve";
      const per = retrievalPerAuthor(authors.length);
      const results = await Promise.all(authors.map(async (author) => {
        const searches = await Promise.all([
          admin.rpc("hybrid_search", { query_text: question, query_embedding: JSON.stringify(embedding), match_count: per, filter_authors: [author] }),
          admin.rpc("hybrid_search", { query_text: expanded, query_embedding: JSON.stringify(expandedEmbedding), match_count: per, filter_authors: [author] }),
        ]);
        for (const result of searches) if (result.error) throw new Error(result.error.message);
        return mergeSearchRows(searches.map((result) => result.data ?? []), per);
      }));
      const rows: SearchRow[] = results.flat();
      rows.sort((a, b) => b.score - a.score);
      // Number per work (source_url), not per passage.
      const numByUrl = new Map<string, number>();
      const excerpts: Excerpt[] = rows.map((r) => {
        if (!numByUrl.has(r.source_url)) numByUrl.set(r.source_url, numByUrl.size + 1);
        return { n: numByUrl.get(r.source_url) ?? 0, author: r.author, title: r.work_title, year: yearOf(r.published_on, r.work_title), url: r.source_url, text: r.chunk_text };
      });
      const valid = new Set(excerpts.map((e) => e.n));
      const normTexts = new Map<number, string>();
      for (const e of excerpts) normTexts.set(e.n, ((normTexts.get(e.n) ?? "") + " " + norm(e.text)).trim());
      sources = [];
      for (const e of excerpts) if (!sources.some((s) => s.n === e.n)) sources.push({ n: e.n, author: e.author, title: e.title, year: e.year, url: e.url });

      // 7. Generate (+ 8. Verify), retry once if the answer comes back empty
      stage = "generate";
      const userMsg = `Question: ${question}\nAuthors selected: ${authors.join(", ")}\n\nExcerpts:\n\n` +
        excerpts.map((e) => `[${e.n}] ${e.author} — ${e.title} (${e.year ?? "n.d."})\n${e.text}`).join("\n\n");
      const generated = await generateVerified(mode, authors, excerpts, valid, normTexts, userMsg, GEMINI);
      if (!generated) return json(502, { error: "generation_failed" });
      ({ kind, response } = generated);
      if (kind === "not_addressed") {
        // Same request, same excerpts: never consume an additional question credit.
        if (authors.length === 1) {
          try {
            const lens = await generateVerified("lens", authors, excerpts, valid, normTexts, userMsg, GEMINI);
            if (lens) response.lens = { response: lens.response, sources };
            else console.error("automatic lens generation failed; returning refusal without lens");
          } catch (error) {
            console.error("automatic lens generation failed:", error instanceof Error ? error.message : String(error));
          }
        }
        try {
          const others = AUTHORS.filter((author) => !authors.includes(author));
          const suggestions = await Promise.all(others.map((author) => admin.rpc("hybrid_search", {
            query_text: question, query_embedding: JSON.stringify(embedding), match_count: 1, filter_authors: [author],
          })));
          const suggestionRows: SearchRow[] = [];
          for (const result of suggestions) {
            if (result.error) throw new Error(result.error.message);
            suggestionRows.push(...(result.data ?? []));
          }
          const bestScore = rows.length ? Math.max(...rows.map((row) => row.score)) : Number.NEGATIVE_INFINITY;
          response.suggest = suggestedAuthors(authors, bestScore, suggestionRows);
        } catch (error) {
          console.error("suggestion searches failed:", error instanceof Error ? error.message : String(error));
          response.suggest = [];
        }
      }

      stage = "cache_write";
      const { error: cErr } = await admin.from("answer_cache").upsert(
        { query_hash: cacheKey, query_text: question, answer: JSON.stringify(response), citations: { kind, sources }, hit_count: 0 },
        { onConflict: "query_hash" },
      );
      if (cErr) console.error("answer_cache write failed", cErr.message);
    }

    // 10. Save for signed-in users
    stage = "save";
    let id: string | null = null;
    if (userId) {
      const { data, error } = await admin.from("questions").insert({ user_id: userId, question, authors, kind, response: { ...response, sources } }).select("id").single();
      if (error) console.error("questions insert failed", error.message);
      else id = data.id;
    }

    // 11. Return
    return json(200, { id, kind, sources, response, remaining, unlimited });
  } catch (e) {
    console.error(`ask failed at ${stage}:`, e instanceof Error ? e.message : String(e));
    return json(500, { error: "server_error", stage });
  }
}

export async function handleWaitlist(request: Request): Promise<Response> {
  let email: unknown;
  try {
    ({ email } = await request.json());
  } catch {
    return json(400, { error: "invalid_json" });
  }
  const e = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!e || e.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return json(400, { error: "invalid_email" });
  const { error } = await db().from("pro_waitlist").upsert({ email: e }, { onConflict: "email", ignoreDuplicates: true });
  if (error) {
    console.error("waitlist insert failed", error.message);
    return json(500, { error: "server_error" });
  }
  return json(200, { ok: true });
}
