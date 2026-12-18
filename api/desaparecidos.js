// Função da Vercel: /api/desaparecidos
// Para cada canal da Twitch de participantes.js, procura a última live com
// "Fronteira" (ou parecido: sem acento, maiúscula, erro de digitação) no título.
// Se não teve nenhuma nos últimos 7 dias, o participante fica "desaparecido".
//
// Resposta: { atualizado, dias, canais: { login: { desaparecido, ultima } } }
//   ultima = data da última live de Fronteira encontrada (ou null)
// Canal que não deu para consultar não aparece na resposta (o site não marca nada).
//
// Fonte: API oficial da Twitch (precisa de TWITCH_CLIENT_ID e TWITCH_CLIENT_SECRET
// nas variáveis de ambiente da Vercel). Olha a live atual e os vídeos salvos (VODs)
// de cada canal. Sem as chaves, responde erro e o site simplesmente não mostra selos.

import { readFileSync } from "node:fs";

const DIAS = 7;
const JANELA = DIAS * 24 * 60 * 60 * 1000;
const RESULTADO_VALE = 30 * 60 * 1000; // consulta a Twitch no máximo a cada 30 min

let CANAIS = [];
try {
  const txt = readFileSync(new URL("../participantes.js", import.meta.url), "utf8");
  CANAIS = [...new Set([...txt.matchAll(/\btwitch:\s*"([a-z0-9_]{2,25})"/gi)].map((m) => m[1].toLowerCase()))].sort();
} catch (e) {}

// ---------- "Fronteira" no título, tolerando variações ----------
const normaliza = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function distancia(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

// "FRONTEIRA", "Fronteíra", "#fronteira", "frontera", "fronteria", "Fronteiras"...
export function ehFronteira(titulo) {
  const t = normaliza(titulo);
  if (t.includes("fronteir") || t.includes("frontera")) return true;
  return t.split(/[^a-z0-9]+/).some((p) => p.length >= 7 && p.length <= 11 && distancia(p, "fronteira") <= 2);
}

// lista de { titulo, quando } -> data (ms) da live de Fronteira mais recente, ou null
function ultimaFronteira(lives) {
  let melhor = null;
  for (const l of lives) {
    const t = Date.parse(l.quando);
    if (l.titulo && Number.isFinite(t) && ehFronteira(l.titulo) && (melhor === null || t > melhor)) melhor = t;
  }
  return melhor;
}

// ---------- API oficial da Twitch ----------
async function viaHelix(users, id, secret) {
  const tk = await fetch(
    `https://id.twitch.tv/oauth2/token?client_id=${id}&client_secret=${secret}&grant_type=client_credentials`,
    { method: "POST" }
  ).then((r) => r.json());
  const headers = { "Client-Id": id, Authorization: `Bearer ${tk.access_token}` };
  const q = users.map((u) => `login=${encodeURIComponent(u)}`).join("&");
  const q2 = users.map((u) => `user_login=${encodeURIComponent(u)}`).join("&");
  const [us, ss] = await Promise.all([
    fetch(`https://api.twitch.tv/helix/users?${q}`, { headers }).then((r) => r.json()),
    fetch(`https://api.twitch.tv/helix/streams?${q2}`, { headers }).then((r) => r.json()),
  ]);
  const out = {};
  await Promise.all(
    (us.data || []).map(async (u) => {
      const lives = [];
      const s = (ss.data || []).find((x) => x.user_id === u.id);
      if (s) lives.push({ titulo: s.title, quando: s.started_at });
      const v = await fetch(`https://api.twitch.tv/helix/videos?user_id=${u.id}&type=archive&first=30`, { headers })
        .then((r) => r.json())
        .catch(() => ({}));
      if (!Array.isArray(v.data)) return; // não deu para ler os vídeos: não marca nada
      for (const x of v.data) lives.push({ titulo: x.title, quando: x.created_at });
      out[u.login] = ultimaFronteira(lives);
    })
  );
  return out;
}

let ultimoResultado = null; // { dados, quando }

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (ultimoResultado && Date.now() - ultimoResultado.quando < RESULTADO_VALE) {
    res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=86400");
    return res.status(200).send(JSON.stringify(ultimoResultado.dados));
  }

  const { TWITCH_CLIENT_ID: id, TWITCH_CLIENT_SECRET: secret } = process.env;
  if (!id || !secret) {
    res.setHeader("Cache-Control", "s-maxage=600");
    return res.status(503).send(JSON.stringify({ erro: "faltam TWITCH_CLIENT_ID e TWITCH_CLIENT_SECRET na Vercel" }));
  }
  let datas = null;
  try { datas = await viaHelix(CANAIS, id, secret); } catch (e) {}
  if (!datas) {
    res.setHeader("Cache-Control", "s-maxage=300");
    return res.status(502).send(JSON.stringify({ erro: "falha ao consultar a Twitch" }));
  }

  const agora = Date.now();
  const canais = {};
  for (const [u, t] of Object.entries(datas)) {
    canais[u] = { desaparecido: t === null || agora - t > JANELA, ultima: t === null ? null : new Date(t).toISOString() };
  }
  const dados = { atualizado: new Date(agora).toISOString(), dias: DIAS, canais };
  ultimoResultado = { dados, quando: agora };
  res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=86400");
  return res.status(200).send(JSON.stringify(dados));
}
