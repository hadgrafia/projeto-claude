// Catálogo dos trabalhos em vídeo. Os arquivos ficam no armazenamento externo (Cloudflare R2),
// na pasta de cada trabalho: <id>/<v|h>-<1080|720|480>.mp4, <v|h>-capa.jpg e <v|h>-previa.mp4.
// "v" é a versão vertical (9:16) e "h" a horizontal (16:9); a duração está em segundos.
// Para ligar o antes e depois de um trabalho, acrescente `antesDepois: ["v"]` (ou "h") e suba
// <v|h>-antes-720.mp4 com o material bruto sincronizado com a versão final.

export type Formato = "v" | "h";
export type Trabalho = {
  id: string;
  titulo: string;
  categoria: Categoria;
  duracao: Partial<Record<Formato, number>>;
  antesDepois?: Formato[];
};

export const categorias = ["Eventos", "Campanhas", "Saúde", "Institucional", "Podcast e recortes", "Música"] as const;
export type Categoria = typeof categorias[number];

export const qualidades = [1080, 720, 480] as const;
export type Qualidade = typeof qualidades[number];

/** Endereço base dos vídeos. Em produção vem de VITE_VIDEO_BASE (o domínio público do R2). */
export const VIDEO_BASE = (import.meta.env.VITE_VIDEO_BASE ?? "/videos/trabalhos/").replace(/\/?$/, "/");

/** Arquivos pequenos (capas e prévias) que o modelo.html leva embutidos, para funcionar sem servidor. */
const embutidos = (globalThis as { __arquivosEmbutidos?: Record<string, string> }).__arquivosEmbutidos ?? {};

/** Muda quando capas, loops ou vídeos são regerados, para o navegador não usar a cópia antiga. */
const VERSAO_MIDIA = "3";

export const arquivo = (t: Trabalho, formato: Formato, nome: string) => {
  const caminho = `${t.id}/${formato}-${nome}`;
  return embutidos[caminho] ?? `${VIDEO_BASE}${caminho}?v=${VERSAO_MIDIA}`;
};

/** Showreel do site: só pessoas apresentando, transições suaves e trilha original (hospedado com os vídeos). */
export const showreel: Trabalho = { id: "showreel", titulo: "Showreel", categoria: "Eventos", duracao: { v: 30 } };

export const trabalhos: Trabalho[] = [
  { id: "feira-turismo", titulo: "Depoimentos em feira de turismo", categoria: "Eventos", duracao: { v: 38 } },
  { id: "congresso-inscricao", titulo: "Chamada de inscrição para congresso", categoria: "Eventos", duracao: { v: 52 } },
  { id: "curso-cardiologia", titulo: "After movie de curso de cardiologia veterinária", categoria: "Eventos", duracao: { v: 182, h: 182 } },
  { id: "acao-comunitaria", titulo: "After movie de ação comunitária", categoria: "Eventos", duracao: { v: 77 } },
  { id: "hackathon", titulo: "After movie de hackathon corporativo", categoria: "Eventos", duracao: { v: 83, h: 168 } },
  { id: "encontro-pacientes", titulo: "VT de encontro de pacientes", categoria: "Eventos", duracao: { v: 103 } },
  { id: "congresso-depoimento", titulo: "Depoimento em congresso médico", categoria: "Eventos", duracao: { v: 116 } },
  { id: "campanha-natal", titulo: "Campanha de Natal de uma instituição de idosos", categoria: "Campanhas", duracao: { v: 59 } },
  { id: "lancamento-produto", titulo: "Lançamento de produto com lettering", categoria: "Campanhas", duracao: { v: 47 } },
  { id: "produto-adesivos", titulo: "Apresentação de produto de beleza", categoria: "Campanhas", duracao: { v: 41 } },
  { id: "produto-removedores", titulo: "Apresentação de linha de removedores", categoria: "Campanhas", duracao: { h: 50 } },
  { id: "saude-animal", titulo: "Criativo para saúde animal", categoria: "Campanhas", duracao: { h: 69 } },
  { id: "programa-agro-1", titulo: "Chamada de programa do agro · parte 1", categoria: "Campanhas", duracao: { v: 28 } },
  { id: "programa-agro-2", titulo: "Chamada de programa do agro · parte 2", categoria: "Campanhas", duracao: { v: 27 } },
  { id: "reels-raynaud", titulo: "Reels de estúdio sobre o fenômeno de Raynaud", categoria: "Saúde", duracao: { v: 114 } },
  { id: "reels-ortopedia", titulo: "Reels de estúdio sobre ortopedia infantil", categoria: "Saúde", duracao: { v: 46 } },
  { id: "criativo-hemodialise", titulo: "Criativo sobre hemodiálise", categoria: "Saúde", duracao: { v: 96 } },
  { id: "pilula-medicacao", titulo: "Pílula de conteúdo sobre acesso a medicação", categoria: "Saúde", duracao: { v: 32 } },
  { id: "institucional-consultorio", titulo: "Institucional de consultório médico", categoria: "Institucional", duracao: { v: 60 } },
  { id: "apresentacao-site", titulo: "Vídeo de apresentação para site", categoria: "Institucional", duracao: { h: 68 } },
  { id: "pronunciamento", titulo: "Pronunciamento institucional", categoria: "Institucional", duracao: { v: 133 } },
  { id: "podcast-neurologia", titulo: "Recorte de podcast de neurologia", categoria: "Podcast e recortes", duracao: { v: 125 } },
  { id: "podcast-entrevistas", titulo: "Recorte de podcast de entrevistas", categoria: "Podcast e recortes", duracao: { v: 59 } },
  { id: "episodio-entrevistas", titulo: "Episódio de série de entrevistas", categoria: "Podcast e recortes", duracao: { h: 258 } },
  { id: "recorte-palestra", titulo: "Recorte de palestra", categoria: "Podcast e recortes", duracao: { v: 37 } },
  { id: "serie-a-mudanca", titulo: "Série para redes: episódio 1, A mudança", categoria: "Podcast e recortes", duracao: { v: 212 } },
  { id: "ao-vivo-presente-de-deus", titulo: "Show ao vivo: Presente de Deus", categoria: "Música", duracao: { v: 177 } },
  { id: "ao-vivo-filhos-da-vila", titulo: "Show ao vivo: Filhos da Vila", categoria: "Música", duracao: { v: 235 } },
  { id: "ao-vivo-deus-me-proteja", titulo: "Show ao vivo: Deus me proteja", categoria: "Música", duracao: { h: 286 } },
  { id: "ao-vivo-joao-do-vo", titulo: "Show ao vivo: João do Vô", categoria: "Música", duracao: { h: 166 } },
];

