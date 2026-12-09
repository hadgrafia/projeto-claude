// Catálogo dos trabalhos em vídeo. Os arquivos ficam no armazenamento externo (Cloudflare R2),
// na pasta de cada trabalho: <id>/<v|h>-<1080|720|480>.mp4, <v|h>-capa.jpg, <v|h>-loop.mp4 (8 s, sem som)
// e <v|h>-leve.mp4 (o mesmo loop em resolução baixa, para os cartões pequenos).
// "v" é a versão vertical (9:16) e "h" a horizontal (16:9); a duração está em segundos.
// Para ligar o antes e depois de um trabalho, acrescente `antesDepois: ["v"]` (ou "h") e suba
// <v|h>-antes-720.mp4 com o material bruto sincronizado com a versão final.

export type Formato = "v" | "h";
export type Trabalho = {
  id: string;
  titulo: string;
  categoria: Categoria;
  duracao: Partial<Record<Formato, number>>;
  /** Empresa ou pessoa atendida (todos os trabalhos foram para clientes da Harmonika Produtora). */
  cliente?: string;
  antesDepois?: Formato[];
};

export const categorias = ["Eventos", "Criativos", "Saúde", "Institucional", "Podcast e Recortes", "Música"] as const;
export type Categoria = typeof categorias[number];

export const qualidades = [1080, 720, 480] as const;
export type Qualidade = typeof qualidades[number];

/** Endereço base dos vídeos. Em produção vem de VITE_VIDEO_BASE (o domínio público do R2). */
export const VIDEO_BASE = (import.meta.env.VITE_VIDEO_BASE ?? "/videos/trabalhos/").replace(/\/?$/, "/");

/** Arquivos pequenos (capas e prévias) que o modelo.html leva embutidos, para funcionar sem servidor. */
const embutidos = (globalThis as { __arquivosEmbutidos?: Record<string, string> }).__arquivosEmbutidos ?? {};

/** Muda quando capas, loops ou vídeos são regerados, para o navegador não usar a cópia antiga. */
const VERSAO_MIDIA = "4";

export const arquivo = (t: Trabalho, formato: Formato, nome: string) => {
  const caminho = `${t.id}/${formato}-${nome}`;
  return embutidos[caminho] ?? `${VIDEO_BASE}${caminho}?v=${VERSAO_MIDIA}`;
};

/** Showreel do site: só pessoas apresentando, transições suaves e trilha original (hospedado com os vídeos). */
export const showreel: Trabalho = { id: "showreel", titulo: "Showreel", categoria: "Eventos", duracao: { v: 30 } };

