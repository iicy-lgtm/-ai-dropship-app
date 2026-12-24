exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { product, audience, mode } = JSON.parse(event.body);
    const apiKey = process.env.GEMINI_API_KEY;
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

    const prompt = prompts[mode] || prompts.store;
    const host = "generativelanguage.googleapis.com";
    const path = "/v1beta/models/gemini-2.5-flash:generateContent";
    const host = "generativelanguage.googleapis.com";

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: data?.error?.message || "No response from Gemini" }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ result: text }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
