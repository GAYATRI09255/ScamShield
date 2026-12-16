/* Frontend config. NO secrets belong here: the Groq key lives only in server-side .env */
const API_BASE = "";   // same-origin Express backend (/api/...)

/** POST JSON to the backend with a timeout. Throws Error with a user-friendly message. */
async function apiPost(path, body, timeoutMs = 30000) {
  if (location.protocol === "file:") throw new Error("Backend not reachable: start the server (npm start) and open http://localhost:3000");
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(API_BASE + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal });
    const data = await res.json().catch(() => null);
    if (!res.ok) { const e = new Error((data && data.error && data.error.message) || "Server error (" + res.status + ")"); e.code = data && data.error && data.error.code; throw e; }
    return data;
  } catch (e) {
    if (e.name === "AbortError") throw new Error("The request timed out.");
    if (e instanceof TypeError) throw new Error("Could not reach the ScamShield server.");
    throw e;
  } finally { clearTimeout(t); }
}
