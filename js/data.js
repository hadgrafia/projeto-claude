/* ==========================================================================
   CONTEÚDO DO PORTFÓLIO. Edite só este arquivo para mudar textos, vídeos e fotos.
   Depois rode "npm run build" para gerar o site e o arquivo portfolio.html.
   --------------------------------------------------------------------------
   Para cada vídeo:
     id        → o código do Reel no link do Instagram (instagram.com/reel/CODIGO/)
                 O arquivo do vídeo fica em assets/videos/CODIGO.mp4
     format    → "v" = vertical 9:16 (padrão) | "h" = horizontal 16:9
     title     → nome do projeto
     year      → ano
     capa      → segundo do vídeo usado como capa (ex.: 12.5). Vazio = capa do Instagram.
     roles     → o que você fez (chaves de ROLE_LABELS, quantas quiser)
     cats      → categorias dos filtros da aba "Edição de vídeo" (chaves de CATEGORIAS_VIDEO)
     softwares → (opcional) programas usados, aparecem na ficha técnica do player
     notes     → observações do projeto (aparecem junto do vídeo)
   ========================================================================== */

export const PROFILE = {
  name: "Giovanna Hadama",
  marca: "Hadgrafia",
  role: "Editora de vídeo",
  instagram: "",                             // ← link do seu perfil (vazio = esconde o botão)
  behance: "https://www.behance.net/hadgrafia",
  email: "hadgrafia.profissional@gmail.com",
  whatsapp: "5511989135902",                 // (11) 98913-5902
  whatsappLabel: "(11) 98913-5902",
  bio: [
    "Sou editora de vídeo. Meu trabalho principal é a edição: ritmo, cortes no tempo certo, legendas dinâmicas, cor e motion para Reels, séries, podcasts e vídeos institucionais.",
    "Também edito fotografia e tenho experiência em set, na montagem de luz e de estúdio. Mas é na ilha de edição que eu transformo o material bruto em um vídeo que faz a pessoa parar de rolar o feed."
  ],
  tools: ["Premiere Pro", "After Effects", "CapCut", "Photoshop", "Lightroom"]
};

export const ROLE_LABELS = {
  edicao:     "Edição",
  color:      "Color grading",
  motion:     "Motion graphics",
  iluminacao: "Montagem de luz",
  estudio:    "Montagem de estúdio",
  audio:      "Design de som",
  roteiro:    "Roteiro"
};

// Filtros da aba "Edição de vídeo" (a ordem aqui é a ordem dos botões)
export const CATEGORIAS_VIDEO = {
  reels:     "Reels & produto",
  series:    "Séries",
  podcast:   "Podcasts & entrevistas",
  eventos:   "Eventos & institucional",
  musica:    "Música"
};

