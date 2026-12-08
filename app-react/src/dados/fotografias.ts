// Fotografias tiradas e editadas pela Giovanna, organizadas por projeto.
// As imagens ficam em public/fotos/<projeto>/NN.webp (grande) e NN-p.webp (miniatura);
// o manifesto guarda o tamanho de cada uma, para a grade reservar o espaço certo.
import manifesto from "./fotografias.json";

const BASE = "/fotos/";

export type Fotografia = {
  title: string;
  description: string;
  src: string;
  mini: string;
  width: number;
  height: number;
  projeto: string;
};

export type ProjetoFoto = { slug: string; nome: string; fotos: Fotografia[] };

// Ordem e nomes dos projetos, como nas pastas do Drive.
const nomes: [string, string][] = [
  ["caos", "Caos"], ["kopa", "Kopa"], ["nras", "NRAS"],
  ["estudio", "Estúdio"], ["praia", "Praia"], ["editorial", "Editorial"],
];

const dados = manifesto as Record<string, { arquivo: string; largura: number; altura: number }[]>;

export const projetosFoto: ProjetoFoto[] = nomes.map(([slug, nome]) => {
  const lista = dados[slug] ?? [];
  return {
    slug, nome,
    fotos: lista.map((foto, i) => ({
      title: nome,
      description: `Projeto ${nome} · foto ${i + 1} de ${lista.length}`,
      src: BASE + slug + "/" + foto.arquivo + ".webp",
      mini: BASE + slug + "/" + foto.arquivo + "-p.webp",
      width: foto.largura,
      height: foto.altura,
      projeto: slug,
    })),
  };
});

export const todasAsFotos: Fotografia[] = projetosFoto.flatMap(projeto => projeto.fotos);
