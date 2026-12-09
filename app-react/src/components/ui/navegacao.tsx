import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

// Seções que acendem cada link do menu do topo.
const grupos: Record<string, string[]> = {
  trabalhos: ["library", "showreel", "trabalhos", "antes-depois"],
  processo: ["processo"],
  pacotes: ["pacotes"],
  sobre: ["sobre"],
};

/** Diz se a página já rolou e qual link do menu corresponde à seção visível. */
export function useNavegacao() {
  const [rolou, setRolou] = useState(false);
  const [longe, setLonge] = useState(false);
  const [ativo, setAtivo] = useState("");

  useEffect(() => {
    let quadro = 0;
    const mede = () => {
      quadro = 0;
      setRolou(window.scrollY > 12);
      setLonge(window.scrollY > window.innerHeight * 0.6);
    };
    const aoRolar = () => { if (!quadro) quadro = requestAnimationFrame(mede); };
    mede();
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
    };
  }, []);

  useEffect(() => {
    const secoes = document.querySelectorAll<HTMLElement>(".daytake main > section");
    const observador = new IntersectionObserver(entradas => {
      entradas.forEach(entrada => {
        if (!entrada.isIntersecting) return;
        const id = entrada.target.id;
        setAtivo(Object.keys(grupos).find(link => grupos[link].includes(id)) ?? "");
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    secoes.forEach(secao => observador.observe(secao));
    return () => observador.disconnect();
  }, []);

  return { rolou, longe, ativo };
}

/** Luz na cor do site que acompanha o mouse (só em telas com mouse). */
export function LuzCursor() {
  const luz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = luz.current;
    if (!el || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alvoX = innerWidth / 2, alvoY = innerHeight / 2, x = alvoX, y = alvoY, quadro = 0;

    const desenha = () => {
      // Com movimento reduzido a luz salta direto para o mouse, sem arrasto.
      x += (alvoX - x) * (calmo ? 1 : 0.18);
      y += (alvoY - y) * (calmo ? 1 : 0.18);
      el.style.setProperty("--luz-x", `${x}px`);
      el.style.setProperty("--luz-y", `${y}px`);
      quadro = Math.abs(alvoX - x) + Math.abs(alvoY - y) > 0.5 ? requestAnimationFrame(desenha) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      alvoX = e.clientX; alvoY = e.clientY;
      el.dataset.acesa = "";
      if (!quadro) quadro = requestAnimationFrame(desenha);
    };
    const sai = () => { delete el.dataset.acesa; };

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", sai);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", sai);
    };
  }, []);

  return <div className="luz-cursor" ref={luz} aria-hidden="true" />;
}

/** Botão flutuante que leva de volta ao começo da página. */
export function VoltarTopo({ visivel }: { visivel: boolean }) {
  const sobe = () => {
    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calmo ? "auto" : "smooth" });
    document.querySelector<HTMLElement>(".daytake-logo")?.focus({ preventScroll: true });
  };
  return (
    <button type="button" className="voltar-topo" data-visivel={visivel || undefined}
      tabIndex={visivel ? 0 : -1} aria-hidden={!visivel} onClick={sobe} aria-label="Voltar para o topo">
      <ArrowUp aria-hidden="true" />
    </button>
  );
}

export const estilosNavegacao = `
/* Luz do cursor: um brilho verde-sálvia que segue o mouse por cima das seções. */
.luz-cursor {
  --luz-x: 50vw; --luz-y: 50vh;
  position: fixed; inset: 0; z-index: 35; pointer-events: none;
  background:
    radial-gradient(620px circle at var(--luz-x) var(--luz-y), rgb(185 211 168 / .24), rgb(185 211 168 / .06) 40%, transparent 65%),
    radial-gradient(170px circle at var(--luz-x) var(--luz-y), rgb(185 211 168 / .22), transparent 70%);
  mix-blend-mode: screen; opacity: 0; transition: opacity .45s;
}
.luz-cursor[data-acesa] { opacity: 1; }
@media (hover: none), (pointer: coarse) { .luz-cursor { display: none; } }
:root[data-theme="light"] .luz-cursor { mix-blend-mode: multiply; }

/* Menu fixo: ao rolar, ganha fundo de vidro, fica mais baixo e marca a seção atual. */
.daytake .daytake-header { transition: min-height .3s, background .3s, box-shadow .3s; }
.daytake .daytake-header::before {
  content: ""; position: absolute; inset: 0 calc(50% - 50vw); z-index: -1;
  background: rgb(8 8 8 / .72); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--vidro-borda); opacity: 0; transition: opacity .3s;
}
.daytake .daytake-header[data-rolou] { min-height: 62px; background: none; }
.daytake .daytake-header[data-rolou]::before { opacity: 1; }
.daytake .daytake-header nav a[aria-current] { color: #0d0d0d; background: var(--sage); }
.daytake .daytake-header nav a[aria-current]:hover { color: #0d0d0d; background: var(--sage); }

/* Botão de voltar ao topo. */
.voltar-topo {
  /* Fica à esquerda do botão de contato (60px), alinhado ao centro dele. */
  position: fixed; right: calc(clamp(16px, 2.4vw, 30px) + 72px); bottom: calc(clamp(16px, 2.4vw, 30px) + 6px); z-index: 59;
  width: 48px; height: 48px; display: grid; place-items: center; border-radius: 99px;
  color: var(--ink, #f6f6f4); background: var(--vidro, rgb(20 20 20 / .6)); border: 1px solid var(--vidro-borda, rgb(255 255 255 / .18));
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
  box-shadow: 0 10px 28px rgb(0 0 0 / .35); cursor: pointer;
  opacity: 0; translate: 0 14px; pointer-events: none; transition: opacity .3s, translate .3s, scale .2s;
}
.voltar-topo[data-visivel] { opacity: 1; translate: 0 0; pointer-events: auto; }
.voltar-topo:hover { scale: 1.07; color: #0d0d0d; background: var(--sage); }
.voltar-topo:focus-visible { outline: 2px solid var(--focus, var(--sage)); outline-offset: 3px; }
.voltar-topo svg { width: 20px; height: 20px; }
@media (prefers-reduced-motion: reduce) { .voltar-topo, .daytake .daytake-header, .luz-cursor { transition: none; } }
`;
