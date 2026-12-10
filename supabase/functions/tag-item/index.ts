// Supabase Edge Function: analyzes a compressed clothing photo with Gemini Flash
// and returns structured attributes matching our Item domain model.
// SAP analogy: CAP custom action handler calling an external AI service with secret key.

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const SLOTS = ['top', 'bottom', 'outerwear', 'shoes', 'accessory'] as const;
const PATTERNS = ['solid', 'stripes', 'checks', 'print', 'other'] as const;
const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
const COLORS = [
  'black', 'white', 'grey', 'navy', 'blue', 'lightblue', 'indigo', 'beige', 'brown',
  'tan', 'olive', 'green', 'red', 'burgundy', 'pink', 'orange', 'yellow', 'purple', 'cream',
] as const;

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    name: { type: 'STRING', description: 'Short descriptive name, e.g. "Navy cotton oxford shirt"' },
    slot: { type: 'STRING', enum: [...SLOTS] },
    subcategory: { type: 'STRING', description: 'e.g. t-shirt, shirt, jeans, chinos, sneakers, watch' },
    colors: {
      type: 'ARRAY',
      items: { type: 'STRING', enum: [...COLORS] },
      description: '1 to 3 dominant colors from the allowed palette, primary color first',
    },
    pattern: { type: 'STRING', enum: [...PATTERNS] },
    material: { type: 'STRING', description: 'Best guess fabric/material, e.g. cotton, denim, leather, wool' },
    formality: { type: 'INTEGER', description: '1=gym/lounge, 2=casual, 3=smart casual, 4=business, 5=formal' },
    warmth: { type: 'INTEGER', description: '1=very light, 2=light, 3=medium, 4=warm, 5=very warm' },
    seasons: { type: 'ARRAY', items: { type: 'STRING', enum: [...SEASONS] } },
  },
  required: ['name', 'slot', 'colors', 'pattern', 'formality', 'warmth', 'seasons'],
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey || apiKey.startsWith('paste-')) {
    return json({ error: 'GEMINI_API_KEY is not configured in supabase/.env.local' }, 500);
  }

  let payload: { imageBase64?: string; mimeType?: string };
  try {
    payload = await req.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  if (!payload.imageBase64) return json({ error: 'imageBase64 is required' }, 400);
  const mimeType = payload.mimeType || 'image/webp';

  const geminiRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: [
                  'Identify the single main clothing item, pair of shoes, or accessory in this image.',
                  'Use slot "outerwear" for jackets, coats, blazers, overshirts, and zip-up hoodies meant to be layered over a top; use "top" for t-shirts, shirts, polos, sweaters, and pullover hoodies.',
                  'The image may be a phone photo or a screenshot of an online store / order page.',
                  'If it is a screenshot: use the visible product title (and color/variant text) to name the item,',
                  'and ignore prices, buttons, sizes, delivery info and other UI elements.',
                  'Return structured wardrobe attributes using only the allowed enum values.',
                ].join(' '),
              },
              { inline_data: { mime_type: mimeType, data: payload.imageBase64 } },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          temperature: 0.2,
        },
      }),
    },
  );

  if (!geminiRes.ok) {
    const errText = await geminiRes.text();
    return json({ error: `Gemini API error (${geminiRes.status})`, detail: errText }, 502);
  }

  const data = await geminiRes.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) return json({ error: 'Empty response from Gemini' }, 502);

  try {
    const parsed = JSON.parse(rawText);
    return json({ suggestion: parsed });
  } catch {
    return json({ error: 'Failed to parse Gemini JSON', rawText }, 502);
  }
});
