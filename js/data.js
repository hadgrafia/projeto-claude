/* ==========================================================================
   CONTEÚDO DO PORTFÓLIO. Edite só este arquivo para mudar textos e vídeos.
   Depois rode "npm run build" para gerar o site e o arquivo portfolio.html.
   --------------------------------------------------------------------------
   Para cada vídeo:
     id      → o código do Reel no link do Instagram (instagram.com/reel/CODIGO/)
     short   → nome curto (aparece no card)
     format  → "v" = vertical 9:16 (padrão) | "h" = horizontal 16:9
     title   → nome do projeto
     client  → cliente / marca / artista
     year    → ano
     roles   → o que você fez. Use qualquer uma das chaves abaixo (quantas quiser):
               "edicao" | "iluminacao" | "estudio" | "color" | "motion"
               "captacao" | "roteiro" | "audio" | "direcao"
     notes   → observações do projeto (aparecem junto do vídeo)
   ========================================================================== */

export const PROFILE = {
  name: "Giovanna Hadama",
  role: "Editora de Vídeo",
  tagline: "Edição, luz e estúdio para vídeos que prendem nos primeiros 3 segundos.",
  city: "Brasil",
  instagram: "",                             // ← link do seu perfil, ex.: https://www.instagram.com/seu.arroba/ (vazio = esconde o botão)
  email: "hadgrafia.profissional@gmail.com",
  whatsapp: "5511989135902",                 // (11) 98913-5902
  whatsappLabel: "(11) 98913-5902",
  bio: [
    "Sou editora de vídeo especializada em conteúdo vertical para marcas, artistas e criadores. Cuido do vídeo de ponta a ponta: monto a luz, preparo o estúdio, capto quando preciso e entrego a edição final com ritmo, cor e som.",
    "Meu foco é retenção: cortes no tempo certo, legendas dinâmicas, motion pontual e uma estética que faz a pessoa parar de rolar o feed."
  ],
  tools: ["Premiere Pro", "After Effects", "DaVinci Resolve", "CapCut", "Photoshop", "Lightroom"],
  stats: [
    { value: 14, suffix: "",  label: "projetos em destaque" },
    { value: 13, suffix: "",  label: "marcas e clientes" },
    { value: 3,  suffix: "",  label: "frentes: luz, estúdio e edição" }
  ]
};

export const ROLE_LABELS = {
  edicao:     "Edição",
  iluminacao: "Montagem de iluminação",
  estudio:    "Montagem de estúdio",
  color:      "Color grading",
  motion:     "Motion graphics",
  captacao:   "Captação",
  roteiro:    "Roteiro",
  audio:      "Design de som",
  direcao:    "Direção"
};

