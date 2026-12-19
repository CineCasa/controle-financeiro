import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import webpush from "npm:web-push@3.6.7";

// Envia os avisos de vencimento por notificação no celular. Chamada todo dia pelo agendador do banco (pg_cron).
const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: cfgRows } = await sb.from("config_interna").select("chave,valor");
  const C: Record<string, string> = Object.fromEntries((cfgRows ?? []).map((r) => [r.chave, r.valor]));
  if (!C.cron_token || req.headers.get("x-cron") !== C.cron_token) return new Response("negado", { status: 401 });

  webpush.setVapidDetails(C.vapid_assunto, C.vapid_publica, C.vapid_privada);
  const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  const { data: subs } = await sb.from("push_inscricoes").select("user_id,endpoint,p256dh,auth");
  const porUsuario = new Map<string, typeof subs>();
  for (const s of subs ?? []) porUsuario.set(s.user_id, [...(porUsuario.get(s.user_id) ?? []), s]);

  let enviados = 0, removidos = 0, usuarios = 0;
  for (const [uid, lista] of porUsuario) {
    const { data: docs } = await sb.from("documentos").select("id,data").eq("user_id", uid);
    const cfg = docs?.find((d) => d.id === "cfg")?.data ?? {};
    const av = { on: true, dias: [10, 5, 2, 0], vencidas: true, ...(cfg.avisos ?? {}) };
    if (!av.on) continue;
    const itens: { c: string; v: number; q: number }[] = [];
    for (const d of docs ?? []) {
      if (!/^m_/.test(d.id)) continue;
      for (const x of d.data?.items ?? []) {
        if (x.t !== "Despesa" || x.s === "Pago") continue;
        const q = Math.round((Date.parse(x.d) - Date.parse(hoje)) / 864e5);
        if (av.dias.includes(q) || (av.vencidas && q < 0 && q >= -3)) itens.push({ c: x.c, v: x.p ?? x.v, q });
      }
    }
    if (!itens.length) continue;
    usuarios++;
    itens.sort((a, b) => a.q - b.q);
    const quando = (q: number) => q < 0 ? `venceu há ${-q} dia${q < -1 ? "s" : ""}` : q === 0 ? "vence hoje" : `vence em ${q} dia${q > 1 ? "s" : ""}`;
    const texto = itens.slice(0, 3).map((i) => `${i.c}: ${brl(i.v)} (${quando(i.q)})`).join("\n") + (itens.length > 3 ? `\ne mais ${itens.length - 3}` : "");
    const payload = JSON.stringify({ titulo: itens.length > 1 ? `${itens.length} contas a vencer` : "Conta a vencer", texto });
    for (const s of lista!) {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload);
        enviados++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) {
          await sb.from("push_inscricoes").delete().eq("user_id", uid).eq("endpoint", s.endpoint);
          removidos++;
        }
      }
    }
  }
  return Response.json({ ok: true, usuarios, enviados, removidos });
});
