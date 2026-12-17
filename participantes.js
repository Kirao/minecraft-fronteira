// =====================================================================
//  LISTA DE CRIADORES — edite só este arquivo para mudar o site.
//
//  nome:    nome que aparece no card
//  twitch:  usuário da Twitch (o que vem depois de twitch.tv/).
//           O status "ao vivo" vem daqui (e a foto, se não tiver "foto").
//  foto:    (opcional) foto no lugar da da Twitch: coloque o arquivo em fotos/ ou use um link
//  personagem: (opcional) nome do personagem na série; aparece em destaque no card
//  capa:    (opcional) arte do personagem que preenche o topo do card (pasta personagens/)
//  desaparecido: AUTOMÁTICO pela Twitch: quem não fez live com "Fronteira" no título
//           nos últimos 7 dias ganha o selo DESAPARECIDO sozinho.
//           true = força o selo sempre (ex.: quem não tem Twitch) / false = nunca mostra
//  morto:   (opcional) true = personagem morreu e foi banido permanentemente do server
//  redes:   links das redes sociais. Apague as linhas que a pessoa não tem.
//           Redes aceitas: twitch, youtube, kick, tiktok, instagram, x, discord
//           Para dois canais da mesma rede, use um número: youtube, youtube2...
// =====================================================================

