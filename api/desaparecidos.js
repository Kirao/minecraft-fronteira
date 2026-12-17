// Função da Vercel: /api/desaparecidos
// Para cada canal da Twitch de participantes.js, procura a última live com
// "Fronteira" (ou parecido: sem acento, maiúscula, erro de digitação) no título.
// Se não teve nenhuma nos últimos 7 dias, o participante fica "desaparecido".
//
// Resposta: { atualizado, dias, canais: { login: { desaparecido, ultima } } }
//   ultima = data da última live de Fronteira encontrada (ou null)
// Canal que não deu para consultar não aparece na resposta (o site não marca nada).
//
// Fonte: o GraphQL público da Twitch (o mesmo que o twitch.tv usa), que mostra a
// última transmissão e os vídeos salvos. Se ele falhar e TWITCH_CLIENT_ID /
// TWITCH_CLIENT_SECRET estiverem na Vercel, usa a API oficial (só vê vídeos salvos).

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

// ---------- GraphQL público da Twitch ----------
const GQL_ID = "kimne78kx3ncx6brgo4mv5wki5h1ko";

async function viaGql(users) {
  const out = {};
  // vários canais por pedido (apelidos u0, u1...)
  for (let i = 0; i < users.length; i += 10) {
    const lote = users.slice(i, i + 10);
    const campos = lote
      .map(
        (u, k) =>
          `u${k}: user(login: "${u}") { login stream { title createdAt } lastBroadcast { title startedAt } ` +
          `videos(first: 30, type: ARCHIVE, sort: TIME) { edges { node { title createdAt } } } }`
      )
      .join(" ");
    const r = await fetch("https://gql.twitch.tv/gql", {
      method: "POST",
      headers: { "Client-Id": GQL_ID, "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ query: `query { ${campos} }` }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error("gql " + r.status);
    const j = await r.json();
    if (!j.data) throw new Error("gql sem dados");
    lote.forEach((u, k) => {
      const d = j.data[`u${k}`];
      if (!d) return; // canal não existe / erro: não marca
      const lives = [];
      if (d.stream) lives.push({ titulo: d.stream.title, quando: d.stream.createdAt });
      if (d.lastBroadcast) lives.push({ titulo: d.lastBroadcast.title, quando: d.lastBroadcast.startedAt });
      for (const e of d.videos?.edges || []) lives.push({ titulo: e.node?.title, quando: e.node?.createdAt });
      out[u] = ultimaFronteira(lives);
    });
  }
  return out;
}

// ---------- API oficial (reserva) ----------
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
      for (const x of v.data || []) lives.push({ titulo: x.title, quando: x.created_at });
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

  let datas = null;
  try {
    datas = await viaGql(CANAIS);
  } catch (e) {
    const { TWITCH_CLIENT_ID: id, TWITCH_CLIENT_SECRET: secret } = process.env;
    if (id && secret) {
      try { datas = await viaHelix(CANAIS, id, secret); } catch (e2) {}
    }
  }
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
