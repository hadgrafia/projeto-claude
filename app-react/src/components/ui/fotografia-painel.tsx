import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

import type { Fotografia, ProjetoFoto } from "@/dados/fotografias";

// Posições das fotos flutuantes, em porcentagem do mural. Ficam só nas faixas de cima e de baixo,
// para nunca cobrir a frase central.
const flutuantes = [
  { x: 2, y: 2, t: 64 }, { x: 13, y: 10, t: 52 }, { x: 24, y: 0, t: 58 }, { x: 37, y: 8, t: 48 },
  { x: 58, y: 1, t: 56 }, { x: 70, y: 10, t: 50 }, { x: 82, y: 2, t: 62 }, { x: 92, y: 9, t: 46 },
  { x: 5, y: 88, t: 54 }, { x: 17, y: 98, t: 46 }, { x: 30, y: 86, t: 60 }, { x: 45, y: 100, t: 50 },
  { x: 60, y: 90, t: 56 }, { x: 74, y: 98, t: 48 }, { x: 86, y: 87, t: 60 },
];

const estilos = `
.foto-painel { display: grid; gap: clamp(56px, 7vw, 96px); padding-block: 26px 10px; }
.foto-painel h3 { margin: 0; font-weight: 450; letter-spacing: -.045em; line-height: 1.1; font-size: clamp(2rem, 3.4vw, 3.2rem); text-wrap: balance; }
.foto-painel h3 span { font-family: "Instrument Serif", Georgia, serif; font-style: italic; font-weight: 400; font-size: 1.08em; letter-spacing: -.01em; color: var(--sage); }
.foto-painel p { margin: 16px 0 0; max-width: 40ch; font-size: .9rem; line-height: 1.7; color: var(--muted); }
.foto-vidro {
  border: 1px solid var(--vidro-borda); background: rgb(12 12 12 / .5);
  backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
}

/* 1. Leque de capas */
.foto-leque { text-align: center; }
.foto-leque p { margin-inline: auto; }
.foto-leque-mesa { position: relative; height: calc(var(--carta) * 1.33 + 90px); margin-top: 34px; --carta: clamp(104px, 13vw, 176px); }
.foto-carta-pos { position: absolute; left: 50%; top: 30px; width: var(--carta); margin-left: calc(var(--carta) / -2); transform-origin: 50% 120%; }
.foto-carta {
  display: block; width: 100%; padding: 0; border: 0; border-radius: 16px; overflow: hidden;
  aspect-ratio: 3 / 4; background: #101010; box-shadow: 0 0 0 1px rgb(255 255 255 / .1), 0 18px 40px rgb(0 0 0 / .55);
  transition: translate .35s cubic-bezier(.2, .7, .2, 1);
}
.foto-carta img { width: 100%; height: 100%; object-fit: cover; }
.foto-carta:is(:hover, :focus-visible) { translate: 0 -16px; }
.foto-carta-nome {
  position: absolute; left: 8px; right: 8px; bottom: 8px; padding: 5px 8px; border-radius: 10px;
  font-family: "Instrument Serif", Georgia, serif; font-style: italic; font-size: .95rem; color: var(--ink);
  text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}

/* 2. Destaque que se expande */
.foto-destaque-topo { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 18px 40px; margin-bottom: 26px; }
.foto-destaque-quadro {
  position: relative; display: block; width: 100%; padding: 0; border: 0; overflow: hidden; background: #101010;
  aspect-ratio: 16 / 7; border-radius: 24px; clip-path: inset(0 round 24px);
}
.foto-destaque-quadro img { width: 100%; height: 100%; object-fit: cover; object-position: center 35%; }
.foto-destaque-info { position: absolute; left: 18px; bottom: 18px; display: grid; gap: 2px; padding: 12px 18px; border-radius: 16px; text-align: left; }
.foto-destaque-info small { font-size: .66rem; color: #cfcfca; }
.foto-destaque-info strong { font-family: "Instrument Serif", Georgia, serif; font-style: italic; font-weight: 400; font-size: 1.7rem; letter-spacing: -.01em; color: var(--ink); }
.foto-destaque-ver { position: absolute; right: 18px; bottom: 18px; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 18px; border-radius: 99px; font-size: .76rem; font-weight: 500; color: var(--ink); }
.foto-destaque-ver svg { width: 14px; height: 14px; }

/* 3. Mural com foto central */
.foto-mural-topo { text-align: center; margin-bottom: 30px; }
.foto-mural-topo p { margin-inline: auto; }
.foto-mural { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: clamp(8px, 1.2vw, 16px); }
.foto-mural-item { display: block; padding: 0; border: 0; border-radius: 14px; overflow: hidden; aspect-ratio: 1; background: #101010; box-shadow: 0 0 0 1px rgb(255 255 255 / .08); }
.foto-mural-item img { width: 100%; height: 100%; object-fit: cover; transition: scale .5s cubic-bezier(.2, .7, .2, 1); }
.foto-mural-item:is(:hover, :focus-visible) img { scale: 1.06; }
.foto-mural-centro { grid-column: 3 / span 2; grid-row: 2 / span 2; position: relative; aspect-ratio: auto; border-radius: 22px; box-shadow: 0 0 0 1px rgb(255 255 255 / .14), 0 24px 60px rgb(84 124 90 / .25); }
.foto-mural-centro .foto-destaque-info { left: 12px; right: 12px; bottom: 12px; }
.foto-mural-centro .foto-destaque-info strong { font-size: 1.4rem; }

/* 4. Galeria completa, com filtro por projeto */
.foto-galeria-topo { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 18px 40px; margin-bottom: 24px; scroll-margin-top: 24px; }
.foto-filtros { display: flex; flex-wrap: wrap; gap: 6px; }
.foto-filtro {
  min-height: 40px; padding: 0 16px; border-radius: 99px; border: 1px solid var(--vidro-borda);
  background: var(--vidro); color: #cfcfca; font-size: .74rem; font-weight: 500; transition: background .25s, color .25s;
}
.foto-filtro:hover { color: var(--ink); background: rgb(255 255 255 / .08); }
.foto-filtro[aria-pressed="true"] { background: var(--ink); color: #0a0a0a; border-color: var(--ink); }
.foto-grade { columns: 4; column-gap: 14px; }
.foto-grade-item {
  display: block; width: 100%; margin: 0 0 14px; padding: 0; border: 0; border-radius: 16px; overflow: hidden;
  break-inside: avoid; background: #101010; box-shadow: 0 0 0 1px rgb(255 255 255 / .08);
  animation: foto-entra .6s cubic-bezier(.2, .7, .2, 1) both; animation-delay: calc(min(var(--i), 12) * 45ms);
}
.foto-grade-item img { width: 100%; height: auto; transition: scale .5s cubic-bezier(.2, .7, .2, 1); }
.foto-grade-item:is(:hover, :focus-visible) img { scale: 1.04; }
@keyframes foto-entra { from { opacity: 0; translate: 0 22px; } to { opacity: 1; translate: 0 0; } }

/* 5. Fotos flutuantes em volta da frase */
.foto-flutua { position: relative; height: clamp(560px, 52vw, 680px); }
.foto-flutua-item { position: absolute; left: calc(var(--x) * 1% - var(--x) / 100 * var(--t)); top: calc(var(--y) * 1% - var(--y) / 100 * var(--t)); width: var(--t); aspect-ratio: 1; padding: 0; border: 0; border-radius: 18px; overflow: hidden; background: #101010; box-shadow: 0 0 0 1px rgb(255 255 255 / .1); }
.foto-flutua-item img { width: 100%; height: 100%; object-fit: cover; }
.foto-flutua { --escala: 1.75; }
.foto-flutua-texto { position: absolute; inset: 33% 0 33%; display: grid; place-content: center; justify-items: center; text-align: center; }
.foto-flutua-texto .daytake-primary { margin-top: 22px; }

@media (max-width: 759px) {
  .foto-painel { gap: 56px; }
  .foto-painel h3 { font-size: 2rem; }
  .foto-painel p { font-size: .82rem; }
  .foto-carta-nome { font-size: .78rem; padding: 3px 6px; left: 5px; right: 5px; bottom: 5px; }
  .foto-destaque-quadro { aspect-ratio: 4 / 5; }
  .foto-destaque-info { left: 10px; bottom: 10px; padding: 9px 13px; }
  .foto-destaque-info strong { font-size: 1.3rem; }
  .foto-destaque-ver { right: 10px; top: 10px; bottom: auto; min-height: 40px; padding: 0 14px; }
  .foto-mural { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .foto-mural-centro { grid-column: 2 / span 2; }
  .foto-mural-extra { display: none; }
  .foto-flutua { height: 560px; }
  .foto-flutua { --escala: .95; }
  .foto-grade { columns: 2; column-gap: 10px; }
  .foto-grade-item { margin-bottom: 10px; border-radius: 12px; }
  .foto-filtro { min-height: 38px; padding: 0 13px; }
  .foto-leque-mesa { --carta: 92px; }
  .foto-flutua-item:nth-child(even) { display: none; }
  .foto-flutua-texto { inset: 35% 0 35%; }
}
@media (prefers-reduced-motion: reduce) {
  .foto-carta, .foto-mural-item img { transition: none; }
  .foto-grade-item { animation: none; }
}
`;

