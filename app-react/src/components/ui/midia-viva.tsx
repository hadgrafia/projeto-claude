import { useEffect, useRef, type CSSProperties } from "react";
import { arquivo, posicao, type Formato, type Trabalho } from "@/dados/trabalhos";

/*
 * Capa + loop mudo que toca sozinho quando o cartão aparece na tela.
 *
 * Todos os cartões visíveis rodam ao mesmo tempo. Para o celular dar conta, cada cartão usa o loop
 * do tamanho em que aparece: os pequenos pegam a versão leve (540p) e os grandes o loop em 1080p.
 * Um "maestro" único dá o play nos visíveis e pausa os que saíram da tela; tudo pausa quando um
 * vídeo é aberto (pausaLoops) ou quando a pessoa pede menos movimento.
 */

// Teto de segurança de vídeos tocando juntos (bem acima do que cabe numa tela).
const LIMITE_CELULAR = 10;
const LIMITE_COMPUTADOR = 32;

type Registro = { leve: string; cheio: string; fracao: number };
const registros = new Map<HTMLVideoElement, Registro>();
let observador: IntersectionObserver | null = null;
let pausaGeral = false;
let agendado = 0;

const semMovimento = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

// Cartão pequeno na tela (em pixels reais) usa o loop leve (540p); grande usa o loop cheio (1080p).
const fonteDe = (v: HTMLVideoElement, r: Registro) =>
  Math.min(v.clientWidth, v.clientHeight) * Math.min(devicePixelRatio || 1, 2) <= 720 ? r.leve : r.cheio;

function decide() {
  agendado = 0;
  const limite = matchMedia("(max-width: 760px)").matches ? LIMITE_CELULAR : LIMITE_COMPUTADOR;
  const livre = !pausaGeral && !semMovimento();
  const escolhidos = new Set(
    livre
      ? [...registros]
          .filter(([, r]) => r.fracao >= 0.15)
          .map(([v, r]) => ({ v, peso: r.fracao * v.clientWidth * v.clientHeight }))
          .sort((a, b) => b.peso - a.peso)
          .slice(0, limite)
          .map(x => x.v)
      : [],
  );
  registros.forEach((r, v) => {
    if (escolhidos.has(v)) {
      if (!v.getAttribute("src")) { v.preload = "auto"; v.src = fonteDe(v, r); }
      if (v.paused) v.play().catch(() => {});
    } else if (!v.paused) {
      v.pause(); // continua mostrando o último quadro, sem piscar para a capa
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

function registra(v: HTMLVideoElement, leve: string, cheio: string) {
  observador ??= new IntersectionObserver(entradas => {
    entradas.forEach(e => {
      const r = registros.get(e.target as HTMLVideoElement);
      if (r) r.fracao = e.isIntersecting ? e.intersectionRatio : 0;
    });
    reavaliaLoops();
  // A margem faz o vídeo carregar e começar um pouco antes de entrar na tela, sem atraso.
  }, { threshold: [0, 0.15, 0.5, 1], rootMargin: "35% 0px" });
  registros.set(v, { leve, cheio, fracao: 0 });
  observador.observe(v);
  return () => { observador?.unobserve(v); registros.delete(v); reavaliaLoops(); };
}

export function MidiaViva({ t, f, className = "", alt = "" }: { t: Trabalho; f: Formato; className?: string; alt?: string }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    return registra(v, arquivo(t, f, "leve.mp4"), arquivo(t, f, "loop.mp4"));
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