/**
 * Ponto de foco (x%, y%) de cada vídeo, onde estão os rostos: usado no object-position das capas e
 * dos loops, para o recorte dos cartões não cortar as pessoas. Medido por detecção de rosto no
 * capas e nos loops; os casos sem rosto ou ambíguos foram ajustados a olho.
 */
const focos: Record<string, Partial<Record<Formato, [number, number]>>> = {
  "acao-comunitaria": { v: [54, 34] },
  "ao-vivo-deus-me-proteja": { h: [58, 36] },
  "ao-vivo-filhos-da-vila": { v: [55, 34] },
  "ao-vivo-joao-do-vo": { h: [49, 25] },
  "ao-vivo-presente-de-deus": { v: [50, 27] },
  "apresentacao-site": { h: [54, 27] },
  "campanha-natal": { v: [50, 35] },
  "congresso-depoimento": { v: [50, 37] },
  "congresso-inscricao": { v: [45, 29] },
  "criativo-hemodialise": { v: [50, 32] },
  "curso-cardiologia": { v: [50, 30], h: [41, 26] },
  "encontro-pacientes": { v: [60, 38] },
  "episodio-entrevistas": { h: [52, 29] },
  "feira-turismo": { v: [50, 22] },
  "hackathon": { v: [46, 31], h: [51, 30] },
  "institucional-consultorio": { v: [73, 24] },
  "lancamento-produto": { v: [50, 40] },
  "pilula-medicacao": { v: [56, 25] },
  "podcast-entrevistas": { v: [51, 25] },
  "podcast-neurologia": { v: [56, 21] },
  "produto-adesivos": { v: [49, 25] },
  "produto-removedores": { h: [50, 22] },
  "programa-agro-1": { v: [53, 31] },
  "programa-agro-2": { v: [52, 36] },
  "pronunciamento": { v: [48, 26] },
  "recorte-palestra": { v: [49, 25] },
  "reels-ortopedia": { v: [51, 29] },
  "reels-raynaud": { v: [48, 30] },
  "saude-animal": { h: [52, 31] },
  "serie-a-mudanca": { v: [50, 35] },
};

export const posicao = (t: Trabalho, formato: Formato) => {
  const [x, y] = focos[t.id]?.[formato] ?? [50, 35];
  return `${x}% ${y}%`;
};
