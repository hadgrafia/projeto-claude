import { useEffect, useRef, type CSSProperties } from "react";
import { arquivo, posicao, type Formato, type Trabalho } from "@/dados/trabalhos";

/*
 * Capa + loop mudo que toca sozinho quando o cartão aparece na tela.
 * Um único IntersectionObserver acompanha todos os cartões; só tocam os que estão visíveis,
 * e todos pausam quando um vídeo é aberto (pausaLoops) ou quando a pessoa pede menos movimento.
 */

const avisos = new WeakMap<Element, (visivel: boolean) => void>();
let observador: IntersectionObserver | null = null;
const observa = (el: Element, aviso: (visivel: boolean) => void) => {
  observador ??= new IntersectionObserver(
    entradas => entradas.forEach(e => avisos.get(e.target)?.(e.isIntersecting)),
    { threshold: 0.2, rootMargin: "80px 0px" },
  );
  avisos.set(el, aviso);
  observador.observe(el);
  return () => { observador?.unobserve(el); avisos.delete(el); };
};

let pausaGeral = false;
const ouvintes = new Set<() => void>();
/** Pausa (ou libera) todos os loops da página, por exemplo enquanto a janela de vídeo está aberta. */
export function pausaLoops(pausar: boolean) {
  if (pausar === pausaGeral) return;
  pausaGeral = pausar;
  ouvintes.forEach(f => f());
}

const semMovimento = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

export function MidiaViva({ t, f, className = "", alt = "" }: { t: Trabalho; f: Formato; className?: string; alt?: string }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let visivel = false;
    const aplica = () => {
      if (visivel && !pausaGeral && !semMovimento()) {
        if (!v.getAttribute("src")) v.src = arquivo(t, f, "loop.mp4");
        v.play().catch(() => {});
      } else if (!v.paused) v.pause();
    };
    ouvintes.add(aplica);
    const solta = observa(v, vis => { visivel = vis; aplica(); });
    return () => { ouvintes.delete(aplica); solta(); };
  }, [t, f]);

  const estilo: CSSProperties = { objectPosition: posicao(t, f) };
  return <>
    <img className={"midia-capa " + className} src={arquivo(t, f, "capa.jpg")} alt={alt} style={estilo}
      loading="lazy" decoding="async" onError={e => e.currentTarget.setAttribute("data-falhou", "")} />
    <video ref={video} className={"midia-loop " + className} style={estilo} muted loop playsInline preload="none"
      aria-hidden="true" disablePictureInPicture
      onPlaying={e => { e.currentTarget.dataset.tocando = ""; }} />
  </>;
}

export const estilosMidia = `
.midia-loop { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .4s; pointer-events: none; }
.midia-loop[data-tocando] { opacity: 1; }
.midia-capa[data-falhou] { visibility: hidden; }
`;