// Capa de cada projeto no leque (posição da foto dentro do projeto); as demais usam a primeira.
const capas: Record<string, number> = { kopa: 3, nras: 3, estudio: 1, editorial: 3 };

/** Aba de fotografia: leque de capas, destaque, mural, galeria completa e fotos flutuantes. */
export function FotografiaPainel({ projetos, aoAbrir }: {
  projetos: ProjetoFoto[];
  aoAbrir: (foto: Fotografia) => void;
}) {
  const raiz = useRef<HTMLDivElement>(null);
  const [filtro, setFiltro] = useState("todos");
  const fotos = projetos.flatMap(projeto => projeto.fotos);
  const capasLeque = projetos.map(projeto => projeto.fotos[capas[projeto.slug] ?? 0] ?? projeto.fotos[0]);
  const meio = (capasLeque.length - 1) / 2;
  const editorial = projetos.find(projeto => projeto.slug === "editorial")?.fotos ?? fotos;
  const destaque = editorial[36] ?? fotos[0];
  const centro = projetos.find(projeto => projeto.slug === "nras")?.fotos[2] ?? fotos[1];
  // 6 colunas x 4 linhas com o centro ocupando 2 x 2: sobram 20 casas pequenas.
  // Fotos espalhadas por todos os projetos, em passos regulares.
  const espalha = (quantas: number, desvio: number) =>
    Array.from({ length: quantas }, (_, i) => fotos[Math.floor((i * fotos.length) / quantas + desvio) % fotos.length]);
  const mural = espalha(20, 1);
  const nuvem = flutuantes.map((pos, i) => ({ ...pos, foto: espalha(flutuantes.length, 3)[i] }));
  const galeria = filtro === "todos" ? fotos : projetos.find(projeto => projeto.slug === filtro)?.fotos ?? [];

  // A galeria muda de altura com o filtro; as animações abaixo dela recalculam as posições.
  useEffect(() => { ScrollTrigger.refresh(); }, [filtro]);

  function abreProjeto(slug: string) {
    setFiltro(slug);
    raiz.current?.querySelector(".foto-galeria-topo")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  useGSAP(() => {
    const seletor = gsap.utils.selector(raiz);
    const cartas = seletor(".foto-carta-pos") as HTMLElement[];
    const mesa = seletor(".foto-leque-mesa")[0] as HTMLElement;

    // Posição final de cada carta no leque, calculada pela largura disponível.
    const leque = (i: number) => {
      const largura = cartas[0].offsetWidth;
      const passo = Math.min(largura * .66, (mesa.clientWidth - largura) / (cartas.length - 1));
      const d = i - meio;
      return { x: d * passo, y: d * d * 5, rotation: d * 6 };
    };

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: reduce)", () => {
      cartas.forEach((carta, i) => gsap.set(carta, leque(i)));
    });
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // 1. As cartas saem da pilha e se abrem em leque.
      gsap.timeline({
        scrollTrigger: { trigger: mesa, start: "top 85%", end: "center 55%", scrub: .6, invalidateOnRefresh: true },
      }).fromTo(cartas,
        { x: 0, y: 40, rotation: i => (i % 2 ? 4 : -4) * (i / cartas.length), scale: .86 },
        { x: i => leque(i).x, y: i => leque(i).y, rotation: i => leque(i).rotation, scale: 1, ease: "power2.out", stagger: .03 });

      // 2. O destaque cresce de um cartão estreito até o banner inteiro.
      const quadro = seletor(".foto-destaque-quadro")[0];
      gsap.timeline({
        scrollTrigger: { trigger: quadro, start: "top 92%", end: "center 52%", scrub: .5 },
      }).fromTo(quadro, { clipPath: "inset(10% 32% 10% 32% round 24px)" },
        { clipPath: "inset(0% 0% 0% 0% round 24px)", ease: "none" }, 0)
        .fromTo(seletor(".foto-destaque-quadro img"), { scale: 1.3 }, { scale: 1, ease: "none" }, 0)
        .fromTo(seletor(".foto-destaque-quadro .foto-vidro"), { autoAlpha: 0, y: 14 },
          { autoAlpha: 1, y: 0, duration: .25, stagger: .05 }, .7);

      // 3. O mural entra em ondas a partir do centro, e a foto central cresce no próprio lugar.
      const itens = seletor(".foto-mural-item:not(.foto-mural-centro)");
      gsap.timeline({
        scrollTrigger: { trigger: seletor(".foto-mural")[0], start: "top 85%", end: "center 55%", scrub: .5 },
      }).fromTo(itens, { autoAlpha: 0, scale: .7 },
        { autoAlpha: 1, scale: 1, ease: "power2.out", stagger: { each: .025, from: "center", grid: "auto" } }, 0)
        .fromTo(seletor(".foto-mural-centro"), { scale: .55, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, ease: "back.out(1.2)", duration: .5 }, .15);

      // 4. As fotos flutuantes surgem e depois oscilam devagar, sempre longe da frase.
      const nuvemItens = seletor(".foto-flutua-item");
      gsap.fromTo(nuvemItens, { autoAlpha: 0, scale: .6 }, {
        autoAlpha: 1, scale: 1, ease: "back.out(1.4)", duration: .6, stagger: .04,
        scrollTrigger: { trigger: seletor(".foto-flutua")[0], start: "top 75%", once: true },
      });
      nuvemItens.forEach((item: HTMLElement, i: number) => {
        gsap.to(item, { y: i % 2 ? 9 : -9, duration: 2.6 + (i % 4) * .4, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });
    });
    ScrollTrigger.refresh();
    return () => mm.revert();
  }, { scope: raiz });

  return (
    <div className="foto-painel" ref={raiz}>
      <style>{estilos}</style>

      <div className="foto-leque">
        <h3>Cada ensaio,<br /><span>uma história.</span></h3>
        <p>Fotografias tiradas e editadas por mim. Toque em um projeto para ver todas as fotos dele.</p>
        <div className="foto-leque-mesa">
          {capasLeque.map((capa, i) =>
            <div className="foto-carta-pos" key={capa.projeto} style={{ zIndex: 10 - Math.round(Math.abs(i - meio)) }}>
              <button type="button" className="foto-carta" aria-label={"Ver as fotos do projeto " + capa.title} onClick={() => abreProjeto(capa.projeto)}>
                <img src={capa.mini} alt={"Capa do projeto " + capa.title} width={capa.width} height={capa.height} loading="lazy" />
                <span className="foto-carta-nome foto-vidro">{capa.title}</span>
              </button>
            </div>)}
        </div>
      </div>

      <div className="foto-destaque">
        <div className="foto-destaque-topo">
          <h3>Por trás<br />de cada <span>clique.</span></h3>
          <p>Do ensaio à edição final, cada imagem é tratada para contar a mesma história.</p>
        </div>
        <button type="button" className="foto-destaque-quadro" aria-label={"Ver " + destaque.title} onClick={() => aoAbrir(destaque)}>
          <img src={destaque.src} alt={destaque.description} width={destaque.width} height={destaque.height} loading="lazy" />
          <span className="foto-destaque-info foto-vidro"><small>Projeto em destaque</small><strong>{destaque.title}</strong></span>
          <span className="foto-destaque-ver foto-vidro">Ver ensaio <ArrowUpRight aria-hidden="true" /></span>
        </button>
      </div>

      <div>
        <div className="foto-mural-topo">
          <h3>Um olhar para<br />cada <span>projeto.</span></h3>
        </div>
        <div className="foto-mural">
          <button type="button" className="foto-mural-item foto-mural-centro" aria-label={"Ver " + centro.title} onClick={() => aoAbrir(centro)}>
            <img src={centro.src} alt={centro.description} loading="lazy" />
            <span className="foto-destaque-info foto-vidro"><small>Fotografia</small><strong>{centro.title}</strong></span>
          </button>
          {/* No celular a grade tem 4 colunas: ficam 12 casas pequenas e as 8 últimas somem. */}
          {mural.map((foto, i) =>
            <button type="button" className={"foto-mural-item" + (i >= 12 ? " foto-mural-extra" : "")} key={i}
              aria-label={"Ver " + foto.title} onClick={() => aoAbrir(foto)}>
              <img src={foto.mini} alt={foto.description} loading="lazy" />
            </button>)}
        </div>
      </div>

      <div className="foto-galeria">
        <div className="foto-galeria-topo">
          <h3>Todas as<br /><span>fotografias.</span></h3>
          <div className="foto-filtros" role="group" aria-label="Filtrar por projeto">
            {[{ slug: "todos", nome: "Todos" }, ...projetos].map(projeto =>
              <button type="button" className="foto-filtro" key={projeto.slug} aria-pressed={filtro === projeto.slug}
                onClick={() => setFiltro(projeto.slug)}>{projeto.nome}</button>)}
          </div>
        </div>
        <div className="foto-grade" key={filtro}>
          {galeria.map((foto, i) =>
            <button type="button" className="foto-grade-item" key={foto.src} style={{ "--i": i } as CSSProperties}
              aria-label={"Ampliar: " + foto.description} onClick={() => aoAbrir(foto)}>
              <img src={foto.mini} alt={foto.description} width={foto.width} height={foto.height} loading="lazy" />
            </button>)}
        </div>
      </div>

      <div className="foto-flutua">
        {nuvem.map((item, i) =>
          <button type="button" className="foto-flutua-item" key={i} aria-label={"Ver " + item.foto.title}
            style={{ "--t": "calc(" + item.t + "px * var(--escala))", "--x": item.x, "--y": item.y } as CSSProperties}
            onClick={() => aoAbrir(item.foto)}>
            <img src={item.foto.mini} alt="" loading="lazy" />
          </button>)}
        <div className="foto-flutua-texto">
          <h3>Vamos criar<br />o seu <span>projeto?</span></h3>
          <a className="daytake-primary" href="https://wa.me/5511989135902" target="_blank" rel="noreferrer">Pedir orçamento <ArrowRight aria-hidden="true" /></a>
        </div>
      </div>
    </div>
  );
}
