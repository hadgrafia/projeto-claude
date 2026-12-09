import { useEffect, useRef, type CSSProperties } from "react";
import { arquivo, posicao, type Formato, type Trabalho } from "@/dados/trabalhos";

/*
 * Capa + loop mudo que toca sozinho quando o cartão aparece na tela.
 *
 * Celulares travam quando decodificam muitos vídeos ao mesmo tempo, então um "maestro" único
 * decide quais tocam: só os que estão bem visíveis, os maiores primeiro, e no máximo
 * LIMITE_CELULAR (ou LIMITE_COMPUTADOR) de uma vez. Os outros voltam para a capa.
 * Tudo pausa quando um vídeo é aberto (pausaLoops) ou quando a pessoa pede menos movimento.
 */

const VERSAO = "2"; // muda quando os loops são regerados, para o navegador não usar a cópia antiga
const LIMITE_CELULAR = 3;
const LIMITE_COMPUTADOR = 6;

type Registro = { fonte: string; fracao: number };
const registros = new Map<HTMLVideoElement, Registro>();
let observador: IntersectionObserver | null = null;
let pausaGeral = false;
let agendado = 0;

const semMovimento = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

// Quadros escondidos (por exemplo, os cortes do showreel que não estão no ar) não contam.
const escondido = (v: HTMLVideoElement) => {
  const quadro = v.closest<HTMLElement>(".reel-quadro");
  return !!quadro && quadro.style.visibility === "hidden";
};

function decide() {
  agendado = 0;
  const limite = matchMedia("(max-width: 760px)").matches ? LIMITE_CELULAR : LIMITE_COMPUTADOR;
  const livre = !pausaGeral && !semMovimento();
  const escolhidos = new Set(
    livre
      ? [...registros]
          .filter(([v, r]) => r.fracao >= 0.5 && !escondido(v))
          .map(([v, r]) => ({ v, peso: r.fracao * v.clientWidth * v.clientHeight }))
          .sort((a, b) => b.peso - a.peso)
          .slice(0, limite)
          .map(x => x.v)
      : [],
  );
  registros.forEach((r, v) => {
    // Os cortes do showreel trocam a cada 1,5 s: carregam todos juntos assim que a seção aparece.
    if (livre && r.fracao > 0 && v.closest(".reel-quadro") && !v.getAttribute("src")) {
      v.preload = "auto";
      v.src = r.fonte;
    }
    if (escolhidos.has(v)) {
      if (!v.getAttribute("src")) v.src = r.fonte;
      if (v.paused) v.play().catch(() => {});
    } else if (!v.paused) {
      v.pause();
      delete v.dataset.tocando; // volta para a capa em vez de mostrar um quadro parado
    }
  });
}

/** Pede uma nova decisão de quais loops tocam (no próximo quadro). */
export function reavaliaLoops() {
  if (!agendado) agendado = requestAnimationFrame(decide);
}

/** Pausa (ou libera) todos os loops da página, por exemplo enquanto a janela de vídeo está aberta. */
export function pausaLoops(pausar: boolean) {
  if (pausar === pausaGeral) return;
  pausaGeral = pausar;
  reavaliaLoops();
}

function registra(v: HTMLVideoElement, fonte: string) {
  observador ??= new IntersectionObserver(entradas => {
    entradas.forEach(e => {
      const r = registros.get(e.target as HTMLVideoElement);
      if (r) r.fracao = e.isIntersecting ? e.intersectionRatio : 0;
    });
    reavaliaLoops();
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
  registros.set(v, { fonte, fracao: 0 });
  observador.observe(v);
  return () => { observador?.unobserve(v); registros.delete(v); reavaliaLoops(); };
}

export function MidiaViva({ t, f, className = "", alt = "" }: { t: Trabalho; f: Formato; className?: string; alt?: string }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    return registra(v, `${arquivo(t, f, "loop.mp4")}?v=${VERSAO}`);
  }, [t, f]);

  const estilo: CSSProperties = { objectPosition: posicao(t, f) };
  return <>
    <img className={"midia-capa " + className} src={arquivo(t, f, "capa.jpg")} alt={alt} style={estilo}
      loading="lazy" decoding="async" onError={e => e.currentTarget.setAttribute("data-falhou", "")} />
    <video ref={video} className={"midia-loop " + className} style={estilo} muted loop playsInline preload="none"
      aria-hidden="true" disablePictureInPicture
      onPlaying={e => { e.currentTarget.dataset.tocando = ""; }}
      onWaiting={e => { delete e.currentTarget.dataset.tocando; }} />
  </>;
}

export const estilosMidia = `
.midia-loop { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .4s; pointer-events: none; }
.midia-loop[data-tocando] { opacity: 1; }
.midia-capa[data-falhou] { visibility: hidden; }
`;
