// Speech to text for the chat assistant, using Deepgram Nova-3.
//
// Required environment variable (Netlify: Site configuration > Environment variables):
//   DEEPGRAM_API_KEY   Your Deepgram API key. Never put it in the site files.
//
// The browser posts the recorded audio (raw bytes, Content-Type audio/webm, audio/mp4 or audio/ogg)
// to /api/transcribe and gets back { text, lang }.

const MAX_BYTES = 3 * 1024 * 1024; // about 30 seconds of compressed speech, with room to spare
const ALLOWED_TYPES = /^audio\/(webm|mp4|ogg|mpeg|wav|x-m4a|aac)/i;

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });
  const key = process.env.DEEPGRAM_API_KEY;
  if (!key) {
    console.error("DEEPGRAM_API_KEY is not set");
    return json(500, { error: "Voice isn't configured yet." });
  }

  const type = (req.headers.get("content-type") || "").split(";")[0].trim();
  if (!ALLOWED_TYPES.test(type)) return json(415, { error: "Unsupported audio format" });

  const audio = await req.arrayBuffer();
  if (!audio.byteLength) return json(400, { error: "No audio received" });
  if (audio.byteLength > MAX_BYTES) return json(413, { error: "Recording is too long" });

  // language=multi lets owners speak English, Spanish, or a mix of both.
  const url = "https://api.deepgram.com/v1/listen?model=nova-3&language=multi&smart_format=true";
  try {
    const dg = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Token ${key}`, "Content-Type": type },
      body: audio,
    });
    if (!dg.ok) {
      console.error("Deepgram listen error", dg.status, (await dg.text()).slice(0, 300));
      return json(502, { error: "Couldn't understand the audio." });
    }
    const data = await dg.json();
    const alt = data?.results?.channels?.[0]?.alternatives?.[0] || {};
    const text = (alt.transcript || "").trim();
    const langs = alt.languages || data?.results?.channels?.[0]?.detected_language;
    const lang = (Array.isArray(langs) ? langs[0] : langs) === "es" ? "es" : "en";
    return json(200, { text, lang });
  } catch (err) {
    console.error("Transcribe function error", err);
    return json(500, { error: "Something went wrong." });
  }
};

export const config = { path: "/api/transcribe" };
