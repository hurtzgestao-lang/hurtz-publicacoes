// Contatos do quiz /raio-x-felipe-farias/. Repassa para o projeto Pages raio-x-felipe-farias,
// que grava no banco e na planilha do cliente. Não guarda segredo aqui.
const DESTINO = "https://raio-x-felipe-farias.pages.dev/api/lead";

export async function onRequestPost({ request }) {
  const origem = request.headers.get("Origin");
  if (origem && new URL(origem).host !== new URL(request.url).host) return Response.json({ ok: false, erro: "origem" }, { status: 403 });
  const corpo = await request.text();
  if (corpo.length > 6000) return Response.json({ ok: false, erro: "tamanho" }, { status: 413 });
  try {
    const resp = await fetch(DESTINO, { method: "POST", headers: { "Content-Type": "application/json" }, body: corpo });
    return new Response(resp.body, { status: resp.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  } catch (e) {
    return Response.json({ ok: false, erro: "destino" }, { status: 502 }); // a página tenta de novo
  }
}
