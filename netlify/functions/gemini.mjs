const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/';
const ALLOWED_MODELS = new Set(['gemini-3.5-flash-lite']);

export default async (request) => {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return new Response('Gemini service is not configured', { status: 503 });

  const model = new URL(request.url).searchParams.get('model');
  if (!ALLOWED_MODELS.has(model)) return new Response('Unsupported model', { status: 400 });

  const body = await request.text();
  if (body.length > 150_000) return new Response('Request too large', { status: 413 });

  try {
    const upstream = await fetch(`${GEMINI_ENDPOINT}${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body,
    });
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { 'Content-Type': upstream.headers.get('Content-Type') || 'application/json' },
    });
  } catch {
    return new Response('Could not connect to Gemini', { status: 502 });
  }
};

export const config = { path: '/api/gemini' };
