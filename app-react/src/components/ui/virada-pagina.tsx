import { useEffect, useRef } from "react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

gsap.registerPlugin(DrawSVGPlugin);

// Traço sinuoso e grosso que cobre a tela inteira. Em um quadro de 1000 × 1000 com corte "slice",
// as passagens horizontais ficam a 230 unidades de distância e o traço tem 360 de espessura,
// então não sobra fresta entre elas em nenhuma proporção de tela.
const CAMINHO =
  "M -260 40 C 120 -40 420 160 760 60 S 1160 40 1260 180 " +
  "C 1120 330 820 190 520 300 S -40 250 -260 420 " +
  "C 40 560 360 430 640 540 S 1100 470 1260 640 " +
  "C 1080 800 760 650 460 780 S -60 740 -260 900 " +
  "C 120 1060 520 940 1260 1080";

const CORES = ["#b9d3a8", "#f4f4f2"];

/**
 * Virada de página no estilo da referência: ao clicar em um link interno, o traço desenha
 * por cima da página, a rolagem salta para o destino por baixo dele e o traço se recolhe
 * pela ponta, revelando a nova parte. Na primeira carga, o traço já começa cobrindo a tela.
 */
export function ViradaPagina({ raiz }: { raiz: React.RefObject<HTMLElement | null> }) {
  const tela = useRef<SVGSVGElement>(null);
  const traco = useRef<SVGPathElement>(null);

  useEffect(() => {
    const svg = tela.current, path = traco.current, area = raiz.current;
    if (!svg || !path || !area) return;
    const reduzido = matchMedia("(prefers-reduced-motion: reduce)");
    let vez = 0, ocupado = false;

    const recolhe = () => gsap.timeline({ onComplete: () => { gsap.set(svg, { autoAlpha: 0 }); ocupado = false; } })
      .to(path, { drawSVG: "100% 100%", duration: .95, ease: "power3.inOut" });

    // Entrada: a página aparece por trás do traço que se recolhe.
    if (reduzido.matches) gsap.set(svg, { autoAlpha: 0 });
    else {
      ocupado = true;
      gsap.set(path, { stroke: CORES[1], drawSVG: "0% 100%" });
      gsap.set(svg, { autoAlpha: 1 });
      gsap.delayedCall(.25, recolhe);
    }

    const aoClicar = (evento: MouseEvent) => {
      if (evento.defaultPrevented || evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey) return;
      const link = (evento.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || !area.contains(link)) return;
      const id = link.getAttribute("href")!.slice(1);
      const destino = id ? document.getElementById(id) : null;
      if (!destino) return;
      evento.preventDefault();
      const salta = () => {
        const y = id === "top" ? 0 : destino.getBoundingClientRect().top + scrollY;
        scrollTo({ top: y, behavior: "instant" });
        history.replaceState(null, "", "#" + id);
      };
      if (reduzido.matches) { salta(); return; }
      if (ocupado) return;
      ocupado = true;
      gsap.set(path, { stroke: CORES[vez++ % CORES.length], drawSVG: "0% 0%" });
      gsap.set(svg, { autoAlpha: 1 });
      gsap.timeline()
        .to(path, { drawSVG: "0% 100%", duration: .9, ease: "power3.inOut" })
        .add(salta)
        .add(recolhe, "+=.12");
    };
    document.addEventListener("click", aoClicar);
    return () => document.removeEventListener("click", aoClicar);
  }, [raiz]);

  return (
    <svg ref={tela} className="virada-pagina" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path ref={traco} d={CAMINHO} fill="none" strokeWidth="360" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
