'use strict';
/* Minimal Groq (OpenAI-compatible) client. The API key only ever lives in server env vars. */
class AIError extends Error {
  constructor(code, message, status) { super(message); this.code = code; this.status = status; }
}
const cfg = () => ({
  key: process.env.GROQ_API_KEY || '',
  model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
  base: (process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1').replace(/\/$/, ''),
  timeout: Math.max(1000, Number(process.env.AI_TIMEOUT_MS) || 20000),
});
const isConfigured = () => !!cfg().key;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function chat({ messages, json = false, temperature = 0.2, maxTokens = 1500 }) {
  const c = cfg();
  if (!c.key) throw new AIError('ai_not_configured', 'AI analysis is not configured on the server.', 503);
  const body = { model: c.model, messages, temperature, max_completion_tokens: maxTokens };
  if (json) body.response_format = { type: 'json_object' };
  if (/^openai\/gpt-oss/.test(c.model)) body.reasoning_effort = 'low';
  const deadline = new AbortController();
  const timer = setTimeout(() => deadline.abort(), c.timeout);   // one budget for all attempts
  try {
    let lastErr;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(c.base + '/chat/completions', {
          method: 'POST', signal: deadline.signal,
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + c.key },
          body: JSON.stringify(body),
        });
        if (res.ok) {
          const data = await res.json().catch(() => null);
          const text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
          if (!text) throw new AIError('bad_output', 'The AI service returned an empty response.', 502);
          return { text, model: c.model };
        }
        const retryable = res.status === 429 || res.status >= 500;
        lastErr = res.status === 401 || res.status === 403
          ? new AIError('ai_auth', 'The AI service rejected the server credentials. The administrator must check GROQ_API_KEY.', 502)
          : res.status === 404 || res.status === 400
            ? new AIError('ai_model', 'The AI service rejected the request (model may be unavailable). The administrator should check GROQ_MODEL.', 502)
            : res.status === 429
              ? new AIError('ai_busy', 'The AI service is busy or rate-limited. Please try again shortly.', 503)
              : new AIError('ai_upstream', 'The AI service had an error (' + res.status + ').', 502);
        if (!retryable) throw lastErr;
        await sleep(500);
      } catch (e) {
        if (e instanceof AIError && !['ai_busy', 'ai_upstream'].includes(e.code)) throw e;
        if (e.name === 'AbortError') throw new AIError('ai_timeout', 'The AI service took too long to respond.', 504);
        lastErr = e instanceof AIError ? e : new AIError('ai_unreachable', 'Could not reach the AI service.', 502);
      }
    }
    throw lastErr;
  } finally { clearTimeout(timer); }
}
module.exports = { chat, isConfigured, cfg, AIError };
