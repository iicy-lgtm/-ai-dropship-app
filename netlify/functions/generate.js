exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { product, audience } = JSON.parse(event.body);
    const apiKey = process.env.GEMINI_API_KEY;

    const prompt = `You are an expert ecommerce copywriter. Create a high-converting Shopify product page and TikTok ad kit for this product: "${product}". Target audience: "${audience || "General online shoppers"}".

Format your response cleanly with:
1. CATCHY PRODUCT TITLE
2. 4 BENEFIT-DRIVEN BULLET POINTS (with emojis)
3. PERSUASIVE 2-SENTENCE PRODUCT DESCRIPTION
4. 3 VIRAL TIKTOK VIDEO HOOKS (first 3 seconds to stop scrolling)`;

    const host = "googleapis.com";
    const path = "/v1beta/models/gemini-2.5-flash:generateContent";
    const url = `https://${host}${path}?key=${apiKey}`;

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