window.PARTICIPANTES = [
  {
    nome: "Biox",
    personagem: "Bioxs",
    capa: "personagens/biox.webp",
    twitch: "bioxs",
    foto: "fotos/biox.jpg",
    redes: {
      twitch: "https://www.twitch.tv/bioxs",
      youtube: "https://www.youtube.com/bioxs",
      tiktok: "https://www.tiktok.com/@ibioxs",
      discord: "https://discord.gg/V6wm3k7HyU",
    },
  },
  {
    nome: "Mamão",
    personagem: "Mamão",
    capa: "personagens/mamao.webp",
    twitch: "mamao170",
    foto: "fotos/mamao.jpg",
    redes: {
      twitch: "https://www.twitch.tv/mamao170",
      youtube: "https://youtube.com/@MamaoOficial",
      instagram: "https://www.instagram.com/mamao170",
    },
  },
  {
    nome: "oiRosa",
    personagem: "Rosa",
    capa: "personagens/oirosa.webp",
    twitch: "oirosa",
    foto: "fotos/oirosa.jpg",
    redes: {
      twitch: "https://www.twitch.tv/oirosa",
      youtube: "https://www.youtube.com/@oiRosaTv",
      youtube2: "https://www.youtube.com/@RosaTv_Games",
    },
  },
  {
    nome: "Anibut",
    twitch: "anibut",
    foto: "fotos/anibut.jpg",
    redes: {
      twitch: "https://www.twitch.tv/anibut",
      youtube: "https://www.youtube.com/@anibut",
    },
  },
  {
    nome: "BrunimNeets",
    personagem: "Bruninho",
    capa: "personagens/brunimneets.webp",
    twitch: "brunimneets",
    foto: "fotos/brunimneets.jpg",
    redes: {
      twitch: "https://www.twitch.tv/brunimneets",
      youtube: "https://www.youtube.com/@BrunimNeets",
    },
  },
  {
    nome: "CarlinDoPlay",
    desaparecido: true,
    personagem: "CarlinDoPlay",
    capa: "personagens/carlindoplay.webp",
    twitch: "",
    foto: "fotos/carlindoplay.jpg",
    redes: {
      youtube: "https://www.youtube.com/@CarlinDoPlay",
    },
  },
  {
    nome: "Dansuri",
    personagem: "Dansuri",
    capa: "personagens/dansuri.webp",
    twitch: "dansurioff",
    foto: "fotos/dansuri.jpg",
    redes: {
      twitch: "https://www.twitch.tv/dansurioff",
      youtube: "https://www.youtube.com/@DansuriOFF",
    },
  },
  {
    nome: "Dejota",
    personagem: "Dejota",
    capa: "personagens/dejota.webp",
    twitch: "dej0ta2",
    foto: "fotos/dejota.png",
    redes: {
      twitch: "https://www.twitch.tv/dej0ta2",
    },
  },
  {
    nome: "DletGamer",
    morto: true,
    personagem: "Dletinho Valey",
    capa: "personagens/dletgamer.webp",
    twitch: "dletgamer",
    foto: "fotos/dletgamer.jpg",
    redes: {
      twitch: "https://www.twitch.tv/dletgamer",
      youtube: "https://www.youtube.com/channel/UCnGWWdmyZ9A3uhEnFvAYEgw",
      instagram: "https://www.instagram.com/dletgamer/",
    },
  },
  {
    nome: "Donepi",
    personagem: "Donepi",
    capa: "personagens/donepi.webp",
    twitch: "donepi",
    foto: "fotos/donepi.jpg",
    redes: {
      twitch: "https://www.twitch.tv/donepi",
      youtube: "https://www.youtube.com/@DonepiStudios",
      instagram: "https://www.instagram.com/donepi/",
    },
  },
  {
    nome: "Elfo",
    personagem: "Meio-Elfo",
    capa: "personagens/elfo.webp",
    twitch: "elfo",
    foto: "fotos/elfo.jpg",
    redes: {
      twitch: "https://www.twitch.tv/elfo",
      youtube: "https://www.youtube.com/channel/UCy6ZlDQr1dKiq_mnqp6Qj1w",
      instagram: "https://www.instagram.com/psico.oscar/",
      tiktok: "https://www.tiktok.com/@meioelfo",
    },
  },
  {
    nome: "EsponjaPerdida",
    personagem: "Esponja",
    capa: "personagens/esponjaperdida.webp",
    twitch: "esponjaperdida",
    foto: "fotos/esponjaperdida.jpg",
    redes: {
      twitch: "https://www.twitch.tv/esponjaperdida",
      youtube: "https://www.youtube.com/@EsponjaPerdida0",
    },
  },
  {
    nome: "Farizaku",
    twitch: "farizaku",
    foto: "fotos/farizaku.jpg",
    redes: {
      twitch: "https://www.twitch.tv/farizaku",
      youtube: "https://www.youtube.com/@Farizaku",
    },
  },
  {
    nome: "ForeverPlayerG",
    personagem: "Forever",
    capa: "personagens/forever.webp",
    twitch: "forever",
    foto: "fotos/forever.jpg",
    redes: {
      twitch: "https://www.twitch.tv/forever",
      youtube: "https://www.youtube.com/@ForeverPlayer",
    },
  },
  {
    nome: "GaloPunk",
    personagem: "Galopunk",
    capa: "personagens/galopunk.webp",
    twitch: "galopunk",
    foto: "fotos/galopunk.jpg",
    redes: {
      twitch: "https://www.twitch.tv/galopunk",
      youtube: "https://www.youtube.com/@galopunktv",
    },
  },
  {
    nome: "Glittertai",
    personagem: "Glittertai",
    capa: "personagens/glittertai.webp",
    twitch: "glittertai",
    foto: "fotos/glittertai.jpg",
    redes: {
      twitch: "https://www.twitch.tv/glittertai",
      youtube: "https://www.youtube.com/@GlitterTai",
    },
  },
  {
    nome: "Graciella Gabriella Florisbella",
    personagem: "Graciella Gabriella Florisbella",
    capa: "personagens/graciella.webp",
    twitch: "",
    redes: {
    },
  },
  {
    nome: "Isabella Bella Annabella",
    personagem: "Isabella Bella Annabella",
    capa: "personagens/isabella.webp",
    twitch: "",
    redes: {
    },
  },
  {
    nome: "Loonely21",
    personagem: "Loonely",
    capa: "personagens/loonely21.webp",
    twitch: "loonely21",
    foto: "fotos/loonely21.jpg",
    redes: {
      twitch: "https://www.twitch.tv/loonely21",
      youtube: "https://www.youtube.com/@Lonely21",
    },
  },
  {
    nome: "LucasG305",
    personagem: "LucasG305",
    capa: "personagens/lucasg305.webp",
    twitch: "olucas305",
    foto: "fotos/lucasg305.jpg",
    redes: {
      twitch: "https://www.twitch.tv/olucas305",
      youtube: "https://www.youtube.com/@LucasG305",
    },
  },
  {
    nome: "Maggo",
    personagem: "Maggo",
    capa: "personagens/maggo.webp",
    twitch: "themaggo",
    foto: "fotos/maggo.jpg",
    redes: {
      twitch: "https://www.twitch.tv/themaggo",
      instagram: "https://www.instagram.com/maggot_builds/",
    },
  },
  {
    nome: "PandaColore",
    personagem: "Panda",
    capa: "personagens/pandacolore.webp",
    twitch: "pandacolore",
    foto: "fotos/pandacolore.jpg",
    redes: {
      twitch: "https://www.twitch.tv/pandacolore",
      youtube: "https://www.youtube.com/PandaColore",
    },
  },
  {
    nome: "Sanziitos",
    personagem: "San",
    capa: "personagens/sanziitos.webp",
    twitch: "sanziitos",
    foto: "fotos/sanziitos.jpg",
    redes: {
      twitch: "https://www.twitch.tv/sanziitos",
      youtube: "https://www.youtube.com/@Sanziitos",
      tiktok: "https://www.tiktok.com/@sanziitos",
    },
  },
  {
    nome: "souajenni",
    personagem: "Jenni",
    capa: "personagens/souajenni.webp",
    twitch: "souajenni",
    foto: "fotos/souajenni.jpg",
    redes: {
      twitch: "https://www.twitch.tv/souajenni",
      youtube: "https://www.youtube.com/@souajenni",
    },
  },
  {
    nome: "Starzinnn",
    personagem: "Starzin",
    capa: "personagens/starzinnn.webp",
    twitch: "starzinnnkk",
    foto: "fotos/starzinnn.jpg",
    redes: {
      twitch: "https://www.twitch.tv/starzinnnkk",
      youtube: "https://www.youtube.com/channel/UCnL9CU-LgVtYmtMNvTNbSVQ",
      instagram: "https://www.instagram.com/starzinnnkk/",
    },
  },
  {
    nome: "Summer",
    personagem: "Summer",
    capa: "personagens/summer.webp",
    twitch: "summeryyy__",
    foto: "fotos/summer.jpg",
    redes: {
      twitch: "https://www.twitch.tv/summeryyy__",
    },
  },
  {
    nome: "Yayah",
    personagem: "Yayah",
    capa: "personagens/yayah.webp",
    twitch: "yayahgatinha",
    foto: "fotos/yayah.jpg",
    redes: {
      twitch: "https://www.twitch.tv/yayahgatinha",
      youtube: "https://www.youtube.com/@swagger2y",
    },
  },
  {
    nome: "Willian",
    personagem: "Willian",
    capa: "personagens/willian.webp",
    twitch: "",
    redes: {
    },
  },
];
