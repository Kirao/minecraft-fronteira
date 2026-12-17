(function () {
  const lista = window.PARTICIPANTES || [];
  const grade = document.getElementById("grade");
  const contagem = document.getElementById("contagem");
  const busca = document.getElementById("busca");
  // último status guardado no aparelho: a página já abre mostrando quem está ao vivo
  // (vale 10 min) enquanto a consulta nova chega
  const guardaStatus = (s) => { try { localStorage.setItem("fronteira-status", JSON.stringify({ s, t: Date.now() })); } catch (e) {} };
  const statusGuardado = () => {
    try { const g = JSON.parse(localStorage.getItem("fronteira-status")); if (g && Date.now() - g.t < 600000) return g.s; } catch (e) {}
    return null;
  };
  let status = statusGuardado() || {}; // { usuario: { avatar, live } }
  let carregou = !!statusGuardado();
  let soLive = false;
  const btnLive = document.getElementById("so-live");
  btnLive?.addEventListener("click", () => {
    soLive = !soLive;
    btnLive.classList.toggle("ativo", soLive);
    btnLive.setAttribute("aria-pressed", soLive);
    render();
  });

  const ICONES = {
    twitch: "fa-brands fa-twitch",
    youtube: "fa-brands fa-youtube",
    kick: "fa-brands fa-kickstarter-k",
    tiktok: "fa-brands fa-tiktok",
    instagram: "fa-brands fa-instagram",
    x: "fa-brands fa-x-twitter",
    discord: "fa-brands fa-discord",
  };
  const NOMES = { twitch: "Twitch", youtube: "YouTube", kick: "Kick", tiktok: "TikTok", instagram: "Instagram", x: "X", discord: "Discord" };

  const AVATAR_PADRAO =
    "data:image/svg+xml;utf8," +
    encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="#6b4a2b"/><rect y="0" width="8" height="2" fill="#3b2a1a"/><rect x="1" y="3" width="2" height="1" fill="#fff"/><rect x="5" y="3" width="2" height="1" fill="#fff"/><rect x="2" y="3" width="1" height="1" fill="#3a5fcd"/><rect x="5" y="3" width="1" height="1" fill="#3a5fcd"/><rect x="2" y="5" width="4" height="1" fill="#3b2a1a"/></svg>');

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const user = (p) => (p.twitch || "").trim().toLowerCase();
  const aoVivo = (p) => !!status[user(p)]?.live;

  // ---------- desaparecidos (automático pela Twitch: /api/desaparecidos) ----------
  // true/false no participantes.js manda; senão vale a checagem automática
  let sumidos = {};
  try { const g = JSON.parse(localStorage.getItem("fronteira-sumidos")); if (g && Date.now() - g.t < 6 * 3600000) sumidos = g.s; } catch (e) {}
  const sumiu = (p) => (typeof p.desaparecido === "boolean" ? p.desaparecido : !!sumidos[user(p)]?.desaparecido);
  function textoSumiu(p) {
    const info = sumidos[user(p)];
    if (typeof p.desaparecido === "boolean" || !info) return "Sumiu do mapa! Faz um tempinho que não loga no servidor... se alguém achar, avisa a guilda 👀";
    if (!info.ultima) return "Sumiu do mapa! Nenhuma live de Fronteira recente na Twitch... se alguém achar, avisa a guilda 👀";
    const dias = Math.floor((Date.now() - Date.parse(info.ultima)) / 86400000);
    return `Sumiu do mapa! Última live de Fronteira foi há ${dias} dias... se alguém achar, avisa a guilda 👀`;
  }
  fetch("/api/desaparecidos")
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d?.canais) return;
      sumidos = d.canais;
      try { localStorage.setItem("fronteira-sumidos", JSON.stringify({ s: sumidos, t: Date.now() })); } catch (e) {}
      render();
    })
    .catch(() => {});

  function card(p) {
    const u = user(p);
    const live = aoVivo(p);
    const avatar = p.foto || status[u]?.avatar || AVATAR_PADRAO;

    // capa: arte própria (campo "capa") ou a foto em círculo sobre um fundo desfocado
    const capa = p.capa
      ? `<img class="foto arte" src="${esc(p.capa)}" alt="${esc(p.personagem || p.nome)}" loading="lazy" />`
      : `<img class="blur" src="${esc(avatar)}" alt="" aria-hidden="true" />
         <img class="foto avatar" src="${esc(avatar)}" alt="Foto de ${esc(p.nome)}" onerror="this.src='${AVATAR_PADRAO}'" />`;

    const vendo = status[u]?.viewers;
    const selo = live
      ? `<a class="selo-live" href="multistream.html?c=${u}" title="Assistir aqui no site"><img src="ui/aovivo_gema.webp" alt="Ao vivo" width="385" height="125" />${
          typeof vendo === "number" ? `<span class="vendo"><i class="fa-solid fa-eye"></i> ${vendo.toLocaleString("pt-BR")}</span>` : ""
        }</a>`
      : "";

    // "youtube2", "twitch2"... usam o mesmo ícone da rede
    const redes = Object.entries(p.redes || {})
      .map(([k, v]) => [k.replace(/\d+$/, ""), v])
      .filter(([k, v]) => ICONES[k] && v)
      .map(([k, v]) => `<a class="${k}" href="${esc(v)}" target="_blank" rel="noopener" title="${NOMES[k]}${k === "twitch" && live ? " (ao vivo)" : ""}" aria-label="${NOMES[k]} de ${esc(p.nome)}"><i class="${ICONES[k]}"></i></a>`)
      .join("");

    return `
      <article class="card ${live ? "live" : ""} ${p.morto ? "card-morto" : ""}">
        ${selo}
        ${p.morto ? `<div class="morto" tabindex="0"><span class="faixa-morto"><i class="fa-solid fa-skull"></i> MORTO</span><span class="faixa-ban"><i class="fa-solid fa-ban"></i> BANIDO PERMANENTE</span><span class="balao-des">Morreu e foi banido permanentemente do servidor. Descanse em paz, ${esc(p.personagem || p.nome)} 🪦</span></div>` : ""}
        ${sumiu(p) && !live && !p.morto ? `<div class="desaparecido" tabindex="0"><img src="ui/desaparecido.webp" alt="Desaparecido" /><span class="balao-des">${esc(textoSumiu(p))}</span></div>` : ""}
        <div class="capa">${capa}</div>
        <h3 class="nome">${esc(p.personagem || p.nome)}</h3>
        ${p.personagem && p.personagem.toLowerCase() !== p.nome.toLowerCase() ? `<p class="criador">${esc(p.nome)}</p>` : ""}
        <div class="redes">${redes}</div>
      </article>`;
  }

  let ultimoHtml = null;
  function render() {
    const termo = (busca?.value || "").trim().toLowerCase();
    const ordenada = [...lista]
      .filter((p) => !termo || [p.nome, p.personagem || "", user(p)].some((t) => t.toLowerCase().includes(termo)))
      .filter((p) => !soLive || aoVivo(p))
      .sort((a, b) => (a.personagem || a.nome).localeCompare(b.personagem || b.nome, "pt-BR", { sensitivity: "base" }));

    const html = ordenada.length
      ? ordenada.map(card).join("")
      : `<p class="vazio">${soLive ? (carregou ? "Ninguém da série está ao vivo agora." : "Verificando quem está ao vivo...") : termo ? "Nenhum criador encontrado." : "Nenhum criador cadastrado ainda."}</p>`;
    // só redesenha a grade se algo mudou (recriar os 26 cards a cada minuto dava uma travadinha)
    if (html !== ultimoHtml) { grade.innerHTML = html; ultimoHtml = html; }

    const vivos = lista.filter(aoVivo).length;
    // soma de quem está assistindo as lives da série (cada canal conta uma vez)
    const assistindo = [...new Set(lista.filter(aoVivo).map(user))].reduce((s, u) => s + (status[u]?.viewers || 0), 0);
    contagem.innerHTML = carregou
      ? `${lista.length} criadores · <b>${vivos} ao vivo agora</b>${
          assistindo ? ` · <span class="assistindo"><i class="fa-solid fa-eye"></i> <b>${assistindo.toLocaleString("pt-BR")}</b> ${assistindo === 1 ? "pessoa vendo" : "pessoas vendo"} Fronteira</span>` : ""
        }`
      : `${lista.length} criadores · <i class="fa-solid fa-spinner fa-spin"></i> verificando quem está ao vivo...`;
  }

  // consulta direta (quando a função /api não existe, ex.: abrindo o arquivo no PC)
  async function direto(users) {
    const out = {};
    const fila = [...users];
    const EH_TEMPO = /\d+\s+(second|minute|hour|day)s?/i;
    async function trabalhador() {
      while (fila.length) {
        const u = fila.shift();
        const uptime = await fetch(`https://decapi.me/twitch/uptime/${u}`).then((r) => (r.ok ? r.text() : "")).catch(() => "");
        // resposta estranha/erro: mantém o que já sabíamos em vez de marcar como offline
        if (/offline/i.test(uptime)) out[u] = { avatar: null, live: false };
        else if (EH_TEMPO.test(uptime)) out[u] = { avatar: null, live: true };
        else out[u] = status[u] || { avatar: null, live: false };
      }
    }
    await Promise.all(Array.from({ length: 4 }, trabalhador));
    return out;
  }

  async function atualizar(forcar = false) {
    const users = [...new Set(lista.map(user).filter(Boolean))];
    if (!users.length) return render();
    const pede = () =>
      fetch("/api/twitch" + (forcar ? `?fresh=${Math.floor(Date.now() / 20000)}` : ""), forcar ? { cache: "no-store" } : {}).then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      });
    try {
      // se falhar, tenta de novo 1x depois de 2s antes de ir para o plano B
      status = await pede().catch(() => new Promise((ok) => setTimeout(ok, 2000)).then(pede));
      guardaStatus(status);
      carregou = true;
    } catch (e) {
      try { status = await direto(users); carregou = true; } catch (e2) {}
    }
    render();
  }

  busca?.addEventListener("input", render);

  render();
  atualizar();
  // só atualiza sozinho com a aba visível; ao voltar pra aba, atualiza se já passou 1 min
  let ultimaVez = Date.now();
  setInterval(() => { if (!document.hidden) { ultimaVez = Date.now(); atualizar(); } }, 60000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && Date.now() - ultimaVez > 60000) { ultimaVez = Date.now(); atualizar(); }
  });

  // pop-up de aviso (some sozinho)
  function toast(sub) {
    document.querySelector(".toast")?.remove();
    const t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    t.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i><div><b>Informações atualizadas!</b><span>${sub}</span></div>`;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add("on"));
    setTimeout(() => { t.classList.remove("on"); setTimeout(() => t.remove(), 400); }, 3500);
  }

  // botão "Atualizar": faz uma checagem nova agora, sem cache
  const btnAtt = document.getElementById("atualizar");
  btnAtt?.addEventListener("click", async () => {
    if (btnAtt.disabled) return;
    btnAtt.disabled = true;
    btnAtt.classList.add("girando");
    await atualizar(true);
    btnAtt.classList.remove("girando");
    const n = lista.filter(aoVivo).length;
    toast(n ? `${n} ${n === 1 ? "criador está" : "criadores estão"} ao vivo agora` : "Ninguém da série está ao vivo agora");
    setTimeout(() => (btnAtt.disabled = false), 5000); // evita cliques seguidos
  });
})();
