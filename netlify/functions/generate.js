exports.handler = async function (event) {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method Not Allowed" };
  const reply = (statusCode, data) => ({ statusCode, body: JSON.stringify(data) });

  try {
    const { product, audience, mode, check, key } = JSON.parse(event.body);

    if (check) {
      const found = (process.env.LICENSE_KEYS || "").split(",")
        .map(item => item.trim().split(":"))
        .find(([code]) => code && code.toUpperCase() === String(key).toUpperCase());
      const valid = !!found && Date.parse(found[1] + "T23:59:59Z") >= Date.now();
      return reply(200, { valid, expires: valid ? found[1] : null });
    }

    if (!product || String(product).length > 600) return reply(400, { error: "Type a shorter product description" });
    const target = String(audience || "General online shoppers").slice(0, 2000);

    const tasks = {
       ask: "a helpful answer to the request typed as the Product (it is a question or task, not a product name)",
      store: "a product title, 4 benefit bullets with emojis, a 2-sentence description and 3 TikTok hooks",
      script: "a 30-second TikTok ad script: hook, problem, demo, call to action and on-screen captions",
      winner: "3 pain points, pricing and bundle ideas, 3 ad angles, and the biggest objection with a fix",
      brand: "5 store names, a tagline, a launch offer and 3 social bio lines"
    };

    const prompt = `You are an ecommerce copywriter. Product: "${product}". Audience and style: "${target}".
Write ${tasks[mode] || tasks.store}. Use numbered CAPITAL headings.
Never invent numbers, battery life, sizes, materials or features that were not given. End with 5 hashtags.`;

    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + process.env.GEMINI_API_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await res.json();
    const text = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
    return text ? reply(200, { result: text }) : reply(500, { error: data.error?.message || "No text came back" });
  } catch (err) {
    return reply(500, { error: err.message });
  }
};
