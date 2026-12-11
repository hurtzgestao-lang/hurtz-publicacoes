// API de Conversões da Meta para as LPs de consórcio (/c1m/ e /c80/).
// Segredos no projeto Pages: META_CONSORCIO_PIXEL_ID e META_CONSORCIO_CAPI_TOKEN.
const ALLOWED = new Set(["PageView", "ViewContent", "Lead", "LeadSemPerfil"]);
const enc = new TextEncoder();
async function sha(v) {
  if (!v) return undefined;
  const d = await crypto.subtle.digest("SHA-256", enc.encode(String(v).trim().toLowerCase()));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });

export async function onRequestPost({ request, env }) {
  const pixel = env.META_CONSORCIO_PIXEL_ID, token = env.META_CONSORCIO_CAPI_TOKEN;
  if (!pixel || !token) return json({ ok: false, error: "not_configured" }, 503);
  let b;
  try { b = await request.json(); } catch { return json({ ok: false }, 400); }
  if (!ALLOWED.has(b.event_name) || typeof b.event_id !== "string" || b.event_id.length > 64) return json({ ok: false }, 400);
  const url = String(b.event_source_url || "");
  if (!/^https:\/\/(pages\.hurtzcompany\.com\.br|hurtz-publicacoes\.pages\.dev)\//.test(url)) return json({ ok: false }, 400);
  const u = b.user || {};
  const phone = String(u.ph || "").replace(/\D/g, "");
  const user_data = {
    client_ip_address: request.headers.get("CF-Connecting-IP") || undefined,
    client_user_agent: request.headers.get("User-Agent") || undefined,
    fbp: b.fbp || undefined,
    fbc: b.fbc || undefined,
    ph: phone ? [await sha(phone)] : undefined,
    fn: u.fn ? [await sha(u.fn)] : undefined,
    ln: u.ln ? [await sha(u.ln)] : undefined,
    external_id: u.external_id ? [await sha(u.external_id)] : undefined,
    country: [await sha("br")],
  };
  const custom = {};
  for (const [k, v] of Object.entries(b.custom_data || {})) if (typeof v === "string" && k.length < 40) custom[k] = v.slice(0, 200);
  const body = {
    data: [{ event_name: b.event_name, event_time: Math.floor(Date.now() / 1000), event_id: b.event_id, action_source: "website", event_source_url: url.slice(0, 1000), user_data, custom_data: custom }],
    ...(env.META_CONSORCIO_TEST_CODE ? { test_event_code: env.META_CONSORCIO_TEST_CODE } : {}),
  };
  const r = await fetch(`https://graph.facebook.com/v21.0/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  return json({ ok: r.ok }, r.ok ? 200 : 502);
}
