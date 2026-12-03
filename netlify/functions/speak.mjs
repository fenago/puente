// Text to speech for the chat assistant, using Deepgram Aura-2.
//
// Required environment variable (Netlify: Site configuration > Environment variables):
//   DEEPGRAM_API_KEY     Your Deepgram API key. Never put it in the site files.
// Optional:
//   DEEPGRAM_VOICE_EN    English voice. Defaults to aura-2-thalia-en.
//   DEEPGRAM_VOICE_ES    Spanish voice. Defaults to aura-2-selena-es (Latin American; also handles English words).
//
// The browser posts { text, lang } to /api/speak and gets back MP3 audio.

const MAX_CHARS = 600; // replies are short; this also caps Deepgram cost per reply
const VOICE_EN = process.env.DEEPGRAM_VOICE_EN || "aura-2-thalia-en";
const VOICE_ES = process.env.DEEPGRAM_VOICE_ES || "aura-2-selena-es";

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

// Strip markdown symbols and links so they aren't read aloud.
const forSpeech = (s) =>
  s
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*_#`>]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_CHARS);

export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });
  const key = process.env.DEEPGRAM_API_KEY;
  if (!key) {
    console.error("DEEPGRAM_API_KEY is not set");
    return json(500, { error: "Voice isn't configured yet." });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "Invalid request" });
  }
  const text = typeof body?.text === "string" ? forSpeech(body.text) : "";
  if (!text) return json(400, { error: "No text" });
  const voice = body.lang === "es" ? VOICE_ES : VOICE_EN;

  try {
    const dg = await fetch(`https://api.deepgram.com/v1/speak?model=${encodeURIComponent(voice)}&encoding=mp3`, {
      method: "POST",
      headers: { Authorization: `Token ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!dg.ok) {
      console.error("Deepgram speak error", dg.status, (await dg.text()).slice(0, 300));
      return json(502, { error: "Couldn't create audio." });
    }
    return new Response(await dg.arrayBuffer(), {
      status: 200,
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("Speak function error", err);
    return json(500, { error: "Something went wrong." });
  }
};

export const config = { path: "/api/speak" };
