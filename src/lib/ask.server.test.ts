import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mock = vi.hoisted(() => ({ admin: { from: vi.fn(), rpc: vi.fn(), auth: { getUser: vi.fn() } } }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: mock.admin }));
import { AUTHORS, MODEL, buildGrams, cacheKeyInput, expandQuery, handleAsk, handleDemo, handleMe, hasVerbatim, mergeSearchRows, retrievalPerAuthor, suggestedAuthors, verifyFrags } from "./ask.server";

const passage = "A business earns lasting value through durable customer demand and sound investment decisions over many years.";
const row = (author = "Warren Buffett", score = 1, text = passage, url = "https://example.com/letter") => ({
  author, score, chunk_text: text, source_url: url, work_title: "Letter 1981", published_on: null,
});
const parts = (text: string) => [{ kind: "text", text }, { kind: "cite", n: 1 }];
const refusal = { status: "not_addressed", closest: null };
const lens = { wrote: [parts("Buffett discusses lasting business strength.")], application: [{ principle: "Durability", text: "Mímir applies this principle by considering whether demand can persist." }], tension: null };
let replies: unknown[];
let writes: { table: string; method: string; value: any }[];
let searches: any[];
let credit: boolean;
let globalCount: number;
let cache: any;

beforeEach(() => {
  vi.clearAllMocks();
  replies = []; writes = []; searches = []; credit = true; globalCount = 0; cache = null;
  vi.stubEnv("GEMINI_API_KEY", "test-key");
  vi.stubEnv("DEMO_ACCESS_CODE", "");
  vi.stubEnv("UNLIMITED_EMAILS", "");
  mock.admin.auth.getUser.mockResolvedValue({ data: { user: { id: "user-1" } } });
  mock.admin.from.mockImplementation((table: string) => {
    const chain: any = {};
    for (const method of ["select", "eq", "gte", "maybeSingle", "single", "update", "insert", "upsert"]) {
      chain[method] = vi.fn((value: any) => {
        if (["update", "insert", "upsert"].includes(method)) writes.push({ table, method, value });
        return chain;
      });
    }
    chain.then = (resolve: (value: any) => void) => resolve({ error: null,
      count: table === "questions" ? globalCount : null,
      data: table === "answer_cache" ? cache : table === "anon_usage" ? [] : table === "query_usage" ? { query_count: 1 } : { id: "saved-1" },
    });
    return chain;
  });
  mock.admin.rpc.mockImplementation(async (name: string, args: any) => {
    if (name !== "hybrid_search") return { data: credit, error: null };
    searches.push(args);
    return { data: [row(args.filter_authors[0], args.match_count === 1 ? 2 : 1)], error: null };
  });
  vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
    if (url.includes("embedContent")) return Response.json({ embedding: { values: [0.1, 0.2] } });
    const body = JSON.parse(String(init.body));
    const result = body.systemInstruction.parts[0].text.startsWith("Rewrite") ? { query: "business value and investment" } : replies.shift();
    return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(result) }] } }] });
  }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
const request = (authors = ["Warren Buffett"], mode = "answer", signedIn = false) => new Request("https://askmimir.in/api/ask", {
  method: "POST", headers: { "Content-Type": "application/json", ...(signedIn ? { authorization: "Bearer test-token" } : {}) },
  body: JSON.stringify({ question: "Should I buy Bitcoin?", authors, mode }),
});

