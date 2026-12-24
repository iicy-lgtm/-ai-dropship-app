exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }
  const reply = (statusCode, data) => ({ statusCode, body: JSON.stringify(data) });

  try {
    const { product, audience, mode } = JSON.parse(event.body);
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return reply(500, { error: "GEMINI_API_KEY is missing in Netlify" });
    const target = audience || "General online shoppers";

    const prompts = {
      store: `You are an expert Shopify copywriter. Create a high-converting product kit for: "${product}". Target audience: "${target}".
Format cleanly with:
1. CATCHY PRODUCT TITLE
2. 4 BENEFIT BULLET POINTS (with emojis)
3. PERSUASIVE 2-SENTENCE PRODUCT DESCRIPTION
4. 3 VIRAL TIKTOK VIDEO HOOKS (first 3 seconds)`,
      script: `You are a viral TikTok & Reels ad director. Write a high-converting 30-second UGC video ad script for: "${product}". Target audience: "${target}".
Include:
1. SCROLL-STOPPING VISUAL + SPOKEN HOOK (0-3s)
2. PROBLEM & AGITATION SCENE (3-10s)
3. PRODUCT DEMO & WOW MOMENT (10-22s)
4. URGENT CALL TO ACTION (22-30s)
5. ON-SCREEN TEXT CAPTIONS & TRENDING AUDIO VIBE`,
      winner: `You are a 7-figure dropshipping product researcher. Analyze "${product}" for "${target}".
Provide:
1. TOP 3 CUSTOMER PAIN POINTS IT SOLVES
2. RECOMMENDED SUPPLIER COST VS. SELLING PRICE & BUNDLE IDEA
3. 3 AD TARGETING ANGLES (TikTok / Meta)
4. BIGGEST OBJECTION & HOW TO FIX IT ON THE PRODUCT PAGE`,
      brand: `You are an ecommerce brand strategist. Create a brand launch kit for "${product}" aimed at "${target}".
Provide:
1. 5 CATCHY, TRUSTWORTHY STORE NAMES
2. 1-LINE BRAND TAGLINE
3. IRRESISTIBLE LAUNCH OFFER (e.g. bundle, free gift, urgency)
4. 3 SHORT BIO LINES FOR TIKTOK & INSTAGRAM`
    };

    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + apiKey;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompts[mode] || prompts.store }] }] })
    });

    const data = await response.json();
    const text = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");

    if (!text) {
      return reply(500, { error: data.error?.message || "Gemini sent no text" });
    }
    return reply(200, { result: text });
  } catch (err) {
    return reply(500, { error: err.message });
  }
};
