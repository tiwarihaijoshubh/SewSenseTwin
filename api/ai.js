// SewSense Twin – AI endpoint (Vercel serverless function).
// Keeps the Gemini API key on the server: the page never sees it.
// Set GEMINI_API_KEY in Vercel → Project → Settings → Environment Variables.

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

module.exports = async (req, res) => {
  const key = process.env.GEMINI_API_KEY;

  // GET = health check: tells the page whether AI is connected.
  if (req.method === "GET") {
    return res.status(200).json({ ok: !!key, model: MODEL });
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  if (!key) return res.status(500).json({ error: "GEMINI_API_KEY is not set" });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  const { task, prompt, image, mime } = body || {};
  if (!prompt || typeof prompt !== "string" || prompt.length > 8000) {
    return res.status(400).json({ error: "Missing or too long prompt" });
  }

  const parts = [{ text: prompt }];
  if (task === "defect") {
    if (!image || image.length > 6_000_000) return res.status(400).json({ error: "Missing or too large image" });
    parts.push({ inline_data: { mime_type: mime || "image/jpeg", data: image } });
  }

  const payload = {
    contents: [{ role: "user", parts }],
    generationConfig: task === "defect"
      ? { responseMimeType: "application/json", temperature: 0.2 }
      : { temperature: 0.4, maxOutputTokens: 200 },
  };

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(payload) }
    );
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: (j.error && j.error.message) || "AI request failed" });
    const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("").trim();

    if (task === "defect") {
      const clean = text.replace(/^```(?:json)?\s*|\s*```$/g, "");
      try { return res.status(200).json(JSON.parse(clean)); }
      catch { return res.status(502).json({ error: "AI reply was not valid JSON" }); }
    }
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: "Could not reach the AI service" });
  }
};