export const trabalhos: Trabalho[] = [
  { id: "feira-turismo", titulo: "Depoimentos em feira de turismo", cliente: "Renata Bressan", categoria: "Eventos", duracao: { v: 38 } },
  { id: "congresso-inscricao", titulo: "Chamada de inscrição para congresso", cliente: "Congresso de Ginecologia", categoria: "Eventos", duracao: { v: 52 } },
  { id: "curso-cardiologia", titulo: "After movie de curso de cardiologia veterinária", cliente: "Clínica Lessa", categoria: "Eventos", duracao: { v: 182, h: 182 } },
  { id: "acao-comunitaria", titulo: "After movie de ação comunitária", cliente: "Rede Ideal", categoria: "Eventos", duracao: { v: 77 } },
  { id: "hackathon", titulo: "After movie de hackathon corporativo", cliente: "Imediato", categoria: "Eventos", duracao: { v: 83, h: 168 } },
  { id: "encontro-pacientes", titulo: "VT de encontro de pacientes", cliente: "Hapvida", categoria: "Eventos", duracao: { v: 103 } },
  { id: "congresso-depoimento", titulo: "Depoimento em congresso médico", cliente: "Congresso de Ginecologia", categoria: "Eventos", duracao: { v: 116 } },
  { id: "campanha-natal", titulo: "Campanha de Natal de uma instituição de idosos", cliente: "Lar Padre Euclides", categoria: "Criativos", duracao: { v: 59 } },
  { id: "lancamento-produto", titulo: "Lançamento de produto com lettering", cliente: "New Nutrition", categoria: "Criativos", duracao: { v: 47 } },
  { id: "produto-adesivos", titulo: "Apresentação de produto de beleza", cliente: "Priscila Esmaltes", categoria: "Criativos", duracao: { v: 41 } },
  { id: "produto-removedores", titulo: "Apresentação de linha de removedores", cliente: "Priscila Esmaltes", categoria: "Criativos", duracao: { h: 50 } },
  { id: "saude-animal", titulo: "Criativo para saúde animal", cliente: "Talita Nader", categoria: "Criativos", duracao: { h: 69 } },
  { id: "programa-agro-1", titulo: "Chamada de programa do agro · parte 1", cliente: "Accelerated Genetics", categoria: "Criativos", duracao: { v: 28 } },
  { id: "programa-agro-2", titulo: "Chamada de programa do agro · parte 2", cliente: "Accelerated Genetics", categoria: "Criativos", duracao: { v: 27 } },
  { id: "reels-raynaud", titulo: "Reels de estúdio sobre o fenômeno de Raynaud", categoria: "Saúde", duracao: { v: 114 } },
  { id: "reels-ortopedia", titulo: "Reels de estúdio sobre ortopedia infantil", cliente: "EPIC", categoria: "Saúde", duracao: { v: 46 } },
  { id: "criativo-hemodialise", titulo: "Criativo sobre hemodiálise", cliente: "Dr. Filipe Miranda", categoria: "Saúde", duracao: { v: 96 } },
  { id: "pilula-medicacao", titulo: "Pílula de conteúdo sobre acesso a medicação", cliente: "SBR", categoria: "Saúde", duracao: { v: 32 } },
  { id: "institucional-consultorio", titulo: "Institucional de consultório médico", cliente: "Dr. Filipe Miranda", categoria: "Institucional", duracao: { v: 60 } },
  { id: "apresentacao-site", titulo: "Vídeo de apresentação para site", cliente: "Dr. Filipe Miranda", categoria: "Institucional", duracao: { h: 68 } },
  { id: "pronunciamento", titulo: "Pronunciamento institucional", cliente: "GID", categoria: "Institucional", duracao: { v: 133 } },
  { id: "podcast-neurologia", titulo: "Recorte de podcast de neurologia", cliente: "Proneuro", categoria: "Podcast e Recortes", duracao: { v: 125 } },
  { id: "podcast-entrevistas", titulo: "Recorte de podcast de entrevistas", cliente: "Renata Bressan", categoria: "Podcast e Recortes", duracao: { v: 59 } },
  { id: "episodio-entrevistas", titulo: "Episódio de série de entrevistas", cliente: "Renata Bressan", categoria: "Podcast e Recortes", duracao: { h: 258 } },
  { id: "recorte-palestra", titulo: "Recorte de palestra", cliente: "Atomicat", categoria: "Podcast e Recortes", duracao: { v: 37 } },
  { id: "serie-a-mudanca", titulo: "Série para redes: episódio 1, A mudança", cliente: "Renata Bressan", categoria: "Podcast e Recortes", duracao: { v: 212 } },
  { id: "ao-vivo-presente-de-deus", titulo: "Show ao vivo: Presente de Deus", cliente: "Doni Max", categoria: "Música", duracao: { v: 177 } },
  { id: "ao-vivo-filhos-da-vila", titulo: "Show ao vivo: Filhos da Vila", cliente: "Doni Max", categoria: "Música", duracao: { v: 235 } },
  { id: "ao-vivo-deus-me-proteja", titulo: "Show ao vivo: Deus me proteja", cliente: "Doni Max", categoria: "Música", duracao: { h: 286 } },
  { id: "ao-vivo-joao-do-vo", titulo: "Show ao vivo: João do Vô", cliente: "Doni Max", categoria: "Música", duracao: { h: 166 } },
];