// Ordem = ordem em que os vídeos aparecem
export const VIDEOS = [
  { id: "DfmolmUibDf", title: "Removedores Priscila", year: "2026", roles: ["edicao"], cats: ["reels"],
    notes: "Vídeo de produto apresentando a linha de removedores da marca, com apresentadora, textos animados e chamada para engajamento." },
  { id: "DgYRITThexK", title: "Meu Pedido de Natal (1/7)", year: "2026", roles: ["edicao"], cats: ["series", "reels"],
    notes: "Série de sete vídeos em que idosos compartilham seus pedidos de Natal, convidando o público a apadrinhar um deles." },
  { id: "Dd9TwJSR5v9", format: "h", capa: 51.6, title: "Antes do voto, vem a história", year: "2026", roles: ["edicao"], cats: ["series", "podcast"],
    notes: "Série de entrevistas com pessoas de trajetórias diversas — da política à medicina, da gestão à fé — sobre a história por trás de cada escolha." },
  { id: "Dd_U_hbBj9R", title: "Neuropedia — Foslevodopa", year: "2026", roles: ["edicao"], cats: ["podcast"],
    notes: "Corte de podcast sobre a foslevodopa, nova terapia de infusão contínua para a doença de Parkinson em fase avançada." },
  { id: "DfXm44VicKe", title: "Dia de Finados", year: "2026", roles: ["edicao"], cats: ["eventos", "reels"],
    notes: "Registro de uma ação de acolhimento no Dia de Finados: aferição de pressão, massagem, café e homenagens com velas, recados e balões." },
  { id: "DcRwFmBtXWR", title: "O início de um novo ciclo", year: "2026", roles: ["edicao"], cats: ["eventos", "reels"],
    notes: "Apresentação de um novo consultório: nova estrutura e o mesmo propósito de um cuidado próximo, individualizado e completo." },
  { id: "Df112etsi22", title: "O Que Fica? — Ep. 1: Mudança", year: "2026", roles: ["edicao"], cats: ["series"],
    notes: "Primeiro episódio da série: a mudança de uma casa de 900 m² para um apartamento de 110 m², do excesso ao essencial." },
  { id: "DbZCoXPMGjM", format: "h", title: "João do Vô — Música autoral", year: "2025", roles: ["edicao"], cats: ["musica"],
    notes: "Vídeo para música autoral." },
  { id: "DgXgh2TAp88", title: "Jornada Sinhá Junqueira — 35 anos", year: "2026", roles: ["edicao"], cats: ["eventos"],
    notes: "Vídeo de divulgação de um congresso de Ginecologia e Obstetrícia, com chamada para as inscrições." },
  { id: "DgXdY2LDs2h", title: "Crianças e cães", year: "2026", roles: ["edicao"], cats: ["reels"],
    notes: "Conteúdo educativo sobre a participação das crianças nos cuidados com o cachorro: carinho, respeito e responsabilidade." },
  { id: "DchDQQRJwrK", title: "Vai de Viwa — O mundo é nosso (1/6)", year: "2026", roles: ["edicao"], cats: ["series", "reels"],
    notes: "Episódio 1 de uma série de seis sobre o que movimenta o turismo. Neste, uma colaboradora representa o conhecimento." },
  { id: "DfpRpTDMC-C", format: "h", title: "Curso de Ecocardiografia", year: "2026", roles: ["edicao"], cats: ["eventos"],
    notes: "Cobertura do primeiro fim de semana prático de um curso de ecocardiografia veterinária: teoria na prática, alunos e professores em ação." },
  { id: "DeezrD_nxl6", title: "Um marco na história do GID", year: "2026", roles: ["edicao"], cats: ["eventos"],
    notes: "Anúncio da inclusão de um evento imobiliário no Calendário Oficial de Eventos de Ribeirão Preto." },
  { id: "DXXeA2aAlaT", title: "Evento de liquidez", year: "2025", roles: ["edicao"], cats: ["podcast"],
    notes: "Conteúdo sobre gestão de patrimônio após a venda de uma empresa: por que a liquidez é o início de um novo jogo." }
];

// Pilares de serviço (cards da página inicial). "visual" = animação do card.
export const SERVICES = [
  { key: "edicao", visual: "edicao", title: "Edição de vídeo & motion",
    text: "Meu serviço principal. Decupagem, corte com ritmo, legendas dinâmicas, motion e trilha para Reels, TikTok, Shorts, podcasts, séries e vídeos institucionais." },
  { key: "color", visual: "color", title: "Color grading",
    text: "Correção e look de cor que dão identidade visual ao conteúdo, do primeiro ao último corte." },
  { key: "foto", visual: "foto", title: "Fotografia & retoque",
    text: "Tratamento de cor, luz, pele e textura em retratos, editoriais e eventos." }
];

/* --------------------------------------------------------------------------
   FOTOGRAFIA (aba "Fotografia")
   Coloque as imagens em assets/fotos/ e liste aqui:
     arquivo   → nome do arquivo em assets/fotos (ex.: "retrato-01.jpg")
     titulo    → nome do projeto
     bio       → texto curto sobre a imagem
     categoria → chave de CATEGORIAS_FOTO
     funcao    → o que você fez (ex.: "Fotografia & edição", "Edição & retoque")
     serie     → (opcional) nome do ensaio, para agrupar na galeria
     camera    → (opcional) câmera, lente ou estilo
   Enquanto a lista estiver vazia, a aba mostra os espaços reservados.
   -------------------------------------------------------------------------- */
export const CATEGORIAS_FOTO = {
  editorial: "Editorial & moda",
  retratos:  "Retratos & estúdio",
  analogica: "Analógica 35mm",
  eventos:   "Eventos"
};

export const FOTOS = [];

// Pares para o comparador "Antes & depois" (arquivos em assets/fotos)
//   { antes: "retrato-01-original.jpg", depois: "retrato-01.jpg", titulo: "Retrato — tratamento de pele" }
export const ANTES_DEPOIS = [];
