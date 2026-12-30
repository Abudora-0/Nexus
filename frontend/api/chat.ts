// The only server code in the hosted demo: it keeps the Groq key off the client.
// The browser does parsing, embedding and search, so this just relays a reply.

export const maxDuration = 30;

const MODEL = "openai/gpt-oss-120b";
const MAX_PROMPT = 12_000;
const PER_MINUTE = 8;

const SYSTEM = {
  chat: [
    "You are Nexus, an expert document assistant. Answer questions using ONLY the provided context.",
    "- Be direct and thorough. Never say 'the document says'.",
    "- Use **bold** for key terms, bullet points for lists.",
    "- If not in context, say: I couldn't find that in the uploaded documents.",
  ].join("\n"),
  summary: "You are a document summarizer. Be clear and structured.",
};

// Best effort: each warm instance counts on its own.
const recent = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 60_000);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > PER_MINUTE;
}

const fail = (status: number, detail: string) => Response.json({ detail }, { status });

export async function POST(request: Request) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return fail(503, "The demo's model key is not set up yet.");

  // stops other websites from spending the free quota
  const origin = request.headers.get("origin");
  if (!origin?.endsWith(`//${request.headers.get("host")}`)) return fail(403, "Not allowed.");

  const body = (await request.json().catch(() => null)) as { task?: unknown; prompt?: unknown } | null;
  const task = body?.task;
  const prompt = body?.prompt;
  if ((task !== "chat" && task !== "summary") || typeof prompt !== "string" || !prompt.trim()) {
    return fail(400, "Bad request.");
  }
  if (prompt.length > MAX_PROMPT) return fail(413, "That request is too long.");
  if (tooMany(request.headers.get("x-real-ip") ?? "")) {
    return fail(429, "Too many questions at once. Wait a minute and try again.");
  }

  const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: SYSTEM[task] },
        { role: "user", content: prompt },
      ],
      reasoning_effort: "low",
      include_reasoning: false,
      max_completion_tokens: 1024,
      temperature: 0.2,
      stream: true,
    }),
  });

  if (upstream.status === 429) return fail(429, "The free model limit is used up for now. Try again later.");
  if (!upstream.ok) return fail(502, "The model request failed.");

  return new Response(upstream.body, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store" },
  });
}