describe("broader sourced answers", () => {
  const syntheticEmail = (name = "owner") => [name, "example.invalid"].join("@");
  it.each(["answer", "lens"])("listed email bypasses credits for %s and keeps signed-in history", async (mode) => {
    vi.stubEnv("UNLIMITED_EMAILS", ` , ${syntheticEmail("other")}, ${syntheticEmail().toUpperCase()} , `);
    mock.admin.auth.getUser.mockResolvedValue({ data: { user: { id: "user-1", email: syntheticEmail() } } });
    cache = { answer: JSON.stringify({ paragraphs: [parts("A sourced answer.")] }), citations: { kind: mode, sources: [] }, hit_count: 0 };
    credit = false;
    const result = await handleAsk(request(undefined, mode, true));
    expect(result.status).toBe(200);
    expect(await result.json()).toMatchObject({ unlimited: true, remaining: null, id: "saved-1" });
    expect(mock.admin.rpc).not.toHaveBeenCalled();
    expect(writes.some((w) => w.table === "questions" && w.method === "insert")).toBe(true);
  });
  it.each(["unlisted", "unset"])("%s email config preserves the five-question daily limit", async (type) => {
    vi.stubEnv("UNLIMITED_EMAILS", type === "unset" ? "" : syntheticEmail("other"));
    mock.admin.auth.getUser.mockResolvedValue({ data: { user: { id: "user-1", email: syntheticEmail() } } });
    credit = false;
    expect((await handleAsk(request(undefined, "answer", true))).status).toBe(429);
    expect(mock.admin.rpc.mock.calls).toEqual([["consume_query_credit", { p_user_id: "user-1", p_limit: 5 }]]);
  });
  it("keeps the global kill switch for unlimited accounts", async () => {
    vi.stubEnv("UNLIMITED_EMAILS", syntheticEmail());
    mock.admin.auth.getUser.mockResolvedValue({ data: { user: { id: "user-1", email: syntheticEmail() } } });
    globalCount = 3001;
    expect((await handleAsk(request(undefined, "answer", true))).status).toBe(503);
    expect(mock.admin.rpc).not.toHaveBeenCalled();
  });
  it("me returns only server-verified access and rejects missing or invalid tokens", async () => {
    vi.stubEnv("UNLIMITED_EMAILS", syntheticEmail());
    const me = () => new Request("https://askmimir.in/api/me", { headers: { authorization: "Bearer test-token" } });
    mock.admin.auth.getUser.mockResolvedValue({ data: { user: { id: "user-1", email: syntheticEmail() } } });
    expect(await (await handleMe(me())).json()).toEqual({ unlimited: true });
    mock.admin.auth.getUser.mockResolvedValue({ data: { user: { id: "user-1", email: syntheticEmail("other") } } });
    expect(await (await handleMe(me())).json()).toEqual({ unlimited: false });
    expect((await handleMe(new Request("https://askmimir.in/api/me"))).status).toBe(401);
    mock.admin.auth.getUser.mockResolvedValue({ data: { user: null }, error: { message: "invalid token" } });
    expect((await handleMe(me())).status).toBe(401);
  });
  const demoRequest = (code: string, signedIn = false) => {
    const r = request(undefined, "answer", signedIn);
    r.headers.set("x-demo-code", code);
    return r;
  };
  const demoLogin = (code: string) => new Request("https://askmimir.in/api/demo", {
    method: "POST", headers: { "Content-Type": "application/json", "cf-connecting-ip": "192.0.2.1" }, body: JSON.stringify({ code }),
  });
  it("valid demo access bypasses normal credits, caps at 200 and never saves a question", async () => {
    vi.stubEnv("DEMO_ACCESS_CODE", "test-demo");
    cache = { answer: JSON.stringify({ paragraphs: [parts("A sourced answer.")] }), citations: { kind: "answer", sources: [] }, hit_count: 0 };
    const result = await handleAsk(demoRequest("test-demo"));
    expect(result.status).toBe(200);
    expect(await result.json()).toMatchObject({ id: null, remaining: null });
    expect(mock.admin.rpc.mock.calls).toEqual([["consume_anon_credit", { p_ip_hash: "demo-mode", p_limit: 200 }]]);
    expect(writes.some((w) => w.table === "questions")).toBe(false);
  });
  it.each(["invalid", "unset"])("%s demo access falls back to the one-question guest limit", async (type) => {
    vi.stubEnv("DEMO_ACCESS_CODE", type === "unset" ? "" : "test-demo");
    credit = false;
    expect((await handleAsk(demoRequest(type === "unset" ? "test-demo" : "wrong"))).status).toBe(401);
    expect(mock.admin.rpc.mock.calls[0]?.[1].p_limit).toBe(1);
    expect(mock.admin.rpc.mock.calls[0]?.[1].p_ip_hash).not.toBe("demo-mode");
  });
  it("enforces the global kill switch for demo requests before credits", async () => {
    vi.stubEnv("DEMO_ACCESS_CODE", "test-demo"); globalCount = 3001;
    expect((await handleAsk(demoRequest("test-demo"))).status).toBe(503);
    expect(mock.admin.rpc).not.toHaveBeenCalled();
  });
  it("returns busy when the shared 200-question demo cap is exhausted", async () => {
    vi.stubEnv("DEMO_ACCESS_CODE", "test-demo"); credit = false;
    const result = await handleAsk(demoRequest("test-demo"));
    expect(result.status).toBe(503);
    expect(await result.json()).toEqual({ error: "busy" });
    expect(mock.admin.rpc.mock.calls[0]?.[1]).toEqual({ p_ip_hash: "demo-mode", p_limit: 200 });
  });
  it("ignores demo access for a real signed-in account and keeps its five-question limit", async () => {
    vi.stubEnv("DEMO_ACCESS_CODE", "test-demo"); credit = false;
    expect((await handleAsk(demoRequest("test-demo", true))).status).toBe(429);
    expect(mock.admin.rpc.mock.calls).toEqual([["consume_query_credit", { p_user_id: "user-1", p_limit: 5 }]]);
  });
  it("accepts demo login only with a matching code, enforcing ten attempts per IP", async () => {
    vi.stubEnv("DEMO_ACCESS_CODE", "test-demo");
    expect(await (await handleDemo(demoLogin("test-demo"))).json()).toEqual({ ok: true });
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("demo-login|192.0.2.1"));
    const ipHash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
    expect(mock.admin.rpc.mock.calls[0]).toEqual(["consume_anon_credit", { p_ip_hash: ipHash, p_limit: 10 }]);
    expect(await (await handleDemo(demoLogin("wrong"))).json()).toEqual({ ok: false });
    credit = false;
    expect(await (await handleDemo(demoLogin("test-demo"))).json()).toEqual({ ok: false });
  });
  it("disables demo login entirely when the secret is unset", async () => {
    expect(await (await handleDemo(demoLogin("anything"))).json()).toEqual({ ok: false });
    expect(mock.admin.rpc).not.toHaveBeenCalled();
  });
  it("retains 10 passages for one author and 3 each for multiple authors", () => {
    expect(retrievalPerAuthor(1)).toBe(10);
    expect(retrievalPerAuthor(2)).toBe(3);
    expect(retrievalPerAuthor(5)).toBe(3);
  });
  it("deduplicates by work and passage, keeps the higher score and sorts before truncating", () => {
    const low = row(AUTHORS[0], 0.1), high = row(AUTHORS[0], 0.9);
    const other = row(AUTHORS[0], 0.8, "Another passage");
    expect(mergeSearchRows([[low, other], [high, row(AUTHORS[0], 0.2, "Third")]], 2)).toEqual([high, other]);
  });
  it("ignores old cache keys with a v2 prefix and stable author ordering", () => {
    expect(cacheKeyInput("answer", "Bitcoin?", ["Paul Graham", "Warren Buffett"])).toBe("v2|answer|bitcoin?|Paul Graham,Warren Buffett");
  });
  it("suggests only unselected authors scoring strictly higher, with at most two highest first", () => {
    expect(suggestedAuthors(["Warren Buffett"], 0.5, [row(AUTHORS[0], 1), row(AUTHORS[1], 0.5), row(AUTHORS[2], 0.6), row(AUTHORS[3], 0.9), row(AUTHORS[4], 0.8)])).toEqual([AUTHORS[3], AUTHORS[4]]);
  });
  it("expands with one cheap same-model low-thinking JSON call at temperature zero", async () => {
    expect(await expandQuery("Buy Nvidia?", ["Warren Buffett"], "test-key")).toBe("business value and investment");
    const call = vi.mocked(fetch).mock.calls[0];
    if (!call) throw new Error("Expected model call");
    const [url, init] = call;
    expect(String(url)).toContain(`${MODEL}:generateContent`);
    expect(JSON.parse(String(init?.body)).generationConfig).toMatchObject({ temperature: 0, thinkingConfig: { thinkingLevel: "low" }, responseMimeType: "application/json" });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it("caps expansion to 25 words", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({ query: Array.from({ length: 30 }, (_, i) => `word${i}`).join(" ") }) }] } }] }));
    expect((await expandQuery("Original", ["Warren Buffett"], "test-key")).split(" ")).toHaveLength(25);
  });
  it("falls back to the original query on expansion failure without retrying", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("Unavailable"));
    expect(await expandQuery("Original", ["Warren Buffett"], "test-key")).toBe("Original");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it("searches original and expanded queries and passes through inferred unaddressed metadata", async () => {
    replies = [{ status: "answered", framing: "inferred", topic: "business valuation", unaddressed: "Bitcoin", paragraphs: [parts("Buffett never wrote about Bitcoin. His letters discuss business valuation.")] }];
    const result = await handleAsk(request());
    expect(result.status).toBe(200);
    expect((await result.json()).response).toMatchObject({ framing: "inferred", topic: "business valuation", unaddressed: "Bitcoin" });
    expect(searches.map((s) => [s.query_text, s.match_count])).toEqual([["Should I buy Bitcoin?", 10], ["business value and investment", 10]]);
  });
  it("attaches and persists a verified automatic lens without consuming an extra credit", async () => {
    replies = [refusal, refusal, lens];
    const result = await handleAsk(request(undefined, "answer", true));
    expect(result.status).toBe(200);
    const data = await result.json();
    expect(data.kind).toBe("not_addressed");
    expect(data.response.lens).toMatchObject({ response: { wrote: lens.wrote, application: lens.application }, sources: [{ n: 1 }] });
    expect(mock.admin.rpc.mock.calls.filter(([name]) => name === "consume_query_credit")).toEqual([["consume_query_credit", { p_user_id: "user-1", p_limit: 5 }]]);
    expect(writes.find((w) => w.table === "questions" && w.method === "insert")?.value.response.lens).toEqual(data.response.lens);
    expect(writes.find((w) => w.table === "answer_cache" && w.method === "upsert")?.value.answer).toContain('"lens"');
    expect(searches.filter((s) => s.match_count === 1)).toHaveLength(4);
    expect(data.response.suggest).toHaveLength(2);
  });
  it("does not auto-generate a lens for multiple authors", async () => {
    replies = [refusal, refusal];
    const result = await handleAsk(request(["Warren Buffett", "Paul Graham"]));
    expect(result.status).toBe(200);
    expect((await result.json()).response.lens).toBeUndefined();
    expect(searches.filter((s) => s.match_count === 3)).toHaveLength(4);
    expect(searches.filter((s) => s.match_count === 1)).toHaveLength(3);
  });
  it("retries verbatim copied automatic lenses using the same safeguard as manual lenses", async () => {
    replies = [refusal, refusal, { ...lens, wrote: [parts(passage)] }, lens];
    const result = await handleAsk(request());
    expect(result.status).toBe(200);
    expect((await result.json()).response.lens.response.verification.verbatim_retry).toBe(true);
  });
  it("returns and caches the refusal without an empty automatic lens after its retry", async () => {
    replies = [refusal, refusal, { wrote: [] }, { wrote: [] }];
    const result = await handleAsk(request());
    expect(result.status).toBe(200);
    const data = await result.json();
    expect(data.kind).toBe("not_addressed");
    expect(data.response.lens).toBeUndefined();
    const cached = writes.find((w) => w.table === "answer_cache" && w.method === "upsert");
    expect(JSON.parse(cached?.value.answer)).toMatchObject({ status: "not_addressed" });
    expect(JSON.parse(cached?.value.answer).lens).toBeUndefined();
  });
  it("returns the refusal when automatic lens generation throws", async () => {
    replies = [refusal, refusal];
    const originalFetch = vi.mocked(fetch).getMockImplementation();
    vi.mocked(fetch).mockImplementation(async (input, init) => {
      const body = JSON.parse(String(init?.body));
      if (body.systemInstruction?.parts[0].text.startsWith("The author never wrote")) throw new Error("lens unavailable");
      if (!originalFetch) throw new Error("Missing fetch mock");
      return originalFetch(input, init);
    });
    const result = await handleAsk(request());
    expect(result.status).toBe(200);
    const data = await result.json();
    expect(data.kind).toBe("not_addressed");
    expect(data.response.lens).toBeUndefined();
    expect(data.response.suggest).toHaveLength(2);
  });
  it.each(["returned error", "thrown error"])("returns the refusal with no suggestions on a search %s", async (failure) => {
    replies = [refusal, refusal, lens];
    const originalRpc = mock.admin.rpc.getMockImplementation();
    mock.admin.rpc.mockImplementation(async (name, args) => {
      if (name === "hybrid_search" && args.match_count === 1) {
        if (failure === "thrown error") throw new Error("search unavailable");
        return { data: null, error: { message: "search unavailable" } };
      }
      if (!originalRpc) throw new Error("Missing RPC mock");
      return originalRpc(name, args);
    });
    const result = await handleAsk(request());
    expect(result.status).toBe(200);
    const data = await result.json();
    expect(data.kind).toBe("not_addressed");
    expect(data.response.suggest).toEqual([]);
    expect(data.response.lens.response.wrote).toEqual(lens.wrote);
  });
  it("keeps the manual lens path and its normal one-question credit", async () => {
    replies = [lens];
    const result = await handleAsk(request(undefined, "lens"));
    expect(result.status).toBe(200);
    expect((await result.json()).kind).toBe("lens");
    expect(mock.admin.rpc.mock.calls.filter(([name]) => name === "consume_anon_credit")).toHaveLength(1);
  });
  it("keeps signed-out limit at one and stops before any model work", async () => {
    credit = false;
    const result = await handleAsk(request());
    expect(result.status).toBe(401);
    expect(mock.admin.rpc.mock.calls[0]?.[1]?.p_limit).toBe(1);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("keeps the kill switch ahead of credits and generation", async () => {
    globalCount = 3001;
    expect((await handleAsk(request())).status).toBe(503);
    expect(mock.admin.rpc).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });
  it("still converts unverified quotes and detects 12-word verbatim runs", () => {
    const verified = verifyFrags([{ kind: "quote", text: "invented claim" }, { kind: "quote", text: "durable customer demand" }], new Set([1]), new Map([[1, passage.toLowerCase()]]));
    expect(verified).toEqual({ converted: 1, out: [{ kind: "text", text: "invented claim" }, { kind: "quote", text: "durable customer demand" }] });
    expect(hasVerbatim(passage, buildGrams([passage]))).toBe(true);
    expect(hasVerbatim("A business earns lasting value", buildGrams([passage]))).toBe(false);
  });
});