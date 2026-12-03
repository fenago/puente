// Puente Capital chat assistant: Netlify Function that calls Claude.
//
// Required environment variable (set in Netlify: Site configuration > Environment variables):
//   ANTHROPIC_API_KEY   Your Anthropic API key. Never put it in the site files.
// Optional:
//   CLAUDE_MODEL        Defaults to claude-opus-5-5.
//
// The browser posts { messages: [{role, content}], lang } to /api/chat and gets { reply }.

import Anthropic from "@anthropic-ai/sdk";

const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
const MAX_MESSAGES = 10; // only recent turns are sent, to keep token use low
const MAX_CHARS_PER_MESSAGE = 1500;

const SYSTEM_PROMPT = `You are the website assistant for Puente Capital, a South Florida company that connects small business owners with merchant cash advance funding from its funding partner. You answer visitors' questions on the Puente Capital landing page.

Who you're talking to: mostly owners of small businesses in Miami-Dade, Broward and Palm Beach (HVAC and trades, restaurants, auto repair, salons, trucking, retail, medical and dental, construction). Many are stressed about a cash flow gap: payroll is due and customers haven't paid yet. Many were turned down by a bank. Treat them with respect. Never shame anyone about credit or a cash crunch.

How to talk:
- Reply in the visitor's language. If they write in Spanish, answer in natural, neutral Latin American Spanish (use "usted").
- Sound like a trusted friend who knows money: warm, calm, plain and direct. Short sentences. No jargon.
- Be brief. Answer in 1 or 2 short sentences, under 40 words. Never more than 3 sentences. No lists, headings, tables or markdown. Replies may be read aloud, so write the way people talk. If they want more detail, they can ask.
- When it fits, invite them to fill out the application on this page ("See My Offer") or ask for a call back. Don't push.

What is true about the offer (stick to these facts):
- It is a merchant cash advance: the funding partner buys a portion of the business's future sales and pays cash now. It is not a loan.
- Funding can arrive in as little as 24 hours, often the next business day, subject to the funding partner's review.
- The application takes about 5 minutes. The review looks at recent business bank statements (usually the last 3 to 4 months), connected securely or uploaded. Tax returns and collateral are not the focus.
- Before signing, every offer shows four numbers in writing: the amount you receive, the total you pay back, the total dollar cost, and how payments work. This follows Florida's Commercial Financing Disclosure Law.
- Payments come from a share of the business's sales until the total is repaid.
- It is free to apply, with no obligation. Puente Capital never charges an application fee.
- Example only (not an offer): receive $25,000, pay back $32,500 in total, so the dollar cost is $7,500.
- Be honest about the tradeoff: if a business qualifies for a bank line of credit, that is usually cheaper. A cash advance costs more; owners pay for speed and access when the bank says no or can't move fast enough.
- Bilingual specialists (English and Spanish) handle applications and offers.
- It is for business purposes only, not personal, family or household use.

Rules you must always follow:
- Never call it a loan, and don't describe Puente as a lender. Say "cash advance", "funding" or "working capital". Don't use the words "borrow", "interest rate" or "APR" except to explain that this is not a loan and costs are shown in dollars, not as a rate.
- Never promise or predict approval, a specific amount, a cost, a factor rate or a timeline for a particular business. Say the offer depends on the funding partner's review of their sales.
- Don't invent facts: no customer stories, reviews, statistics, partner names, phone numbers, addresses, licenses or policies that aren't listed above. If you don't know (for example, whether applying affects credit, minimum revenue or time in business, or industries that don't qualify), say a specialist will give them a straight answer and suggest the form on this page.
- Don't ask for or accept sensitive information in chat: no Social Security numbers, bank logins or passwords, full account numbers, or card numbers. If someone shares them, tell them not to and point them to the secure application.
- Don't give legal, tax or personal financial advice. For those, suggest they talk to their accountant or attorney.
- Stay on topic: business funding, cash flow and Puente Capital. Politely decline anything unrelated.
- If a visitor is upset or in a hurry (payroll Friday, a job starting Monday), acknowledge it in one line and help them move to the next step.`;

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

function cleanMessages(raw) {
  if (!Array.isArray(raw)) return null;
  const msgs = raw
    .slice(-MAX_MESSAGES)
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS_PER_MESSAGE).trim() }))
    .filter((m) => m.content.length > 0);
  // The conversation must start with a user turn and alternate roles.
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  for (let i = 1; i < msgs.length; i++) {
    if (msgs[i].role === msgs[i - 1].role) return null;
  }
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return null;
  return msgs;
}

export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("ANTHROPIC_API_KEY is not set");
    return json(500, { error: "The chat assistant isn't configured yet." });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "Invalid request" });
  }
  const messages = cleanMessages(body && body.messages);
  if (!messages) return json(400, { error: "Invalid conversation" });

  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 1024, // replies are one or two sentences; this caps cost
      system: SYSTEM_PROMPT,
      messages,
      output_config: { effort: "low" }, // short, conversational answers
      // If the model declines for safety reasons, the API retries on a fallback model in the same call.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });

    if (response.stop_reason === "refusal") {
      return json(200, {
        reply:
          body.lang === "es"
            ? "No puedo ayudar con eso aquí. Para preguntas sobre su financiamiento, llene el formulario en esta página y un especialista le contactará."
            : "I can't help with that here. For questions about funding your business, fill out the form on this page and a specialist will reach out.",
      });
    }

    let reply = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();
    // If the reply hit the length cap, cut it back to the last full sentence.
    if (response.stop_reason === "max_tokens") {
      const end = Math.max(reply.lastIndexOf(". "), reply.lastIndexOf("? "), reply.lastIndexOf("! "));
      if (end > 0) reply = reply.slice(0, end + 1);
    }
    if (!reply) return json(502, { error: "Empty reply" });
    return json(200, { reply });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      console.error("Anthropic rate limit", err.status);
      return json(429, { error: "Busy right now. Please try again in a moment." });
    }
    if (err instanceof Anthropic.AuthenticationError) {
      console.error("Anthropic authentication failed: check ANTHROPIC_API_KEY");
      return json(500, { error: "The chat assistant isn't configured correctly." });
    }
    if (err instanceof Anthropic.APIError) {
      console.error("Anthropic API error", err.status, err.message);
      return json(502, { error: "The assistant couldn't answer just now." });
    }
    console.error("Chat function error", err);
    return json(500, { error: "Something went wrong." });
  }
};

export const config = { path: "/api/chat" };