/**
 * Ponto de foco (x%, y%) de cada vídeo, onde estão os rostos: usado no object-position das capas e
 * dos loops, para o recorte dos cartões não cortar as pessoas. Medido por detecção de rosto nas
 * loops, escolhidos em trechos sem texto, sem corte de cena e com a cabeça inteira no quadro.
 */
const focos: Record<string, Partial<Record<Formato, [number, number]>>> = {
  "acao-comunitaria": { v: [42, 41] },
  "ao-vivo-deus-me-proteja": { h: [55, 33] },
  "ao-vivo-filhos-da-vila": { v: [52, 34] },
  "ao-vivo-joao-do-vo": { h: [53, 29] },
  "ao-vivo-presente-de-deus": { v: [50, 26] },
  "apresentacao-site": { h: [54, 27] },
  "campanha-natal": { v: [51, 35] },
  "congresso-depoimento": { v: [51, 37] },
  "congresso-inscricao": { v: [69, 30] },
  "criativo-hemodialise": { v: [50, 33] },
  "curso-cardiologia": { v: [47, 29], h: [66, 37] },
  "encontro-pacientes": { v: [39, 38] },
  "episodio-entrevistas": { h: [52, 29] },
  "feira-turismo": { v: [63, 18] },
  "hackathon": { v: [43, 27], h: [48, 29] },
  "institucional-consultorio": { v: [45, 24] },
  "lancamento-produto": { v: [50, 45] },
  "pilula-medicacao": { v: [56, 24] },
  "podcast-entrevistas": { v: [47, 27] },
  "podcast-neurologia": { v: [56, 22] },
  "produto-adesivos": { v: [49, 25] },
  "produto-removedores": { h: [50, 23] },
  "programa-agro-1": { v: [54, 31] },
  "programa-agro-2": { v: [53, 35] },
  "pronunciamento": { v: [48, 25] },
  "recorte-palestra": { v: [47, 26] },
  "reels-ortopedia": { v: [51, 29] },
  "reels-raynaud": { v: [53, 27] },
  "saude-animal": { h: [51, 32] },
  "serie-a-mudanca": { v: [38, 36] },
};

/** Linha de crédito exibida abaixo do título: o cliente e a produtora. */
export const credito = (t: Trabalho) =>
  t.cliente ? `${t.cliente} · Cliente da Harmonika Produtora` : "Cliente da Harmonika Produtora";

/** Foto redonda de cada cartão de categoria (recorte centrado no rosto, com a cabeça inteira). */
export const fotoCategoria = (nome: string) => `${VIDEO_BASE}categorias/${nome}.jpg?v=${VERSAO_MIDIA}`;

/** Versão curta do crédito, para os cartões estreitos. */
export const creditoCurto = (t: Trabalho) => (t.cliente ? `${t.cliente} · ` : "") + "Harmonika Produtora";

/** Vídeo contínuo do monitor vertical da seção "Edição em movimento" (trechos inteiros, sem texto). */
export const monitor = {
  video: `${VIDEO_BASE}monitor/v.mp4?v=${VERSAO_MIDIA}`,
  capa: embutidos["monitor/capa.jpg"] ?? `${VIDEO_BASE}monitor/capa.jpg?v=${VERSAO_MIDIA}`,
  passo: 3.4, // segundos de cada trecho no vídeo (4 s com 0,6 s de fusão)
  trechos: ["serie-a-mudanca", "hackathon", "reels-ortopedia", "ao-vivo-presente-de-deus",
    "saude-animal", "lancamento-produto", "produto-adesivos", "programa-agro-2"],
};

export const posicao = (t: Trabalho, formato: Formato) => {
  const [x, y] = focos[t.id]?.[formato] ?? [50, 35];
  return `${x}% ${y}%`;
};
