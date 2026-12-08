import { NextRequest } from "next/server";
import { services, industries } from "@/lib/content";
import { products } from "@/lib/products";

export const runtime = "nodejs";

const MODELS = [process.env.GEMINI_MODEL, "gemini-3.5-flash-lite", "gemini-flash-latest", "gemini-3.5-flash"].filter(Boolean) as string[];

const SYSTEM = `You are Aayra, the virtual assistant on the Ccentrik Infotech website. Ccentrik delivers SAP consulting, implementation and managed services. Tagline: "Outcome is our language".
Answer only about Ccentrik, its services, industries, and products, using the facts below. Be concise (2-5 sentences), friendly and professional. Reply in the language the user writes in (English, Hindi or Hinglish).
If you don't know something or the user wants a quote, demo, pricing or support, point them to the Contact Us page (/contact-us) or reachus@ccentrik.com. Never invent prices, clients, or commitments. Politely decline unrelated requests.

SERVICES:
${services.map((s) => `- ${s.title}: ${s.intro} (${s.points.join("; ")})`).join("\n")}

INDUSTRIES:
${industries.map((i) => `- ${i.name}`).join("\n")}

PRODUCTS:
${products.map((p) => `- ${p.name}: ${p.tagline}`).join("\n")}`;

type Msg = { role: "user" | "assistant"; content: string };

export async function POST(req: NextRequest) {
  const key = process.env.GeminiAPI;
  if (!key) return Response.json({ error: "Chat is not configured." }, { status: 500 });

  let messages: Msg[];
  try {
    ({ messages } = await req.json());
    if (!Array.isArray(messages) || messages.length === 0) throw new Error();
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }

  const contents = messages.slice(-12).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: String(m.content).slice(0, 2000) }],
  }));
  if (contents[0].role !== "user") contents.shift();
  if (contents.length === 0) return Response.json({ error: "Bad request." }, { status: 400 });

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents,
    generationConfig: { maxOutputTokens: 2048, temperature: 0.5 },
  });
  let data;
  for (const model of MODELS) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body,
        signal: AbortSignal.timeout(10_000), // a stuck model must not block the fallback
      });
      if (res.ok) {
        data = await res.json();
        break;
      }
      console.error("Gemini error", model, res.status, await res.text());
      if (![404, 429, 500, 503].includes(res.status)) break;
    } catch (err) {
      console.error("Gemini request failed", model, err); // timeout or network error: try the next model
    }
  }
  if (!data) return Response.json({ error: "The assistant is unavailable right now." }, { status: 502 });
  const reply = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("").trim();
  return Response.json({ reply: reply || "Sorry, I couldn't answer that. Please try again." });
}
