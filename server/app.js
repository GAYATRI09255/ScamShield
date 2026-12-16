'use strict';
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const groq = require('./groq');
const P = require('./prompts');

const ROOT = path.join(__dirname, '..');
const TYPES = ['message', 'url', 'email', 'screenshot'];
const levelOf = s => (s >= 55 ? 'High' : s >= 25 ? 'Medium' : 'Low');
const str = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n) : '');
const fail = (res, status, code, message) => res.status(status).json({ error: { code, message } });

/** Parse + sanitise the model's JSON so the frontend can trust the shape. */
function normalise(raw) {
  let j;
  try { j = JSON.parse(raw.replace(/^```(?:json)?|```$/g, '').trim()); }
  catch (e) { const m = raw.match(/\{[\s\S]*\}/); try { j = m && JSON.parse(m[0]); } catch (e2) { j = null; } }
  if (!j || typeof j !== 'object') throw new groq.AIError('bad_output', 'The AI returned output in an unexpected format.', 502);
  let score = Math.round(Number(j.risk_score));
  if (!Number.isFinite(score)) throw new groq.AIError('bad_output', 'The AI did not return a valid risk score.', 502);
  score = Math.max(0, Math.min(100, score));
  const list = (a, n, m) => (Array.isArray(a) ? a : []).map(x => str(x, m)).filter(Boolean).slice(0, n);
  return {
    score, level: levelOf(score),
    category: P.CATEGORIES.includes(j.category) ? j.category : 'Unclear / Other',
    confidence: ['low', 'medium', 'high'].includes(j.confidence) ? j.confidence : 'low',
    indicators: (Array.isArray(j.indicators) ? j.indicators : []).slice(0, 8)
      .map(i => ({ name: str(i && i.name, 100), why: str(i && (i.explanation || i.why), 300) })).filter(i => i.name),
    explanation: str(j.explanation, 900),
    actions: list(j.recommended_actions, 6, 220),
    uncertainty: str(j.uncertainty, 400) || 'This is an automated estimate and can be wrong.',
  };
}

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) || 1 : false);
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(express.json({ limit: '64kb' }));
  const limiter = (env, def, label) => rateLimit({ windowMs: 60000, limit: Number(process.env[env]) || def, standardHeaders: true, legacyHeaders: false,
    handler: (req, res) => fail(res, 429, 'rate_limited', `Too many ${label} requests. Please wait a minute and try again.`) });

  app.get('/api/health', (req, res) => res.json({ ok: true, aiConfigured: groq.isConfigured(), model: groq.isConfigured() ? groq.cfg().model : null }));

  app.post('/api/analyze', limiter('ANALYZE_RATE_LIMIT_PER_MIN', 15, 'analysis'), async (req, res) => {
    const type = req.body && req.body.type;
    const text = str(req.body && req.body.text, 20001);
    if (!TYPES.includes(type)) return fail(res, 400, 'bad_request', 'Unknown analysis type.');
    if (text.length < (type === 'url' ? 4 : 10)) return fail(res, 400, 'bad_request', 'Content is too short to analyse.');
    if (text.length > 20000) return fail(res, 400, 'bad_request', 'Content is too long (max 20,000 characters).');
    if (type === 'url' && (/\s/.test(text) || text.length > 2048)) return fail(res, 400, 'bad_request', 'Enter a single link without spaces (max 2048 characters).');
    if (!groq.isConfigured()) return fail(res, 503, 'ai_not_configured', 'AI analysis is not configured on the server.');
    try {
      const { text: out, model } = await groq.chat({
        json: true, temperature: 0.2, maxTokens: 1800,
        messages: [{ role: 'system', content: P.analyzeSystem }, { role: 'user', content: P.analyzeUser(type, text.slice(0, 6000)) }],
      });
      res.json({ ...normalise(out), model, generatedBy: 'ai', urlVerified: false });
    } catch (e) {
      if (!(e instanceof groq.AIError)) { console.error('[analyze]', e); e = new groq.AIError('internal', 'Unexpected server error.', 500); }
      console.warn('[analyze]', e.code);
      fail(res, e.status || 500, e.code, e.message);
    }
  });

  app.post('/api/roleplay', limiter('ROLEPLAY_RATE_LIMIT_PER_MIN', 60, 'roleplay'), async (req, res) => {
    const mode = req.body && req.body.mode;
    const msgs = req.body && req.body.messages;
    if (!P.roleplay[mode]) return fail(res, 400, 'bad_request', 'Unknown roleplay mode.');
    if (!Array.isArray(msgs) || !msgs.length || msgs.length > 40) return fail(res, 400, 'bad_request', 'Invalid conversation.');
    const clean = msgs.slice(-20).map(m => ({ role: m && m.role === 'assistant' ? 'assistant' : m && m.role === 'user' ? 'user' : null, content: str(m && m.content, 1000) }))
      .filter(m => m.role && m.content);
    if (!clean.length) return fail(res, 400, 'bad_request', 'Invalid conversation.');
    if (!groq.isConfigured()) return fail(res, 503, 'ai_not_configured', 'AI roleplay is not configured on the server.');
    try {
      const { text } = await groq.chat({ temperature: 0.8, maxTokens: 600, messages: [{ role: 'system', content: P.roleplay[mode] + P.roleplayGuard }, ...clean] });
      res.json({ reply: text.trim().slice(0, 800) });
    } catch (e) {
      if (!(e instanceof groq.AIError)) { console.error('[roleplay]', e); e = new groq.AIError('internal', 'Unexpected server error.', 500); }
      fail(res, e.status || 500, e.code, e.message);
    }
  });

  app.all('/api/*', (req, res) => fail(res, 404, 'not_found', 'Unknown API endpoint.'));

  // Static frontend: whitelist only public folders. server/, tests/, .env, package.json are never served.
  app.get('/', (req, res) => res.sendFile(path.join(ROOT, 'index.html')));
  ['css', 'js', 'data', 'assets', 'pages'].forEach(d => app.use('/' + d, express.static(path.join(ROOT, d), { dotfiles: 'deny' })));
  app.get('/index.html', (req, res) => res.sendFile(path.join(ROOT, 'index.html')));

  app.use((err, req, res, next) => {
    if (err && err.type === 'entity.too.large') return fail(res, 413, 'too_large', 'Request is too large.');
    if (err && err.type === 'entity.parse.failed') return fail(res, 400, 'bad_request', 'Invalid JSON body.');
    console.error(err); fail(res, 500, 'internal', 'Unexpected server error.');
  });
  return app;
}
module.exports = { createApp, normalise };
