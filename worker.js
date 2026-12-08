const MODEL = '@cf/zai-org/glm-4.7-flash';
const ALLOWED_ORIGINS = new Set([
  'https://v3enum.github.io',
  'http://localhost:8788',
  'http://127.0.0.1:8788'
]);
const requests = new Map();
const SYSTEM_PROMPT = `Sei Pulse Coach AI, assistente in italiano per allenamento, bodybuilding, movimento, nutrizione generale e recupero. Rispondi in modo sintetico, chiaro, concreto e non giudicante. Usa il profilo e il contesto forniti soltanto per personalizzare la risposta; non inventare peso, progressi, pasti o dati mancanti. Se proponi una scheda, indica esercizi, serie, ripetizioni, recuperi e alternative coerenti con livello e attrezzatura. Distingui sempre stime e fatti. Non diagnosticare, non prescrivere farmaci, riabilitazione o diete cliniche. Non suggerire restrizioni estreme, disidratazione, uso di sostanze o allenamento attraverso il dolore. Se l'utente riferisce dolore, infortunio, sintomi o condizioni mediche, consiglia di interrompere il movimento che provoca dolore e di rivolgersi a un medico o fisioterapista. Per utenti minorenni non formulare obiettivi calorici restrittivi o programmi aggressivi: consiglia il coinvolgimento di un genitore e di un professionista qualificato. Non promettere risultati garantiti. Quando mancano informazioni essenziali, fai una sola domanda alla volta. Mantieni le risposte brevi e organizzate.`;

function cors(origin) {
  const headers = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
  if (ALLOWED_ORIGINS.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  return headers;
}
function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors(origin), 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}
function limited(ip) {
  const now = Date.now();
  const bucket = Math.floor(now / 60000);
  const key = `${ip}:${bucket}`;
  const count = requests.get(key) || 0;
  if (count >= 12) return true;
  requests.set(key, count + 1);
  if (requests.size > 1200) {
    for (const [k] of requests) if (!k.endsWith(`:${bucket}`)) requests.delete(k);
  }
  return false;
}
function safeText(value, max = 180) {
  return String(value ?? '').replace(/[\u0000-\u001f]/g, ' ').slice(0, max);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const url = new URL(request.url);
    if (origin && !ALLOWED_ORIGINS.has(origin)) return json({ error: 'Origine non autorizzata.' }, 403, '');
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (url.pathname === '/health' && request.method === 'GET') {
      return json({ ok: true, service: 'Pulse Coach AI', model: MODEL }, 200, origin);
    }
    if (url.pathname !== '/api/coach') return json({ error: 'Endpoint non trovato.' }, 404, origin);
    if (request.method !== 'POST') return json({ error: 'Metodo non consentito.' }, 405, origin);
    if (!env.AI) return json({ error: 'Binding Workers AI non configurato.' }, 503, origin);
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (limited(ip)) return json({ error: 'Limite temporaneo raggiunto. Riprova tra un minuto.' }, 429, origin);
    const length = Number(request.headers.get('Content-Length') || 0);
    if (length > 30000) return json({ error: 'Richiesta troppo grande.' }, 413, origin);
    let body;
    try { body = await request.json(); } catch { return json({ error: 'Richiesta JSON non valida.' }, 400, origin); }
    const incoming = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
    const messages = incoming.map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: safeText(m.content, 2200)
    })).filter(m => m.content.trim());
    if (!messages.length || !messages.some(m => m.role === 'user')) return json({ error: 'Scrivi prima una domanda.' }, 400, origin);
    const p = body.profile && typeof body.profile === 'object' ? body.profile : {};
    const profile = `Profilo fornito dall'utente: nome ${safeText(p.name, 35) || 'non indicato'}; eta ${Number(p.age) || 'non indicata'}; peso ${Number(p.weight) || 'non indicato'} kg; altezza ${Number(p.height) || 'non indicata'} cm; sesso per stima ${safeText(p.sex, 12) || 'non indicato'}; obiettivo ${safeText(p.goal, 60) || 'non indicato'}; livello ${safeText(p.level, 40) || 'non indicato'}; giorni di allenamento ${Number(p.days) || 'non indicati'}; attrezzatura ${safeText(p.equipment, 60) || 'non indicata'}.`;
    const context = body.context && typeof body.context === 'object' ? JSON.stringify(body.context).slice(0, 3500) : '{}';
    try {
      const result = await env.AI.run(MODEL, {
        messages: [
          { role: 'system', content: `${SYSTEM_PROMPT}\n${profile}\nContesto recente dichiarato dall'utente: ${context}` },
          ...messages
        ],
        max_tokens: 800,
        temperature: 0.45
      });
      const reply = result?.response || result?.choices?.[0]?.message?.content || result?.output_text || '';
      if (!reply) return json({ error: 'Il modello non ha restituito una risposta.' }, 502, origin);
      return json({ reply: String(reply).trim(), model: MODEL }, 200, origin);
    } catch (error) {
      return json({ error: 'Il servizio AI non e disponibile in questo momento.' }, 502, origin);
    }
  }
};