// Ordem = ordem em que os vídeos aparecem no carrossel.
// ⚠ "roles": por enquanto todos estão só com "edicao". Acrescente "iluminacao", "estudio" etc. onde você fez.
// ⚠ "notes": a primeira frase descreve o projeto (tirada da legenda do post); complete com o que VOCÊ fez.
export const VIDEOS = [
  { id: "DfpRpTDMC-C", short: "Lessa · Eco", format: "h", title: "Curso de Ecocardiografia", client: "Lessa Cardiologia Veterinária", year: "2026", roles: ["edicao"],
    notes: "Cobertura do primeiro fim de semana prático do curso Intermediário-Avançado de Ecocardiografia: teoria na prática, alunos e professores em ação." },
  { id: "Dd9TwJSR5v9", short: "Antes do voto", title: "Antes do voto, vem a história", client: "Renata Bressan Projetos", year: "2026", roles: ["edicao"],
    notes: "Série de entrevistas com pessoas de trajetórias diversas — da política à medicina, da gestão à fé — sobre a história por trás de cada escolha." },
  { id: "DfmolmUibDf", short: "Removedores", title: "Removedores Priscila", client: "Esmalte Priscila", year: "2026", roles: ["edicao"],
    notes: "Vídeo de produto apresentando a linha de removedores da marca, com apresentadora, textos animados e chamada para engajamento." },
  { id: "DfXm44VicKe", short: "Rede Ideal", title: "Dia de Finados", client: "Rede Ideal Assistência", year: "2026", roles: ["edicao"],
    notes: "Registro da ação de acolhimento no Dia de Finados: aferição de pressão, massagem, café e homenagens com velas, recados e balões." },
  { id: "Dd_U_hbBj9R", short: "Neuropedia", title: "Neuropedia — Foslevodopa", client: "ProNeuro RP · Dra. Joyce Yamamoto", year: "2026", roles: ["edicao"],
    notes: "Corte do podcast Neuropedia sobre a foslevodopa, nova terapia de infusão contínua para a doença de Parkinson em fase avançada." },
  { id: "DcRwFmBtXWR", short: "Novo ciclo", title: "O início de um novo ciclo", client: "Dr. Filipe Miranda — Nefrologia", year: "2026", roles: ["edicao"],
    notes: "Apresentação do novo consultório: nova estrutura e o mesmo propósito de um cuidado próximo, individualizado e completo." },
  { id: "Df112etsi22", short: "A mudança", title: "O Que Fica? — Ep. 1: Mudança", client: "Renata Bressan · Neu Organizer", year: "2026", roles: ["edicao"],
    notes: "Primeiro episódio da série: a mudança de uma casa de 900 m² para um apartamento de 110 m², do excesso ao essencial, com a personal organizer Neusa." },
  { id: "DgXgh2TAp88", short: "Congresso GO", title: "Jornada Sinhá Junqueira — 35 anos", client: "Congresso GO RP", year: "2026", roles: ["edicao"],
    notes: "Vídeo de divulgação do congresso de Ginecologia e Obstetrícia, com chamada para as inscrições." },
  { id: "DgXdY2LDs2h", short: "Crianças e cães", title: "Crianças e cães", client: "Dra. Tálita Nader", year: "2026", roles: ["edicao"],
    notes: "Conteúdo educativo sobre a participação das crianças nos cuidados com o cachorro: carinho, respeito e responsabilidade." },
  { id: "DchDQQRJwrK", short: "Vai de Viwa", title: "Vai de Viwa — O mundo é nosso (1/6)", client: "Viwa Transportes", year: "2026", roles: ["edicao"],
    notes: "Episódio 1 de uma série de seis sobre o que movimenta o turismo. Neste, a colaboradora Jane Vieira representa o conhecimento." },
  { id: "DeezrD_nxl6", short: "GID", title: "Um marco na história do GID", client: "GID — Gestão Imobiliária Day", year: "2026", roles: ["edicao"],
    notes: "Anúncio da inclusão do GID no Calendário Oficial de Eventos de Ribeirão Preto, um novo capítulo para o evento." },
  { id: "DgYRITThexK", short: "Pedido de Natal", title: "Meu Pedido de Natal (1/7)", client: "Lar Padre Euclides", year: "2026", roles: ["edicao"],
    notes: "Série de sete vídeos em que os idosos do Lar compartilham seus pedidos de Natal, convidando o público a apadrinhar um deles." },
  { id: "DbZCoXPMGjM", short: "João do Vô", format: "h", title: "João do Vô — Música autoral", client: "Donimax", year: "2025", roles: ["edicao"],
    notes: "Vídeo para música autoral." },
  { id: "DXXeA2aAlaT", short: "Liquidez", title: "Evento de liquidez", client: "Meazeiro", year: "2025", roles: ["edicao"],
    notes: "Conteúdo sobre gestão de patrimônio após a venda de uma empresa: por que a liquidez é o início de um novo jogo." }
];

export const SERVICES = [
  { key: "edicao",     title: "Edição",               text: "Corte com ritmo, legendas dinâmicas, trilha e sound design pensados para retenção em Reels, TikTok e Shorts." },
  { key: "iluminacao", title: "Montagem de iluminação", text: "Desenho de luz para estúdio e locação: key, fill e contra, luz prática e atmosfera para cada estética." },
  { key: "estudio",    title: "Montagem de estúdio",  text: "Set completo: cenário, câmera, áudio e enquadramento prontos para gravar com consistência." },
  { key: "color",      title: "Color grading",        text: "Correção e look de cor que dão identidade visual ao conteúdo e à marca." },
  { key: "motion",     title: "Motion graphics",      text: "Títulos animados, elementos gráficos e transições que reforçam a mensagem sem poluir." }
];
