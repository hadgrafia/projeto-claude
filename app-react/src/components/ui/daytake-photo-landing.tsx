"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  Aperture, ArrowRight, ArrowUpRight, BadgeCheck, Check,
  Crop, Download, Focus, Headphones, Heart, Image as ImageIcon, MapPin,
  MessageCircle, Pause, Play, Shapes, Sparkles, Users, Film,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";
import { X } from "lucide-react";
import "@/fontes.css";
import fotoGiovanna from "@/assets/giovanna.webp?inline";
import {
  AntesDepois, Briefing, ComoFunciona, ContatoFixo, Pacotes, Perguntas, ShowreelAnimado, linkWhats,
} from "@/components/ui/captacao";
import { estilosCaptacao } from "@/components/ui/captacao-estilos";
import { PlayerVideo, TodosTrabalhos, formatoPadrao } from "@/components/ui/trabalhos-videos";
import { estilosTrabalhos } from "@/components/ui/trabalhos-estilos";
import { LuzCursor, VoltarTopo, estilosNavegacao, useNavegacao } from "@/components/ui/navegacao";
import { arquivo, credito, creditoCurto, fotoCategoria, posicao, showreel, trabalhos, type Categoria, type Formato, type Trabalho } from "@/dados/trabalhos";
import { MidiaViva, estilosMidia, pausaLoops } from "@/components/ui/midia-viva";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin, MotionPathPlugin);

type Theme = "light" | "dark";

function usePreviewTheme(defaultTheme: Theme) {
  const [theme, setTheme] = useState<Theme>(() => {
    const requested = new URLSearchParams(typeof location === "undefined" ? "" : location.search).get("theme");
    return requested === "light" || requested === "dark" ? requested : defaultTheme;
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return { theme, toggleTheme: () => setTheme(current => current === "dark" ? "light" : "dark") };
}

function PreviewDialog({
  label,
  vertical = false,
  largo = false,
  onClose,
  children,
}: {
  label: string;
  vertical?: boolean;
  largo?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function close() {
    dialog.current?.close();
    onClose();
  }

  return (
    <dialog
      ref={dialog}
      className={"preview-dialog" + (vertical ? " preview-dialog-vertical" : "") + (largo ? " preview-dialog-largo" : "")}
      aria-label={label}
      onCancel={event => {
        event.preventDefault();
        close();
      }}
      onClick={event => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="preview-dialog-inner">
        <button
          type="button"
          className="preview-icon-button preview-close"
          aria-label="Fechar"
          onClick={close}
        >
          <X aria-hidden="true" />
        </button>
        {children}
      </div>
    </dialog>
  );
}

const pageStyles = `:root {
  font-family: "Manrope Variable", system-ui, sans-serif;
  font-synthesis: none;
  color-scheme: dark;
  background: var(--page);
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
}

:root[data-theme="dark"] {
  color-scheme: dark;
}

*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }
img { display: block; max-inline-size: 100%; }
button, input { font: inherit; }
button { color: inherit; cursor: pointer; }
button:disabled { cursor: default; }
a { color: inherit; text-decoration: none; }
:where(a, button, input):focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 4px;
}

.preview-icon-button {
  display: inline-grid;
  place-items: center;
  flex: none;
  inline-size: 44px;
  block-size: 44px;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: var(--page);
}

.preview-icon-button:hover:enabled { background: var(--surface); }
.preview-icon-button:disabled { opacity: .4; }
.preview-icon-button svg { inline-size: 18px; block-size: 18px; }

.preview-dialog {
  color: var(--ink);
  background: var(--page);
  border: 1px solid var(--line);
  padding: 0;
  width: min(760px, calc(100% - 28px));
  max-height: calc(100% - 28px);
  overscroll-behavior: contain;
}

.preview-dialog::backdrop { background: rgb(0 0 0 / .85); }
.preview-dialog-inner { position: relative; }
.preview-close { position: absolute; z-index: 1; top: 12px; right: 12px; }

.preview-skip {
  position: fixed;
  top: 8px;
  left: 8px;
  z-index: 30;
  transform: translateY(-150%);
  color: var(--ink);
  background: var(--page);
  padding: 12px 16px;
}

.preview-skip:focus { transform: none; }

.preview-visually-hidden {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  white-space: nowrap;
  clip-path: inset(50%);
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto !important;
  }
}
:root {
  scrollbar-gutter: stable;
  --page: #060606;
  --outer: #000000;
  --ink: #f4f4f2;
  --muted: #8e8e89;
  --line: rgb(255 255 255 / .08);
  --surface: #121212;
  --accent: #f4f4f2;
  --accent-ink: #0a0a0a;
  --focus: #b9d3a8;
  --blue: #b9d3a8;
  --about: rgb(255 255 255 / .035);
  --sage: #b9d3a8;
  --vidro: rgb(255 255 255 / .045);
  --vidro-borda: rgb(255 255 255 / .09);
  --feature-blue: rgb(255 255 255 / .05);
  --feature-violet: rgb(255 255 255 / .05);
  --feature-cyan: rgb(255 255 255 / .05);
}
:root[data-theme="dark"] {
  --page: #060606;
  --outer: #000000;
  --ink: #f4f4f2;
  --muted: #8e8e89;
  --line: rgb(255 255 255 / .08);
  --surface: #121212;
  --accent: #f4f4f2;
  --accent-ink: #0a0a0a;
  --focus: #b9d3a8;
  --blue: #b9d3a8;
  --about: rgb(255 255 255 / .035);
  --sage: #b9d3a8;
  --vidro: rgb(255 255 255 / .045);
  --vidro-borda: rgb(255 255 255 / .09);
  --feature-blue: rgb(255 255 255 / .05);
  --feature-violet: rgb(255 255 255 / .05);
  --feature-cyan: rgb(255 255 255 / .05);
}
html { background: var(--outer); scroll-padding-top: 24px; }
body { background: var(--outer); overflow-x: clip; }
::selection { background: var(--sage); color: #0a0a0a; }
.daytake {
  width: min(1360px, calc(100% - 56px));
  margin: 28px auto;
  background: var(--page);
  border-radius: 18px;
  overflow-x: clip;
  box-shadow: 0 28px 90px rgb(0 0 0 / .1);
  color: var(--ink);
}
.daytake-wrap { width: calc(100% - clamp(36px, 8vw, 128px)); max-width: 1180px; margin-inline: auto; }
.daytake-window-bar {
  height: 34px; border-bottom: 1px solid var(--line);
  display: flex; align-items: center; justify-content: space-between;
  padding-inline: 18px; font-size: 10px; color: var(--muted);
}
.daytake-window-bar > span:first-child { display: flex; gap: 6px; }
.daytake-window-bar i { width: 7px; height: 7px; background: #cfcfcb; border-radius: 50%; }
.daytake-window-bar i:first-child { background: var(--sage); }
.daytake-window-bar svg { width: 11px; height: 11px; opacity: .5; }
.daytake-header {
  position: relative; z-index: 5; min-height: 82px;
  display: flex; justify-content: space-between; align-items: center; gap: 24px;
}
.daytake-logo { display: inline-flex; gap: 8px; align-items: center; font-size: 1.4rem; font-weight: 850; letter-spacing: -.04em; }
.daytake-logo svg { width: 29px; height: 29px; padding: 3px; color: #0d0d0d; background: var(--sage); border-radius: 50%; stroke-width: 2.3; }
.daytake-header nav { display: flex; align-items: center; gap: 32px; font-size: .78rem; font-weight: 700; }
.daytake-header nav a { min-height: 44px; display: grid; align-items: center; }
.daytake-header nav a:hover, .daytake-footer nav a:hover { color: var(--blue); }
.daytake-header .preview-icon-button { width: 36px; height: 36px; min-height: 44px; min-width: 44px; border: 0; background: transparent; }
.daytake-hero {
  position: relative; isolation: isolate; display: flex; align-items: center;
  min-height: clamp(500px, 43vw, 630px); overflow: clip; background: var(--page);
}
.daytake-hero-content { position: relative; z-index: 2; padding: 30px 0 70px; pointer-events: none; }
.daytake-hero-content a { pointer-events: auto; }
.daytake h1, .daytake h2 { margin: 0; font-weight: 800; letter-spacing: -.04em; text-wrap: balance; }
.daytake h1 { font-size: clamp(3rem, 5.6vw, 5.25rem); line-height: 1.05; }
.daytake h2 { font-size: clamp(2rem, 3.1vw, 3.1rem); line-height: 1.14; }
.daytake-hero p { max-width: 32ch; margin: 23px 0 29px; font-size: clamp(.96rem, 1.3vw, 1.13rem); line-height: 1.65; color: var(--muted); }
.daytake-primary {
  display: inline-flex; align-items: center; justify-content: center; gap: 15px;
  min-height: 48px; padding: 12px 24px; border: 0; border-radius: 99px;
  background: var(--accent); color: var(--accent-ink); font-size: .82rem; font-weight: 750;
  transition: box-shadow .2s, translate .2s;
}
.daytake-primary:hover { box-shadow: 0 6px 22px rgb(200 255 46 / .45); translate: 0 -1px; }
.daytake-primary svg { width: 15px; height: 15px; }
.daytake-counter { display: flex; align-items: center; gap: 12px; margin-top: 34px; }
.daytake-counter-icon { width: 39px; height: 39px; display: grid; place-items: center; border: 1px solid var(--line); border-radius: 50%; }
.daytake-counter-icon svg { width: 17px; height: 17px; color: var(--muted); }
.daytake-counter small { display: block; font-size: .66rem; color: var(--muted); margin-bottom: 3px; }
.daytake-counter strong { font-size: 1.1rem; font-weight: 800; font-variant-numeric: tabular-nums; letter-spacing: -.02em; }
.daytake-hero-foot { position: absolute; z-index: 3; left: 0; right: 0; bottom: 20px; display: flex; align-items: center; justify-content: space-between; font-size: .68rem; color: var(--muted); }
.daytake-hero-foot a { min-height: 44px; display: flex; align-items: center; gap: 10px; }
.daytake-hero-foot svg { width: 12px; height: 12px; }
.daytake-mosaic {
  --mosaic-gap: clamp(10px, 1.35vw, 20px);
  position: absolute; inset: 0 -9% 0 43%;
  display: flex; align-items: center; perspective: 1000px; pointer-events: none;
  mask-image: linear-gradient(90deg, transparent, #000 17%, #000 90%, transparent), linear-gradient(180deg, transparent, #000 19%, #000 80%, transparent);
  mask-composite: intersect;
}
.daytake-mosaic-grid {
  flex: none; width: 110%; height: 860px; display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--mosaic-gap);
  transform-style: preserve-3d; transform: rotateX(18deg) rotateY(-24deg) rotateZ(-12deg) translateZ(-150px);
  transform-origin: 50% 50%;
}
.daytake-mosaic-column { min-width: 0; overflow: visible; }
.daytake-mosaic-track { will-change: transform; }
.daytake-mosaic-set { display: grid; gap: var(--mosaic-gap); padding-bottom: var(--mosaic-gap); }
.daytake-mosaic-tile { position: relative; display: block; overflow: hidden; width: 100%; aspect-ratio: .87; height: auto; border-radius: 13px; background: var(--surface); filter: grayscale(1) contrast(1.08); }
.daytake-mosaic-tile > :is(img, video) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.daytake-mosaic::after { content: ""; position: absolute; inset: 0 auto 0 0; width: 16%; backdrop-filter: blur(8px); mask-image: linear-gradient(90deg, #000, transparent); }
.daytake-features { padding-block: clamp(40px, 4.5vw, 64px); }
.daytake-feature-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(24px, 5.8vw, 90px); }
.daytake-feature { --feature: var(--feature-blue); }
.daytake-feature:nth-child(2) { --feature: var(--feature-violet); }
.daytake-feature:nth-child(3) { --feature: var(--feature-cyan); }
.daytake-feature-icon {
  width: 58px; height: 58px; display: grid; place-items: center; border-radius: 50%; margin-bottom: 23px;
  background: var(--feature); color: var(--accent); box-shadow: 0 7px 18px rgb(0 0 0 / .14);
}
.daytake-feature-icon svg { width: 25px; height: 25px; stroke-width: 1.7; }
.daytake .daytake-feature h2 { max-width: 18ch; font-size: 1.15rem; line-height: 1.3; letter-spacing: -.025em; }
.daytake-feature p { max-width: 32ch; font-size: .82rem; line-height: 1.7; color: var(--muted); margin: 12px 0 0; }

.daytake-library { position: relative; padding: 30px 0 20px; overflow: clip; background: var(--page); }
.daytake-library-heading { text-align: center; margin-bottom: 28px; }
.daytake-library-heading p { margin: 14px 0 0; font-size: .91rem; color: var(--muted); }
.daytake-gallery { --gallery-gap: 16px; --alto: clamp(250px, 25vw, 360px); padding: 20px 0; overflow: clip; }
.daytake-gallery-tilt { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; }
.daytake-gallery-lane { display: flex; overflow-x: auto; overflow-y: hidden; overflow-anchor: none; scrollbar-width: none; padding: 8px 0; overscroll-behavior-x: contain; touch-action: pan-x pan-y; }
.daytake-gallery-lane::-webkit-scrollbar { display: none; }
.daytake-gallery-group { display: flex; flex: none; align-items: center; gap: var(--gallery-gap); padding-right: var(--gallery-gap); }
/* Ritmo da referência: telas médias e estreitas intercaladas com uma tela grande a cada quatro. */
.daytake-photo-arrival { --h: calc(var(--alto) * .78); flex: none; height: var(--h); width: calc(var(--h) * 9 / 16); }
.daytake-photo-arrival.tamanho-grande { --h: var(--alto); }
.daytake-photo-arrival.tamanho-estreito { width: calc(var(--h) * .4); }
.daytake-photo {
  width: 100%; height: 100%; position: relative; padding: 0;
  display: block; border: 0; border-radius: 13px; background: var(--surface); overflow: hidden;
}
.daytake-photo > img { width: 100%; height: 100%; object-fit: cover; object-position: center 35%; filter: grayscale(1) contrast(1.08); transition: scale .45s, filter .45s; }
.daytake-photo:is(:hover, :focus-visible) > img { scale: 1.035; filter: none; }
.daytake-photo::after { content: ""; position: absolute; inset: 45% 0 0; background: linear-gradient(180deg, transparent, rgb(0 0 0 / .62)); pointer-events: none; }
.daytake-photo-badge { position: absolute; display: grid; place-items: center; border-radius: 50%; }
.daytake-category-badge { top: 12px; left: 12px; width: 27px; height: 27px; color: #0d0d0d; background: #f6f6f4; }
.daytake-category-badge svg { width: 13px; height: 13px; }
.daytake-play-badge { bottom: 12px; right: 12px; width: 35px; height: 35px; background: var(--sage); color: #0d0d0d; }
.daytake-play-badge svg { width: 13px; height: 13px; margin-left: 2px; }
.daytake-photo-caption { position: absolute; z-index: 1; left: 14px; right: 54px; bottom: 15px; color: #fff; font-family: "Inter Tight Variable", system-ui, sans-serif; font-weight: 600; font-size: clamp(.82rem, 1vw, .98rem); line-height: 1.2; letter-spacing: -.01em; text-align: left; text-shadow: 0 1px 2px rgb(0 0 0 / .6), 0 2px 12px rgb(0 0 0 / .55); }
.daytake-photo::after { content: ""; position: absolute; inset: 42% 0 0; z-index: 0; background: linear-gradient(180deg, transparent, rgb(0 0 0 / .55) 45%, rgb(0 0 0 / .85)); pointer-events: none; }
/* Nos cartões menores o título sobe para cima do botão de play e usa a largura toda. */
.daytake-photo .daytake-photo-caption { right: 56px; left: 12px; bottom: 14px; }
.tamanho-estreito .daytake-photo .daytake-photo-caption { right: 10px; font-size: .76rem; }
.daytake-photo-caption small { display: block; margin-top: 5px; font-size: .68em; font-weight: 500; letter-spacing: 0; color: rgb(255 255 255 / .82); }
.tamanho-estreito .daytake-play-badge { display: none; }
.daytake-play-badge { z-index: 1; }
.daytake-gallery-footer { display: flex; align-items: center; justify-content: space-between; color: var(--muted); font-size: .68rem; margin-top: 12px; }
.daytake-motion-toggle { display: inline-flex; align-items: center; gap: 7px; min-width: 64px; min-height: 44px; border: 0; background: transparent; color: var(--muted); font-size: .68rem; }
.daytake-motion-toggle:hover { color: var(--blue); }
.daytake-motion-toggle svg { width: 13px; height: 13px; }

.daytake-editorial {
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  align-items: center; column-gap: clamp(32px, 5.5vw, 85px);
  padding-block: 64px; margin-block: 0; position: relative;
}
.daytake-editorial::before {
  content: ""; position: absolute; z-index: 0; top: 60px; bottom: 70px; left: 20%; right: -5%;
  background: linear-gradient(90deg, transparent, var(--about) 45%, var(--about));
  border-radius: 16px; pointer-events: none;
}
.daytake-editorial-figure { margin: 0; min-width: 0; z-index: 1; }
.daytake-editorial-stage { position: relative; isolation: isolate; aspect-ratio: 1 / 1.1; }
.daytake-editorial-media { position: absolute; inset: 0 auto auto 7%; width: 76%; height: 97%; transform-origin: center bottom; }
.daytake-editorial-photo { display: block; padding: 0; border: 0; width: 100%; height: 100%; border-radius: 24px; overflow: hidden; background: #e4e4e1; }
.daytake-editorial-photo img { width: 100%; height: 100%; object-fit: cover; filter: grayscale(1) contrast(1.08); }
.daytake-editorial-question img { filter: grayscale(1) contrast(1.08); }
.daytake-editorial-photo[data-full-frame="true"] img { object-fit: contain; }
.daytake-editorial-open { position: absolute; right: -18px; top: 14px; width: 56px; height: 56px; display: grid; place-items: center; border: 0; border-radius: 50%; background: var(--accent); color: var(--accent-ink); box-shadow: 0 6px 18px rgb(0 0 0 / .18); }
.daytake-editorial-open svg { width: 21px; height: 21px; margin-left: 3px; }
.daytake-editorial-toolbar { position: absolute; top: 24%; left: 0; width: 43px; display: grid; padding: 5px 0; background: rgb(246 246 244 / .85); backdrop-filter: blur(14px); border-radius: 99px; box-shadow: 0 7px 20px rgb(0 0 0 / .12); }
.daytake-editorial-toolbar button, .daytake-editorial-toolbar a { display: grid; place-items: center; width: 43px; height: 39px; padding: 0; border: 0; background: transparent; color: #5f5f5c; }
.daytake-editorial-toolbar svg { width: 16px; height: 16px; }
.daytake-editorial-toolbar [aria-pressed="true"], .daytake-editorial-toolbar :is(a,button):hover { color: #0d0d0d; }
.daytake-audio { position: absolute; z-index: 3; left: 0; bottom: 9%; width: 48%; padding: 10px 12px; border-radius: 11px; background: #0d0d0d; color: #f6f6f4; box-shadow: 0 9px 24px rgb(0 0 0 / .22); }
.daytake-waveform { display: flex; align-items: center; justify-content: space-between; gap: 2px; height: 30px; }
.daytake-waveform i { display: block; flex: 1; max-width: 3px; border-radius: 2px; background: var(--sage); }
.daytake-waveform i:nth-child(n+19) { background: #4a4a48; }
.daytake-audio-meta { display: flex; align-items: center; justify-content: space-between; margin-top: 5px; font-size: .52rem; font-weight: 700; }
.daytake-audio-meta > span:first-child { display: flex; gap: 5px; align-items: center; }
.daytake-audio-progress { position: absolute; left: 0; bottom: 0; width: 62%; height: 3px; background: var(--sage); border-radius: 0 0 0 11px; }
.daytake-editorial-line { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.daytake-editorial-line path { fill: none; stroke: var(--blue); stroke-width: .32; stroke-linecap: round; stroke-linejoin: round; }
.daytake-editorial-card { position: absolute; z-index: 2; width: 29%; left: 69%; text-align: left; padding: 6px; border: 0; border-radius: 10px; background: var(--page); box-shadow: 0 8px 24px rgb(0 0 0 / .15); }
.daytake-editorial-question { top: 51%; }
.daytake-editorial-result { top: 82%; left: 53%; width: 27%; }
.daytake-editorial-card img { width: 100%; height: auto; aspect-ratio: 1.85; object-fit: cover; border-radius: 6px; }
.daytake-editorial-card strong { display: block; padding: 5px 2px 2px; font-size: clamp(.57rem, .85vw, .73rem); line-height: 1.2; }
.daytake-editorial-card small { display: block; color: var(--muted); font-size: clamp(.43rem, .6vw, .52rem); padding: 1px 2px 3px; }
.daytake-mini-image { position: relative; display: block; }
.daytake-mini-image i { position: absolute; display: grid; place-items: center; width: 23px; height: 23px; right: -10px; top: 2px; border-radius: 50%; color: #0d0d0d; background: var(--sage); }
.daytake-mini-image svg { width: 9px; height: 9px; margin-left: 1px; }
.daytake-editorial-figure figcaption { margin: 12px 7% 0; font-size: .62rem; color: var(--muted); }
.daytake-editorial-content { position: relative; z-index: 1; }
.daytake-editorial-content h2 { font-size: clamp(2rem, 3.55vw, 3.5rem); line-height: 1.13; }
.daytake-editorial-content > p { max-width: 36ch; margin: 22px 0 28px; font-size: .9rem; line-height: 1.7; color: var(--muted); }
.daytake-editorial-actions { display: flex; flex-wrap: wrap; gap: 20px; align-items: center; }
.daytake-watch { display: inline-flex; align-items: center; gap: 9px; padding: 0; border: 0; background: transparent; font-size: .76rem; font-weight: 600; min-height: 48px; }
.daytake-watch > span { display: grid; place-items: center; width: 38px; height: 38px; border: 1px solid var(--line); border-radius: 50%; }
.daytake-watch svg { width: 11px; height: 11px; margin-left: 2px; color: var(--blue); }
.daytake-watch:hover { color: var(--blue); }
.daytake-trust { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 15px; border-top: 1px solid var(--line); margin-top: 35px; padding-top: 22px; }
.daytake-trust-item { display: flex; align-items: center; gap: 8px; font-size: .58rem; line-height: 1.55; color: var(--muted); }
.daytake-trust-item svg { width: 18px; height: 18px; flex: none; color: var(--blue); }
.daytake-trust-item:nth-child(2) svg { color: var(--accent); }
.daytake-trust-item:nth-child(3) svg { color: var(--ink); }

.daytake-people { padding: 20px 0 60px; text-align: center; overflow: clip; }
.daytake-people h2 { font-size: clamp(2rem, 3.5vw, 3.4rem); }
.daytake-people > .daytake-wrap > p { font-size: .91rem; color: var(--muted); margin: 18px 0 0; }
.daytake-portrait-field { width: min(1120px, 100%); position: relative; isolation: isolate; margin: 20px auto 6px; min-height: 390px; }
.daytake-portrait-line { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; z-index: -1; }
.daytake-portrait-trace { fill: none; stroke: color-mix(in srgb, var(--blue) 30%, var(--page)); stroke-width: 1.8; stroke-linecap: round; stroke-dasharray: 1; }
.daytake-creators { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(6, 1fr); width: 100%; }
.daytake-creator-arrival { padding-top: 40px; }
.daytake-creator-arrival:nth-child(2) { padding-top: 140px; }
.daytake-creator-arrival:nth-child(3) { padding-top: 20px; }
.daytake-creator-arrival:nth-child(4) { padding-top: 120px; }
.daytake-creator-arrival:nth-child(5) { padding-top: 30px; }
.daytake-creator-arrival:nth-child(6) { padding-top: 130px; }
.daytake-creator { display: inline-grid; justify-items: center; padding: 0; border: 0; background: transparent; color: var(--ink); border-radius: 24px; }
.daytake-creator-plate {
  position: relative; display: block; width: clamp(130px, 13vw, 184px); aspect-ratio: 1;
  margin-bottom: 20px;
}
.daytake-creator-backplate { position: absolute; inset: 0; border-radius: 28%; transform: rotate(var(--tilt)); background: #e2e2df; }
.daytake-creator-backplate.lavender { background: repeating-linear-gradient(35deg, #e4e4e1 0 9px, #cfcfcb 9px 11px); }
.daytake-creator-backplate.pink { background: var(--sage); }
.daytake-creator-backplate.cream { background: #0d0d0d; }
.daytake-creator-backplate.yellow { background: repeating-linear-gradient(-35deg, #e4e4e1 0 9px, #cfcfcb 9px 11px); }
.daytake-creator-body { position: absolute; inset: 9% 10%; border-radius: 17px; background: #ffffff; box-shadow: 0 8px 18px #0000000f; }
.daytake-creator-avatar { position: absolute; width: 38%; aspect-ratio: 1; left: 31%; top: 17%; border-radius: 50%; overflow: hidden; transform-origin: 50% 50%; }
.daytake-creator-avatar img { width: 100%; height: 100%; object-fit: cover; filter: grayscale(1) contrast(1.08); transition: filter .4s; }
.daytake-creator:is(:hover, :focus-within) .daytake-creator-avatar img { filter: none; }
.daytake-creator-caption { position: absolute; inset: 59% 11% auto; display: grid; justify-items: center; gap: 8px; color: #0d0d0d; }
.daytake-creator-caption strong { font-size: clamp(.6rem, .86vw, .75rem); line-height: 1.3; letter-spacing: -.015em; }
.daytake-creator-badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; font-size: .55rem; font-weight: 650; border-radius: 99px; color: #0d0d0d; background: var(--sage); }
.daytake-creator-badge svg { width: 10px; height: 10px; }
.daytake-creator-specialty { font-size: .65rem; color: var(--muted); }
.daytake-creator:hover .daytake-creator-caption strong { color: #0d0d0d; text-decoration: underline; text-decoration-color: #9fd400; text-underline-offset: .25em; }
.daytake-particle-arrival { position: absolute; pointer-events: none; }
.daytake-particle { display: block; width: 10px; height: 10px; border-radius: 50%; background: var(--sage); }
.particle-0 { left: 3%; top: 56%; }
.particle-1 { left: 29%; top: 9%; }
.particle-1 .daytake-particle { width: 15px; height: 15px; background: var(--ink); }
.particle-2 { left: 62%; top: 78%; }
.particle-2 .daytake-particle { width: 6px; height: 6px; background: #8a8a86; }
.particle-3 { left: 91%; top: 8%; }
.particle-3 .daytake-particle { width: 9px; height: 9px; background: var(--sage); }
.daytake-text-link { display: inline-flex; align-items: center; gap: 12px; min-height: 44px; color: var(--blue); font-size: .78rem; font-weight: 750; }
.daytake-text-link svg { width: 15px; height: 15px; }
.daytake-people > .daytake-text-link { align-self: center; margin-top: 12px; }
.daytake-text-link:hover { text-decoration: underline; text-underline-offset: .3em; }
.daytake-footer { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 20px; border-top: 1px solid var(--line); padding: 30px 0 22px; }
.daytake-footer p { font-size: .7rem; color: var(--muted); margin: 8px 0; }
.daytake-footer nav { display: flex; flex-wrap: wrap; gap: 0 24px; font-size: .73rem; }
.daytake-footer nav a { white-space: nowrap; }
.daytake-footer nav a { min-height: 44px; display: grid; align-items: center; }
.daytake-demo-note { flex-basis: 100%; font-size: .6rem; line-height: 1.7; color: var(--muted); }
.daytake .preview-dialog { position: fixed; inset: 0; margin: auto; height: fit-content; width: min(760px, calc(100% - 28px)); border-radius: 16px; }
.daytake-dialog-photo { width: 100%; height: min(65vh, 570px); object-fit: contain; background: var(--surface); }
.daytake .preview-dialog.preview-dialog-vertical { width: fit-content; max-width: calc(100% - 28px); }
.daytake-dialog-tela { position: relative; height: min(76vh, 700px); aspect-ratio: 9 / 16; max-width: calc(100vw - 28px); margin: 0 auto; border-radius: 16px; overflow: hidden; background: #000; }
.daytake-dialog-tela > img { width: 100%; height: 100%; object-fit: cover; }
.daytake-dialog-tela > span { position: absolute; inset: 0; margin: auto; width: 64px; height: 64px; display: grid; place-items: center; border-radius: 50%; color: #0a0a0a; background: rgb(255 255 255 / .9); }
.daytake-dialog-tela > span svg { width: 22px; height: 22px; margin-left: 3px; }
.daytake .preview-dialog-vertical .daytake-dialog-info { max-width: min(76vh * 9 / 16, 394px); margin-inline: auto; }

.daytake-dialog-info { display: flex; justify-content: space-between; align-items: center; gap: 18px; padding: 22px; }
.daytake-dialog-info h2 { font-size: 1.35rem; }
.daytake-dialog-info p { margin: 9px 0 0; color: var(--muted); font-size: .8rem; line-height: 1.6; }
.daytake-dialog-info p.daytake-dialog-cliente { margin-top: 6px; color: var(--sage); font-weight: 550; }
:root[data-theme="dark"] .daytake-hero-cta { background: var(--accent) !important; }
:root[data-theme="dark"] .daytake-editorial-toolbar { background: rgb(13 13 13 / .85); }
:root[data-theme="dark"] .daytake-editorial-toolbar :is(button,a) { color: #f6f6f4; }

/* Camada de vidro: fundo preto, painéis de vidro fosco, brilho verde suave e serifa itálica */
:root { font-family: "Inter Tight Variable", system-ui, sans-serif; }
.daytake {
  background:
    radial-gradient(60% 34% at 22% 0%, rgb(84 124 90 / .30), transparent 72%),
    radial-gradient(45% 26% at 100% 52%, rgb(84 124 90 / .16), transparent 70%),
    radial-gradient(40% 22% at 0% 82%, rgb(84 124 90 / .12), transparent 70%),
    #060606;
  border: 1px solid var(--vidro-borda);
  box-shadow: 0 40px 140px rgb(0 0 0 / .7);
}
.daytake-hero, .daytake-library { background: transparent; }
.daytake-window-bar { border-bottom-color: var(--line); }
.daytake-window-bar i { background: rgb(255 255 255 / .16); }
.daytake-window-bar i:first-child { background: var(--sage); }

.daytake-logo { font-family: "Instrument Serif", Georgia, serif; font-style: italic; font-weight: 400; font-size: 1.85rem; letter-spacing: -.01em; }
.daytake-logo svg { display: none; }
.daytake-header nav {
  gap: 2px; padding: 4px; border: 1px solid var(--vidro-borda); border-radius: 99px;
  background: var(--vidro); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
  font-weight: 500; font-size: .76rem;
}
.daytake-header nav a { min-height: 38px; padding-inline: 16px; border-radius: 99px; color: #cfcfca; transition: background .2s, color .2s; }
.daytake-header nav a:hover { color: var(--ink); background: rgb(255 255 255 / .08); }
.daytake-header-cta {
  display: inline-flex; align-items: center; min-height: 40px; padding: 0 18px; border-radius: 99px;
  border: 1px solid rgb(255 255 255 / .18); font-size: .76rem; font-weight: 500; white-space: nowrap;
  background: rgb(255 255 255 / .03); transition: background .2s;
}
.daytake-header-cta:hover { background: rgb(255 255 255 / .1); }

.daytake h1, .daytake h2 { font-weight: 450; letter-spacing: -.045em; }
.daytake h1 span, .daytake h2 span {
  font-family: "Instrument Serif", Georgia, serif; font-style: italic; font-weight: 400;
  font-size: 1.08em; letter-spacing: -.01em; color: var(--sage);
}
.daytake-eyebrow {
  display: inline-flex; align-items: center; gap: 8px; margin-bottom: 24px; padding: 7px 14px;
  border: 1px solid var(--vidro-borda); border-radius: 99px; background: var(--vidro);
  backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  font-size: .68rem; font-weight: 500; color: #cfcfca;
}
.daytake-eyebrow::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--sage); box-shadow: 0 0 10px var(--sage); }
.daytake-hero p, .daytake-editorial-content > p { color: var(--muted); font-weight: 400; }

.daytake-primary { font-weight: 600; letter-spacing: -.01em; }
.daytake-primary:hover { box-shadow: 0 0 0 6px rgb(255 255 255 / .06), 0 12px 34px rgb(150 200 140 / .22); }
.daytake-counter-icon { border-color: var(--vidro-borda); background: var(--vidro); backdrop-filter: blur(12px); }
.daytake-counter strong { font-weight: 500; }

.daytake-mosaic-tile { filter: none; border: 1px solid rgb(255 255 255 / .08); border-radius: 16px; }

.daytake-feature {
  padding: clamp(22px, 2.4vw, 32px); border: 1px solid var(--vidro-borda); border-radius: 24px;
  background: linear-gradient(160deg, rgb(255 255 255 / .06), rgb(255 255 255 / .015));
  backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .06);
}
.daytake-feature-grid { gap: clamp(14px, 2vw, 24px); }
.daytake-feature-icon { color: var(--sage); border: 1px solid var(--vidro-borda); box-shadow: 0 0 24px rgb(150 200 140 / .12); }
.daytake .daytake-feature h2 { font-weight: 500; }

.daytake-photo { border-radius: 22px; border: 1px solid rgb(255 255 255 / .1); background: #101010; transition: translate .4s; }
.daytake-photo:is(:hover, :focus-visible) { translate: 0 -6px; }
.daytake-photo > img { filter: none; }

.daytake-photo:is(:hover, :focus-visible) > img { filter: none; }
.daytake-category-badge, .daytake-play-badge {
  color: #fff; background: rgb(255 255 255 / .16); border: 1px solid rgb(255 255 255 / .22);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
}

.daytake-editorial::before {
  background:
    radial-gradient(60% 70% at 85% 30%, rgb(84 124 90 / .22), transparent 70%),
    linear-gradient(135deg, rgb(255 255 255 / .055), rgb(255 255 255 / .015));
  border: 1px solid var(--vidro-borda); border-radius: 28px;
  backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
}
.daytake-editorial-photo { background: #101010; border: 1px solid rgb(255 255 255 / .08); }
.daytake-editorial-photo img { filter: none; }
.daytake-editorial-open { background: rgb(255 255 255 / .9); color: #0a0a0a; box-shadow: 0 0 0 8px rgb(255 255 255 / .08); }
.daytake-editorial-toolbar, :root[data-theme="dark"] .daytake-editorial-toolbar {
  background: rgb(18 18 18 / .55); border: 1px solid var(--vidro-borda);
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
}
.daytake-audio, .daytake-editorial-card {
  background: rgb(18 18 18 / .62); color: var(--ink); border: 1px solid var(--vidro-borda);
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); box-shadow: 0 14px 40px rgb(0 0 0 / .45);
}
.daytake-waveform i { background: var(--sage); }
.daytake-waveform i:nth-child(n+19) { background: rgb(255 255 255 / .18); }
.daytake-audio-progress { background: var(--sage); }
.daytake-mini-image i { background: var(--sage); color: #0a0a0a; }
.daytake-watch > span { border-color: var(--vidro-borda); background: var(--vidro); }
.daytake-trust-item:nth-child(2) svg { color: var(--sage); }

.daytake-creator-backplate { background: rgb(255 255 255 / .04); border: 1px solid rgb(255 255 255 / .06); }
.daytake-creator-backplate.lavender { background: repeating-linear-gradient(35deg, rgb(255 255 255 / .05) 0 9px, rgb(255 255 255 / .015) 9px 11px); }
.daytake-creator-backplate.pink { background: radial-gradient(circle at 50% 100%, rgb(150 200 140 / .55), rgb(70 110 76 / .25) 60%, rgb(255 255 255 / .03)); box-shadow: 0 20px 60px rgb(120 170 110 / .25); }
.daytake-creator-backplate.cream { background: rgb(255 255 255 / .07); }
.daytake-creator-backplate.yellow { background: repeating-linear-gradient(-35deg, rgb(255 255 255 / .05) 0 9px, rgb(255 255 255 / .015) 9px 11px); }
.daytake-creator-body {
  background: linear-gradient(180deg, rgb(38 38 38 / .78), rgb(14 14 14 / .9));
  border: 1px solid var(--vidro-borda); box-shadow: inset 0 1px 0 rgb(255 255 255 / .07), 0 12px 30px rgb(0 0 0 / .4);
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
}
.daytake-creator-avatar { box-shadow: 0 0 0 2px rgb(255 255 255 / .12); }
.daytake-creator-avatar img { filter: none; }
.daytake-creator-caption { color: var(--ink); }
.daytake-creator-caption strong { font-weight: 500; }
.daytake-creator-badge { color: #e8e8e4; background: rgb(255 255 255 / .08); border: 1px solid var(--vidro-borda); }
.daytake-creator:hover .daytake-creator-caption strong { color: var(--sage); text-decoration: none; }
.daytake-particle { background: var(--sage); box-shadow: 0 0 14px var(--sage); }
.particle-1 .daytake-particle { background: rgb(255 255 255 / .7); box-shadow: none; }
.particle-2 .daytake-particle { background: rgb(255 255 255 / .35); box-shadow: none; }
.daytake-text-link { color: var(--ink); font-weight: 500; }
.daytake .preview-dialog { background: rgb(12 12 12 / .92); border-color: var(--vidro-borda); backdrop-filter: blur(20px); }
.preview-dialog::backdrop { backdrop-filter: blur(6px); }
.preview-icon-button { background: rgb(255 255 255 / .06); border-color: var(--vidro-borda); }
.preview-icon-button:hover:enabled { background: rgb(255 255 255 / .12); }



@media (max-width: 1000px) {
  .daytake { width: calc(100% - 32px); margin-block: 16px; }
  .daytake-wrap { width: calc(100% - 64px); }
  .daytake-header { min-height: 75px; }
  .daytake-hero { min-height: 510px; }
  .daytake-hero h1 { font-size: 3.5rem; }
  .daytake-hero-content { padding-bottom: 82px; }
  .daytake-mosaic { inset: 0 -18% 0 43%; }
  .daytake-mosaic-grid { height: 680px; }
  .daytake-editorial { column-gap: 32px; }
  .daytake-editorial-content h2 { font-size: 2.25rem; }
  .daytake-editorial-actions { gap: 12px; }
  .daytake-primary { padding-inline: 20px; }
  .daytake-trust { gap: 8px; }
  .daytake-trust-item { flex-direction: column; align-items: start; }
}
@media (max-width: 759px) {
  .daytake { width: calc(100% - 16px); margin: 8px auto; border-radius: 13px; }
  .daytake-wrap { width: calc(100% - 36px); }
  .daytake-window-bar { height: 27px; padding-inline: 12px; font-size: 9px; }
  .daytake-header { min-height: 66px; gap: 8px; }
  .daytake-logo { font-size: 1.25rem; gap: 5px; }
  .daytake-logo svg { width: 25px; height: 25px; }
  .daytake-header nav { gap: 14px; font-size: .68rem; }
  .daytake-header nav a:nth-child(2) { display: none; }
  .daytake-header > .preview-icon-button { min-width: 44px; width: 44px; }
  .daytake-header > .preview-icon-button svg { width: 15px; height: 15px; }
  .daytake-header-cta { display: none; }
  .daytake-header nav { gap: 0; }
  .daytake-header nav a { padding-inline: 12px; }
  .daytake-hero { display: grid; align-items: start; grid-template-rows: auto 300px; min-height: 0; padding-bottom: 44px; }
  .daytake-hero-content { grid-row: 1; padding: 34px 0 0; }
  .daytake-hero h1 { font-size: clamp(2.6rem, 10.2vw, 4.2rem); line-height: 1.05; }
  .daytake-hero p { font-size: .87rem; margin: 19px 0 24px; max-width: 33ch; }
  .daytake-primary { min-height: 46px; font-size: .76rem; }
  .daytake-counter { margin-top: 23px; gap: 10px; }
  .daytake-counter-icon { width: 34px; height: 34px; }
  .daytake-counter small { font-size: .58rem; }
  .daytake-counter strong { font-size: 1rem; }
  .daytake-mosaic { grid-row: 2; position: relative; inset: auto; height: 350px; margin: -8px -14% 0 -8%; }
  .daytake-mosaic-grid { height: 650px; width: 100%; }
  .daytake-mosaic-tile { aspect-ratio: .94; border-radius: 10px; }
  .daytake-mosaic { --mosaic-gap: 10px; mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent), linear-gradient(180deg, transparent, #000 22%, #000 74%, transparent); }
  .daytake-hero-foot { font-size: .58rem; bottom: 0; }
  .daytake-features { padding-block: 40px 45px; }
  .daytake-feature-grid { grid-template-columns: 1fr; gap: 30px; }
  .daytake-feature { display: grid; grid-template-columns: 47px 1fr; gap: 5px 16px; }
  .daytake-feature-icon { width: 47px; height: 47px; grid-row: span 2; margin: 0; }
  .daytake-feature-icon svg { width: 21px; height: 21px; }
  .daytake .daytake-feature h2 { font-size: 1.02rem; max-width: none; }
  .daytake-feature p { font-size: .76rem; margin: 3px 0 0; }
  .daytake-library { padding-top: 35px; padding-bottom: 20px; }
  .daytake-library-heading { margin-bottom: 22px; }
  .daytake-library-heading h2 { font-size: clamp(1.9rem, 7.8vw, 2.6rem); }
  .daytake-library-heading p { font-size: .76rem; margin-top: 12px; }
  .daytake-gallery { --gallery-gap: 10px; --alto: clamp(230px, 64vw, 300px); padding: 17px 0; }
  .daytake-gallery-tilt { gap: 12px; }
  .daytake-gallery-lane:nth-child(1) { display: none; }
  .daytake-photo { border-radius: 16px; }
  .daytake-photo-caption { left: 10px; right: 44px; bottom: 11px; font-size: .78rem; }
  .daytake-photo .daytake-photo-caption { left: 9px; right: 42px; bottom: 9px; font-size: .72rem; }
  .tamanho-estreito .daytake-photo .daytake-photo-caption { right: 8px; font-size: .66rem; }
  .daytake-category-badge { width: 23px; height: 23px; top: 8px; left: 8px; }
  .daytake-category-badge svg { width: 11px; height: 11px; }
  .daytake-play-badge { width: 29px; height: 29px; bottom: 8px; right: 8px; }
  .daytake-play-badge svg { width: 11px; height: 11px; }
  .daytake-gallery-footer { margin-top: 5px; font-size: .6rem; }
  .daytake-editorial { grid-template-columns: 1fr; gap: 34px; padding: 45px 0; margin-block: 10px; }
  .daytake-editorial::before { inset: 20% -8px 14px; background: linear-gradient(180deg, transparent, var(--about) 62%); }
  .daytake-editorial-figure { max-width: 440px; width: 100%; justify-self: center; }
  .daytake-editorial-stage { aspect-ratio: 1 / 1.06; }
  .daytake-editorial-media { width: 76%; }
  .daytake-editorial-photo { border-radius: 22px; }
  .daytake-editorial-open { width: 47px; height: 47px; right: -15px; }
  .daytake-editorial-open svg { width: 18px; height: 18px; }
  .daytake-editorial-toolbar { top: 25%; width: 44px; }
  .daytake-editorial-toolbar :is(button,a) { width: 44px; height: 44px; }
  .daytake-editorial-toolbar svg { width: 14px; height: 14px; }
  .daytake-audio { padding: 8px 10px; width: 47%; }
  .daytake-waveform { height: 24px; }
  .daytake-waveform i { max-height: 24px; max-width: 2px; }
  .daytake-audio-meta { font-size: .48rem; }
  .daytake-editorial-card { padding: 5px; }
  .daytake-editorial-card strong { font-size: .58rem; }
  .daytake-editorial-card small { font-size: .44rem; }
  .daytake-editorial-content { padding: 0 8px; }
  .daytake-editorial-content h2 { font-size: 2.2rem; }
  .daytake-editorial-content > p { font-size: .83rem; margin: 18px 0 22px; }
  .daytake-editorial-actions { gap: 22px; }
  .daytake-trust { margin-top: 26px; padding-top: 20px; }
  .daytake-trust-item { flex-direction: row; align-items: center; font-size: .54rem; gap: 7px; }
  .daytake-trust-item svg { width: 16px; height: 16px; }
  .daytake-people { padding: 50px 0 40px; }
  .daytake-people h2 { font-size: 2.2rem; }
  .daytake-people > .daytake-wrap > p { font-size: .8rem; margin-top: 14px; }
  .daytake-portrait-field { width: min(420px, 100%); min-height: 0; margin-top: 20px; }
  .daytake-creators { grid-template-columns: repeat(3, 1fr); row-gap: 10px; }
  .daytake-creator-arrival, .daytake-creator-arrival:nth-child(n) { padding-top: 0; }
  .daytake-creator-arrival:nth-child(2), .daytake-creator-arrival:nth-child(5) { padding-top: 34px; }
  .daytake-creator-plate { width: clamp(100px, 29vw, 140px); margin-bottom: 10px; }
  .daytake-creator-caption { gap: 6px; }
  .daytake-creator-caption strong { font-size: .61rem; }
  .daytake-creator-badge { padding: 2px 6px; font-size: .5rem; }
  .daytake-creator-specialty { font-size: .58rem; }
  .particle-1 { top: 4%; left: 52%; }
  .particle-2 { top: 44%; left: 10%; }
  .particle-3 { top: 51%; left: 87%; }
  .daytake-footer { padding-block: 25px 18px; gap: 12px; }
  .daytake-footer nav { gap: 0 16px; font-size: .68rem; }
  .daytake-demo-note { font-size: .55rem; }
  .daytake-dialog-info { padding: 17px; }
  .daytake-dialog-info h2 { font-size: 1.15rem; }
}
@media (prefers-reduced-motion: reduce) {
  .daytake-mosaic-grid { transform: rotate(-8deg); }
  .daytake-mosaic-track { will-change: auto; }
  .daytake-gallery-copy { display: none; }
  .daytake-motion-toggle { display: none; }
  .daytake-primary, .daytake-photo > img { transition: none; }
}

/* Legendas que acompanham o tamanho do cartão: em telas baixas (celular deitado) os cartões
   ficam pequenos, então o texto diminui junto e nunca cobre o vídeo. */
.daytake-photo { container-type: inline-size; }
.daytake-photo .daytake-photo-caption, .tamanho-estreito .daytake-photo .daytake-photo-caption { font-size: clamp(.66rem, 8.5cqi, .98rem); }
.daytake-photo-titulo { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.daytake-photo-caption small { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
@container (max-width: 170px) {
  .daytake-play-badge { display: none; }
  .daytake-photo .daytake-photo-caption { left: 8px; right: 8px; bottom: 8px; }
  .daytake-category-badge { width: 20px; height: 20px; top: 7px; left: 7px; }
  .daytake-category-badge svg { width: 11px; height: 11px; }
}
@container (max-width: 120px) { .daytake-photo-caption small { display: none; } }
/* Celular deitado: uma fileira só, com cartões maiores, para nada ficar cortado embaixo. */
@media (max-height: 600px) and (min-width: 600px) {
  .daytake-gallery { --alto: max(calc(100svh - 210px), 190px); padding-block: 6px; }
  .daytake-gallery-lane:nth-child(n + 2) { display: none; }
  .daytake-library-heading p { display: none; }
}

/* Slides: cada seção ocupa a tela inteira e a rolagem encaixa uma de cada vez. */
html { scroll-snap-type: y mandatory; scroll-padding-top: 0; }
.daytake { width: 100%; margin: 0; border: 0; border-radius: 0; box-shadow: none; }
.daytake-header {
  position: fixed; top: 0; left: 50%; translate: -50% 0; z-index: 40; min-height: 76px;
  background: linear-gradient(180deg, rgb(6 6 6 / .85), rgb(6 6 6 / 0));
}
.daytake main > section {
  box-sizing: border-box; min-height: 100svh; margin-block: 0;
  padding-top: 92px; padding-bottom: 40px;
  scroll-snap-align: start; scroll-snap-stop: always;
}
.daytake main > section:not(.daytake-editorial, .daytake-hero, .daytake-sobre) { display: flex; flex-direction: column; justify-content: safe center; }
.daytake main > .daytake-editorial { align-content: safe center; }
.daytake-hero { min-height: 100svh; }
.daytake-footer { scroll-snap-align: end; }
/* O último slide divide a tela com o rodapé, para o título não ficar sob o cabeçalho. */
.daytake main > section:last-child { min-height: calc(100svh - 166px); }
@media (max-height: 760px) and (min-width: 760px) {
  .daytake main > section { padding-top: 80px; padding-bottom: 14px; }
}
/* Legenda sempre visível só nas telas grandes; nas outras aparece ao passar o mouse ou focar. */
/* No computador, uma fileira de cartões grandes, com altura calculada para caber no slide. */
@media (min-width: 760px) {
  .daytake-gallery { --alto: clamp(190px, calc(100svh - 300px), 620px); padding-block: 10px; }
  .daytake-gallery-lane:nth-child(n + 2) { display: none; }
  .daytake-library-heading { margin-bottom: 12px; }
}
@media (max-width: 759px) {
  .daytake-header { min-height: 64px; }
  .daytake main > section { padding-top: 76px; padding-bottom: 28px; }
  .daytake main > .daytake-hero { align-content: safe center; }
  .daytake main > section:last-child { min-height: calc(100svh - 190px); }
}
/* Slide Sobre mim: foto em vidro à esquerda, texto e contato à direita. */
.daytake main > .daytake-sobre { display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1fr); align-items: center; align-content: safe center; column-gap: clamp(32px, 6vw, 96px); }
.daytake-sobre-foto { margin: 0; aspect-ratio: 4 / 5; max-height: calc(100svh - 190px); width: 100%; justify-self: center; border-radius: 26px; overflow: hidden;
  background: var(--vidro, rgb(255 255 255 / .04)); border: 1px solid var(--vidro-borda); box-shadow: 0 0 60px rgb(150 200 140 / .08); }
.daytake-sobre-texto h2 { margin-top: 18px; }
.daytake-sobre-texto > p { max-width: 46ch; margin: 22px 0 0; color: var(--muted); font-size: .98rem; line-height: 1.7; }
.daytake-sobre-ferramentas { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; padding: 0; margin: 24px 0 0; }
.daytake-sobre-ferramentas li { padding: 8px 14px; border-radius: 99px; font-size: .74rem; color: var(--ink); background: rgb(255 255 255 / .05); border: 1px solid var(--vidro-borda); }
.daytake-sobre-acoes { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 24px; margin-top: 30px; }
@media (max-width: 759px) {
  .daytake main > .daytake-sobre { grid-template-columns: 1fr; row-gap: 26px; }
  .daytake-sobre-foto { width: min(62%, 240px); max-height: none; }
  .daytake-sobre-texto > p { font-size: .86rem; }
  .daytake-sobre-acoes .daytake-text-link { font-size: .74rem; }
}
`;

type Category = "People" | "Objects" | "Places";

const photoNotes: { title: string; category: Category; description: string; size?: [number, number] }[] = [
  { title: "Whey 100% natural", category: "Objects", description: "Lançamento de produto com motion e ritmo de reels." },
  { title: "Deus me proteja · ao vivo", category: "People", description: "Registro de show ao vivo de música autoral." },
  { title: "Antes do voto, vem a história", category: "People", description: "Série de entrevistas sobre a história por trás de cada escolha." },
  { title: "Saúde animal", category: "People", description: "Criativo de estúdio para uma marca de saúde animal." },
  { title: "Hackathon Imediato", category: "Places", description: "After movie de um hackathon corporativo." },
  { title: "O Que Fica? — Ep. 1", category: "Objects", description: "Do excesso ao essencial: a mudança de uma casa para um apartamento." },
  { title: "João do Vô · ao vivo", category: "People", description: "Registro de show ao vivo de música autoral." },
  { title: "Presente de Deus · ao vivo", category: "People", description: "Registro de show ao vivo de música autoral." },
  { title: "Ortopedia infantil", category: "People", description: "Reels de estúdio sobre ortopedia infantil." },
  { title: "Filhos da Vila · ao vivo", category: "People", description: "Registro de show ao vivo de música autoral." },
  { title: "Apresentação para o site", category: "Places", description: "Vídeo de apresentação de um consultório para o site.", size: [800, 1000] },
];

// Cada destaque abre o vídeo correspondente do catálogo. Aqui só entram vídeos com planos contínuos
// e limpos (sem lettering, legenda nem troca de cena), porque eles rodam no topo e em Trabalhos recentes.
const videoDaFoto: [string, Formato][] = [["lancamento-produto", "v"], ["ao-vivo-deus-me-proteja", "h"],
  ["episodio-entrevistas", "h"], ["saude-animal", "h"], ["hackathon", "h"], ["serie-a-mudanca", "v"],
  ["ao-vivo-joao-do-vo", "h"], ["ao-vivo-presente-de-deus", "v"], ["reels-ortopedia", "v"],
  ["ao-vivo-filhos-da-vila", "v"], ["apresentacao-site", "h"]];

/** Página de apresentação editorial completa. Recebe o endereço do vídeo de abertura; as imagens vêm das capas dos trabalhos. */
export function DaytakeLandingPage() {
  const photos = photoNotes.map((photo, index) => ({
    ...photo,
    id: index + 1,
    width: photo.size?.[0] ?? 358,
    height: photo.size?.[1] ?? 358,
    // A imagem de cada destaque é a capa do vídeo correspondente, hospedada junto com os vídeos.
    trabalho: trabalhos.find(item => item.id === videoDaFoto[index][0]),
    formato: videoDaFoto[index][1],
  })).map(photo => ({
    ...photo,
    src: photo.trabalho ? arquivo(photo.trabalho, photo.formato, "capa.jpg") : "",
    // Enquadramento no rosto, para o recorte não cortar as pessoas.
    foco: { objectPosition: photo.trabalho ? posicao(photo.trabalho, photo.formato) : undefined } as CSSProperties,
  }));


  type Photo = typeof photos[number];
  function abre(photo: Photo) {
    const t = photo.trabalho;
    if (t) setVideo({ t, f: photo.formato }); else setSelected(photo);
  }

  // Antes e depois: capa do Reels da EPIC (cor e luz de estúdio).
  const epic = trabalhos.find(item => item.id === "reels-ortopedia")!;
  const editorial = photos[10];
  const question = photos[7];
  // Sem repetição na tela: no computador (e no celular deitado) uma fileira com os 11 vídeos;
  // no celular em pé, duas fileiras que dividem os 11 entre si.
  const galleryRows = [
    [photos[0], photos[6], photos[2], photos[4], photos[7], photos[8], photos[3], photos[9], photos[5], photos[10], photos[1]],
    [photos[0], photos[6], photos[2], photos[4], photos[7], photos[8]],
    [photos[3], photos[9], photos[5], photos[10], photos[1]],
  ];
  const mosaic = [
    // Doni Max aparece uma única vez no mosaico, entre os outros clientes.
    [photos[10], photos[4], photos[7], photos[2]],
    [photos[3], photos[8], photos[0], photos[5]],
    [photos[0], photos[2], photos[10], photos[4]],
  ];
  const categoryIcons = { People: Users, Objects: Shapes, Places: MapPin };
  const features = [
    { title: "Ritmo que segura a atenção.", description: "Cortes no tempo certo, gancho nos primeiros segundos e legendas dinâmicas no ritmo da fala.", icon: Focus },
    { title: "Cor e motion com identidade.", description: "Color grading e motion graphics que dão a cara da marca, do primeiro ao último corte.", icon: Sparkles },
    { title: "No formato certo de cada tela.", description: "Vídeos entregues em 9:16, 4:5, 1:1 e 16:9, prontos para Reels, TikTok, Shorts e YouTube.", icon: Headphones },
  ];
  // As mesmas categorias de "Todos os trabalhos"; cada cartão abre a lista já filtrada.
  const cartaoCategoria = (name: Categoria, foto: string, specialty: string, color: string, tilt: number) =>
    ({ name, foto: fotoCategoria(foto), specialty, color, tilt });
  const creators = [
    cartaoCategoria("Eventos", "eventos", "After movies, VTs e depoimentos", "lavender", -8),
    cartaoCategoria("Criativos", "criativos", "Produtos e campanhas para redes", "pink", 6),
    cartaoCategoria("Saúde", "saude", "Reels e conteúdo médico", "cream", -5),
    cartaoCategoria("Institucional", "institucional", "Marcas, consultórios e sites", "yellow", 8),
    cartaoCategoria("Podcast e Recortes", "podcast", "Episódios e os melhores trechos", "pink", -6),
    cartaoCategoria("Música", "musica", "Shows ao vivo", "lavender", 5),
  ];
  // Linha orgânica que passa pelo centro de cada cartão de categoria, ligando todos eles.
  const campoLinha = useRef<HTMLDivElement>(null);
  const [linha, setLinha] = useState({ w: 1120, h: 390, d: "" });
  useEffect(() => {
    const campo = campoLinha.current;
    if (!campo) return;
    const mede = () => {
      // Posição sem as transformações da animação de entrada (offsetLeft/offsetTop até o campo).
      const centros = [...campo.querySelectorAll<HTMLElement>(".daytake-creator-plate")].map(el => {
        let x = el.offsetWidth / 2, y = el.offsetHeight / 2, n: HTMLElement | null = el;
        while (n && n !== campo) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
        return [x, y] as [number, number];
      });
      if (centros.length < 2) return;
      // Agrupa por fileira e percorre em zigue-zague, para a linha serpentear de um cartão ao outro.
      const fileiras: [number, number][][] = [];
      [...centros].sort((p, q) => p[1] - q[1]).forEach(c => {
        const f = fileiras.find(f => Math.abs(f[0][1] - c[1]) < 140);
        if (f) f.push(c); else fileiras.push([c]);
      });
      const pts = fileiras.flatMap((f, i) => f.sort((p, q) => (p[0] - q[0]) * (i % 2 ? -1 : 1)));
      const w = campo.clientWidth, h = campo.clientHeight;
      const ultimo = pts[pts.length - 1], dirFim = fileiras.length % 2 ? 1 : -1;
      const base: [number, number][] = [[-40, pts[0][1] + 60], ...pts, [dirFim > 0 ? w + 40 : -40, ultimo[1] - 60]];
      // Entre um cartão e o próximo entra um ponto deslocado para o lado, alternando, e a linha faz ondas.
      const todos: [number, number][] = [base[0]];
      for (let i = 1; i < base.length; i++) {
        const [ax, ay] = base[i - 1], [bx, by] = base[i];
        const dx = bx - ax, dy = by - ay, dist = Math.hypot(dx, dy) || 1, lado = i % 2 ? 1 : -1;
        const desvio = Math.min(dist * 0.32, 120) * lado;
        todos.push([(ax + bx) / 2 - (dy / dist) * desvio, (ay + by) / 2 + (dx / dist) * desvio], base[i]);
      }
      // Curva suave (Catmull-Rom convertida em Bézier) passando por todos os pontos.
      let d = `M ${todos[0][0]} ${todos[0][1]}`;
      for (let i = 0; i < todos.length - 1; i++) {
        const p0 = todos[Math.max(i - 1, 0)], p1 = todos[i], p2 = todos[i + 1], p3 = todos[Math.min(i + 2, todos.length - 1)];
        const c1 = [p1[0] + (p2[0] - p0[0]) / 4, p1[1] + (p2[1] - p0[1]) / 4];
        const c2 = [p2[0] - (p3[0] - p1[0]) / 4, p2[1] - (p3[1] - p1[1]) / 4];
        d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
      }
      setLinha({ w, h, d });
    };
    mede();
    const obs = new ResizeObserver(mede);
    obs.observe(campo);
    return () => obs.disconnect();
  }, []);
  const waveform = [5,11,18,9,22,15,8,24,30,16,23,11,20,28,16,9,21,32,19,25,14,7,15,23,12,29,18,8,20,13,6,11];
  usePreviewTheme("dark");
  const [selected, setSelected] = useState<Photo | null>(null);
  // O showreel abre no mesmo player dos trabalhos (qualidade, som e tela cheia).
  const filtraTrabalhos = (categoria: Categoria) => {
    window.dispatchEvent(new CustomEvent("filtra-trabalhos", { detail: categoria }));
    document.getElementById("trabalhos")?.scrollIntoView({ behavior: "smooth" });
  };
  const abreShowreel = () => setVideo({ t: showreel, f: "v" });
  const [video, setVideo] = useState<{ t: Trabalho; f: Formato } | null>(null);
  const [pacote, setPacote] = useState("");
  function escolhePacote(nome: string) {
    setPacote(nome);
    document.getElementById("briefing")?.scrollIntoView({ behavior: "smooth" });
  }
  // A altura da seção muda com a aba; as animações de rolagem abaixo precisam recalcular as posições.
  const [motionPaused, setMotionPaused] = useState(false);
  const [saved, setSaved] = useState(false);
  const [fullFrame, setFullFrame] = useState(false);
  const nav = useNavegacao();
  useEffect(() => { pausaLoops(motionPaused || !!selected || !!video); }, [motionPaused, selected, video]);
  const atual = (link: string) => nav.ativo === link ? "location" as const : undefined;
  const root = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const gallery = useRef<HTMLDivElement>(null);
  const library = useRef<HTMLElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add({
      reduce: "(prefers-reduced-motion: reduce)",
      wide: "(min-width: 760px)",
    }, context => {
      const { reduce, wide } = context.conditions!;
      const select = gsap.utils.selector(root);
      if (reduce) return;
      const intro = gsap.timeline({ defaults: { ease: "power2.out" } });
      intro.fromTo(select(".daytake-hero-cta"), { opacity: .45, backgroundColor: "#3a3a3a" },
        { opacity: 1, backgroundColor: "#f4f4f2", duration: 1.15 }, 0);

      // A grade cuida da orientação 3D; cada trilha filha cuida do próprio deslocamento, em sentido oposto.
      const unfurl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: hero.current, start: "top top",
          // Sem fixar a seção: a fixação reservava um espaço vazio abaixo do topo.
          end: "bottom top", scrub: .65, invalidateOnRefresh: true,
        },
      });
      unfurl.addLabel("unfurl", 0)
        .fromTo(select(".daytake-mosaic-grid"),
          { rotationX: 18, rotationY: -24, rotationZ: -12, z: -150 },
          { rotationX: 3, rotationY: -3, rotationZ: -5, z: 0, duration: 1 }, "unfurl");
      gsap.utils.toArray<HTMLElement>(".daytake-mosaic-track", root.current).forEach((track, index) => {
        unfurl.fromTo(track, { yPercent: index === 1 ? -24 : -3 },
          { yPercent: index === 1 ? -4 : -25, duration: 1 }, "unfurl");
      });

      const featureCards = select(".daytake-feature");
      const featureIcons = select(".daytake-feature-icon");
      gsap.timeline({
        defaults: { duration: .55, ease: "power3.out" },
        scrollTrigger: { trigger: select(".daytake-features")[0], start: "top 82%", once: true },
      }).fromTo(featureCards, { opacity: .3, x: wide ? 28 : 12 }, { opacity: 1, x: 0, stagger: .13 }, 0)
        .fromTo(featureIcons, { scale: .55 }, { scale: 1, stagger: .13, ease: "back.out(1.5)" }, .08);

      // A entrada na rolagem e o deslizamento horizontal usam invólucros diferentes.
      const badges = gsap.timeline({ paused: true })
        .fromTo(select(".daytake-photo-badge"), { scale: 0, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: .44, stagger: .018, ease: "back.out(1.45)" });
      const arrival = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: library.current, start: "top 92%", end: "top 50%",
          scrub: .45, invalidateOnRefresh: true,
          onUpdate: self => {
            if (self.progress > .96) badges.play();
          },
        },
      });
      arrival.addLabel("photos", 0);
      gsap.utils.toArray<HTMLElement>(".daytake-gallery-group", root.current).forEach(group => {
        arrival.fromTo(group.querySelectorAll(".daytake-photo-arrival"),
          { x: () => Math.min(innerWidth, 1300) * .83, autoAlpha: 0 },
          { x: 0, autoAlpha: 1, duration: .65, stagger: .09 }, "photos");
      });

      const editorialTimeline = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: select(".daytake-editorial")[0],
          start: "top 88%", end: wide ? "center 43%" : "top 12%",
          scrub: .45, invalidateOnRefresh: true,
        },
      });
      editorialTimeline.addLabel("grow", 0)
        .fromTo(select(".daytake-editorial-media"), { scale: .65, yPercent: 12 },
          { scale: 1, yPercent: 0, duration: .75, ease: "none" }, "grow")
        .addLabel("assemble", .42)
        .fromTo(select(".daytake-editorial-toolbar"), { x: -65, autoAlpha: 0 },
          { x: 0, autoAlpha: 1, duration: .38 }, "assemble")
        .fromTo(select(".daytake-audio"), { y: 56, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: .4 }, "assemble+=.1")
        .fromTo(select(".daytake-editorial-question"), { x: 38, y: 26, scale: .7, autoAlpha: 0 },
          { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: .43, ease: "back.out(1.1)" }, "assemble+=.14")
        .fromTo(select(".daytake-editorial-actions"), { x: 35, autoAlpha: 0 },
          { x: 0, autoAlpha: 1, duration: .35 }, "assemble+=.15")
        .fromTo(select(".daytake-trust-item"), { x: 20, autoAlpha: 0 },
          { x: 0, autoAlpha: 1, duration: .3, stagger: .07 }, "assemble+=.3")
        .fromTo(select(".daytake-editorial-connector"), { drawSVG: "0%" },
          { drawSVG: "100%", duration: .4, ease: "none" }, "assemble+=.38")
        .fromTo(select(".daytake-editorial-result"), { scale: .85, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: .25 }, "assemble+=.66");

      // Uma única sequência reversível: placas em tons pastel, retratos internos surgindo,
      // cartões brancos se abrindo e, por fim, o par externo. Nada roda em laço ocioso.
      const field = select(".daytake-portrait-field")[0] as HTMLElement;
      const peopleTimeline = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: select(".daytake-people")[0],
          start: "clamp(top 72%)", end: "clamp(top 18%)",
          scrub: .6, invalidateOnRefresh: true,
        },
      });
      peopleTimeline
        .fromTo(select(".daytake-portrait-line"), { y: 40 }, { y: 0, duration: 1.5 }, 0)
        .fromTo(select(".daytake-portrait-trace"), { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 1.65, ease: "none" }, .12);

      select(".daytake-creator-arrival").forEach((item: HTMLElement, index: number) => {
        const inner = index === 1 || index === 2;
        const side = index < 2 ? -1 : 1;
        const at = inner ? .22 + (index - 1) * .09 : 1.02;
        const plate = item.querySelector(".daytake-creator-backplate");
        const avatar = item.querySelector(".daytake-creator-avatar");
        const body = item.querySelector(".daytake-creator-body");
        const caption = item.querySelector(".daytake-creator-caption");
        const travel = field.clientWidth * (wide ? .34 : .23);
        if (inner) {
          peopleTimeline.fromTo(item, { y: 110, scale: .7 },
            { y: 0, scale: 1, duration: .94 }, 0);
        } else {
          peopleTimeline.fromTo(item, { x: side * travel, y: 56, scale: .72 }, {
            motionPath: { path: [
              { x: side * travel, y: 56 },
              { x: side * travel * .43, y: -28 },
              { x: 0, y: 0 },
            ], curviness: 1.2 },
            scale: 1, duration: 1.05,
          }, .48);
        }
        peopleTimeline
          .fromTo(plate, { opacity: 0, rotation: creators[index].tilt + side * 16 },
            { opacity: 1, rotation: creators[index].tilt, duration: .85 }, inner ? 0 : .2)
          .fromTo(avatar, { scale: .1, autoAlpha: 0 },
            { scale: 1, autoAlpha: 1, duration: .46, ease: "power3.out" }, at)
          .fromTo(body, { clipPath: "circle(2% at 50% 27%)", opacity: 0 },
            { clipPath: "circle(100% at 50% 45%)", opacity: 1, duration: .48 }, at + .24)
          .fromTo(caption, { y: 8, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: .25 }, at + .47);
      });
      select(".daytake-particle-arrival").forEach((dot: HTMLElement, index: number) => {
        const direction = index % 2 ? -1 : 1;
        const reach = wide ? 135 : 45;
        peopleTimeline.fromTo(dot, { x: direction * -reach, y: 62, autoAlpha: 0 }, {
          autoAlpha: 1, duration: 1.9, ease: "none",
          motionPath: { path: [
            { x: direction * -reach, y: 62 },
            { x: direction * -reach * .2, y: -48 - index * 7 },
            { x: 0, y: 0 },
          ], curviness: 1.5 },
        }, index * .035);
      });

      // Quem navega pelo teclado pode chegar aos botões dos criadores antes do fim da animação.
      // Nesse caso, a composição aparece inteira na hora, em vez de focar um elemento escondido.
      const revealFocusedCreator = (event: FocusEvent) => {
        if ((event.target as HTMLElement).matches(".daytake-creator:focus-visible")) {
          peopleTimeline.scrollTrigger?.getTween()?.progress(1);
          peopleTimeline.progress(1);
        }
      };
      field.addEventListener("focusin", revealFocusedCreator);

      let disposed = false;
      const refresh = () => { if (!disposed) ScrollTrigger.refresh(); };
      document.fonts.ready.then(refresh);
      // Toda imagem tem as dimensões reservadas. Recalcular quando as cópias carregam fora da tela
      // reiniciaria várias vezes a rolagem horizontal da galeria.
      return () => {
        disposed = true;
        field.removeEventListener("focusin", revealFocusedCreator);
      };
    });
    return () => media.revert();
  }, { scope: root });

  useEffect(() => {
    const strip = gallery.current;
    if (!strip) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const tracks = gsap.utils.toArray<HTMLDivElement>(".daytake-gallery-lane", strip).map((lane, index) => ({
        lane, group: lane.firstElementChild as HTMLElement, direction: index % 2 === 0 ? 1 : -1,
        period: 0, position: 0, rendered: 0, resumeAt: 0,
      }));
      const measure = () => {
        tracks.forEach(track => {
          const period = track.group.offsetWidth;
          if (period === track.period) return;
          track.position = track.period ? track.position / track.period * period : (track.direction === 1 ? 0 : period);
          track.period = period;
          track.lane.scrollLeft = track.position;
          track.rendered = track.lane.scrollLeft;
        });
      };
      const tick = (time: number, elapsed: number) => {
        if (document.hidden || root.current?.dataset.motionPaused === "true") return;
        // A visibilidade inicia o deslizamento. Um ponteiro parado sobre a galeria não deve
        // congelá-la enquanto a pessoa rola pela entrada.
        const inspecting = !!strip.querySelector(":focus-visible") || strip.matches(":active");
        for (const track of tracks) {
          if (track.lane.scrollLeft !== track.rendered) {
            track.position = track.lane.scrollLeft;
            track.rendered = track.lane.scrollLeft;
            track.resumeAt = time + .8;
          }
          if (time < track.resumeAt || inspecting || !track.period) continue;
          track.position = gsap.utils.wrap(0, track.period,
            track.position + track.direction * Math.min(elapsed, 48) * .032);
          track.lane.scrollLeft = track.position;
          track.rendered = track.lane.scrollLeft;
        }
      };
      measure();
      const resize = new ResizeObserver(measure);
      tracks.forEach(track => resize.observe(track.group));
      const view = new IntersectionObserver(([entry]) => {
        gsap.ticker.remove(tick);
        if (entry.isIntersecting) gsap.ticker.add(tick);
      });
      view.observe(strip);
      return () => { resize.disconnect(); view.disconnect(); gsap.ticker.remove(tick); };
    });
    return () => media.revert();
  }, []);

  const motionControl = (
    <button className="daytake-motion-toggle" type="button"
      aria-label={motionPaused ? "Retomar o movimento dos trabalhos" : "Pausar o movimento dos trabalhos"}
      aria-pressed={motionPaused} onClick={() => setMotionPaused(value => !value)}>
      {motionPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      <span>{motionPaused ? "Retomar" : "Pausar"}</span>
    </button>
  );

  const ritmo = ["", "tamanho-estreito", "tamanho-grande", ""];
  function photoCard(photo: Photo, copy = false, posicao = 0) {
    const Icon = categoryIcons[photo.category];
    return <div className={("daytake-photo-arrival " + ritmo[posicao % ritmo.length]).trim()} key={photo.id}>
      <button className="daytake-photo" type="button" tabIndex={copy ? -1 : undefined}
        onMouseDown={copy ? event => event.preventDefault() : undefined}
        aria-label={"Ver " + photo.title} onClick={() => abre(photo)}>
        {photo.trabalho
          ? <MidiaViva t={photo.trabalho} f={photo.formato} alt={copy ? "" : photo.description} />
          : <img src={photo.src} alt={copy ? "" : photo.description} width={photo.width} height={photo.height} loading="lazy" />}
        <span className="daytake-photo-badge daytake-category-badge"><Icon aria-hidden="true" /></span>
        <span className="daytake-photo-badge daytake-play-badge"><Play aria-hidden="true" fill="currentColor" /></span>
        <span className="daytake-photo-caption"><span className="daytake-photo-titulo">{photo.title}</span>{photo.trabalho && <small>{creditoCurto(photo.trabalho)}</small>}</span>
      </button>
    </div>;
  }

  return (
    <div className="daytake" ref={root} id="top" data-motion-paused={motionPaused || !!selected || !!video}>
      <style>{pageStyles + estilosCaptacao + estilosTrabalhos + estilosNavegacao + estilosMidia}</style>
      <LuzCursor />
      <a className="preview-skip" href="#library">Pular para os trabalhos</a>
      <header className="daytake-header daytake-wrap" data-rolou={nav.rolou || undefined}>
        <a className="daytake-logo" href="#top"><Aperture aria-hidden="true" />hadgrafia</a>
        <nav aria-label="Navegação principal">
          <a href="#trabalhos" aria-current={atual("trabalhos")}>Trabalhos</a><a href="#processo" aria-current={atual("processo")}>Processo</a><a href="#pacotes" aria-current={atual("pacotes")}>Pacotes</a><a href="#sobre" aria-current={atual("sobre")}>Sobre mim</a>
        </nav>
        <a className="daytake-header-cta" href="#briefing">Pedir orçamento</a>
      </header>
      <main>
        <section className="daytake-hero" ref={hero} aria-labelledby="daytake-title">
          <div className="daytake-mosaic" aria-hidden="true">
            <div className="daytake-mosaic-grid">
              {mosaic.map((column, index) => <div className="daytake-mosaic-column" key={index}>
                <div className="daytake-mosaic-track">{[0, 1].map(copy =>
                  <div className="daytake-mosaic-set" key={copy}>{column.map(photo =>
                    <span key={photo.id} className="daytake-mosaic-tile">
                      {photo.trabalho ? <MidiaViva t={photo.trabalho} f={photo.formato} /> : <img src={photo.src} alt="" />}
                    </span>)}</div>)}</div>
              </div>)}
            </div>
          </div>
          <div className="daytake-wrap daytake-hero-content">
            <span className="daytake-eyebrow">Giovanna Hadama · Editora de vídeo</span>
            <h1 id="daytake-title">Edição que faz<br /><span>o feed parar.</span></h1>
            <p>Edição de vídeo para quem<br className="daytake-wide-break" /> quer se destacar nas redes.</p>
            <a href="#trabalhos" className="daytake-primary daytake-hero-cta">Ver trabalhos <ArrowRight aria-hidden="true" /></a>
            <div className="daytake-counter">
              <span className="daytake-counter-icon"><Film aria-hidden="true" /></span>
              <span><small>Formatos de entrega</small><strong>9:16 · 4:5 · 1:1 · 16:9</strong></span>
            </div>
          </div>
        </section>

        <ShowreelAnimado aoAbrir={abreShowreel} />

        <section className="daytake-features daytake-wrap" id="about" aria-label="Como eu trabalho">
          <div className="daytake-feature-grid">{features.map(({ title, description, icon: Icon }) =>
            <article className="daytake-feature" key={title}>
              <span className="daytake-feature-icon"><Icon aria-hidden="true" /></span>
              <h2>{title}</h2><p>{description}</p>
            </article>)}</div>
        </section>

        <section className="daytake-library" id="library" ref={library} aria-labelledby="library-title">
          <div className="daytake-library-heading daytake-wrap">
            <h2 id="library-title">Trabalhos <span>recentes.</span></h2>
            <p>Reels, podcasts, recortes e eventos.</p>
          </div>
          <div className="daytake-gallery" ref={gallery}>
            <div className="daytake-gallery-tilt">
              {galleryRows.map((row, index) => <div className="daytake-gallery-lane" key={index}
                aria-label={index === 0 ? "Primeira fileira de trabalhos" : "Segunda fileira de trabalhos"}>
                {[0, 1, 2].map(copy => <div key={copy}
                  className={"daytake-gallery-group" + (copy ? " daytake-gallery-copy" : "")}
                  aria-hidden={copy ? "true" : undefined}>
                  {row.map((photo, posicao) => photoCard(photo, !!copy, posicao))}
                </div>)}
              </div>)}
            </div>
          </div>
          <div className="daytake-gallery-footer daytake-wrap"><span>Clique em um trabalho para ver de perto.</span>{motionControl}</div>
        </section>

        <TodosTrabalhos aoAbrir={t => setVideo({ t, f: formatoPadrao(t) })} />

        <AntesDepois foto={arquivo(epic, "v", "capa.jpg")} foco={{ objectPosition: "51% 7%" }} />

        <section className="daytake-editorial daytake-wrap" aria-labelledby="daytake-editorial-title">
          <figure className="daytake-editorial-figure">
            <div className="daytake-editorial-stage">
              <div className="daytake-editorial-media">
                <button className="daytake-editorial-photo" type="button" data-full-frame={fullFrame}
                  aria-label={"Abrir o destaque " + editorial.title} onClick={() => setSelected(editorial)}>
                  <img src={editorial.src} alt={editorial.description} width={editorial.width} height={editorial.height} loading="lazy" style={editorial.foco} />
                </button>
                <button className="daytake-editorial-open" type="button" aria-label="Ver o showreel" onClick={abreShowreel}><Play fill="currentColor" aria-hidden="true" /></button>
              </div>
              <div className="daytake-editorial-toolbar" role="group" aria-label="Ferramentas do destaque">
                <button aria-label="Abrir a imagem inteira" onClick={() => setSelected(editorial)}><ImageIcon aria-hidden="true" /></button>
                <button aria-label="Mostrar o quadro inteiro" aria-pressed={fullFrame} onClick={() => setFullFrame(value => !value)}><Crop aria-hidden="true" /></button>
                <button aria-label={saved ? "Remover dos favoritos" : "Salvar nos favoritos"} aria-pressed={saved} onClick={() => setSaved(value => !value)}>{saved ? <Check aria-hidden="true" /> : <Heart aria-hidden="true" />}</button>
                <a href={editorial.src} download="hadgrafia-destaque.jpg" aria-label="Baixar a imagem"><Download aria-hidden="true" /></a>
              </div>
              <div className="daytake-audio" aria-label="Ilustração da trilha de áudio, 1 minuto e 45 segundos">
                <div className="daytake-waveform" aria-hidden="true">{waveform.map((height, index) => <i key={index} style={{ height }} />)}</div>
                <div className="daytake-audio-meta"><span><Play size={10} fill="currentColor" /> Trilha e áudio</span><span>01:45</span></div>
                <span className="daytake-audio-progress" aria-hidden="true" />
              </div>
              <svg className="daytake-editorial-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path className="daytake-editorial-connector" d="M 86 61 H 94 Q 97 61 97 64 V 85 Q 97 88 94 88 H 79 M 82 86 L 79 88 L 82 90" />
              </svg>
              <button className="daytake-editorial-card daytake-editorial-question" type="button"
                aria-label="Ver o antes" onClick={() => setSelected(question)}>
                <span className="daytake-mini-image"><img src={question.src} alt="" width="358" height="358" loading="lazy" style={question.foco} /><i><Play fill="currentColor" /></i></span>
                <strong>Antes</strong><small>Material bruto</small>
              </button>
              <button className="daytake-editorial-card daytake-editorial-result" type="button"
                aria-label="Ver o depois" onClick={() => setSelected(photos[4])}>
                <img src={photos[4].src} alt="" width="358" height="358" loading="lazy" />
                <strong>Depois: vídeo pronto.</strong>
              </button>
            </div>
            <figcaption>Por trás de cada corte.</figcaption>
          </figure>
          <div className="daytake-editorial-content">
            <h2 id="daytake-editorial-title">Do material bruto<br />ao vídeo <span>pronto.</span></h2>
            <p>Você envia o material e eu cuido do resto: decupagem, cortes, legendas, cor, trilha e motion. O vídeo chega pronto para postar.</p>
            <div className="daytake-editorial-actions">
              <a className="daytake-primary" href={linkWhats()} target="_blank" rel="noopener">Pedir orçamento <ArrowRight aria-hidden="true" /></a>
              <button className="daytake-watch" type="button" onClick={abreShowreel}><span><Play fill="currentColor" aria-hidden="true" /></span>Ver showreel</button>
            </div>
            <div className="daytake-trust">
              <div className="daytake-trust-item"><Aperture aria-hidden="true" /><span>Premiere Pro<br />e After Effects</span></div>
              <div className="daytake-trust-item"><BadgeCheck aria-hidden="true" /><span>Legendas<br />dinâmicas</span></div>
              <div className="daytake-trust-item"><MessageCircle aria-hidden="true" /><span>Contato direto<br />pelo WhatsApp</span></div>
            </div>
          </div>
        </section>

        <section className="daytake-people" id="portraits" aria-labelledby="daytake-people-title">
          <div className="daytake-wrap">
            <h2 id="daytake-people-title">Um ritmo para<br />cada <span>formato.</span></h2>
            <p>Cada tipo de vídeo pede um jeito de editar.</p>
          </div>
          <div className="daytake-portrait-field" ref={campoLinha}>
            <svg className="daytake-portrait-line" viewBox={`0 0 ${linha.w} ${linha.h}`} aria-hidden="true">
              <path className="daytake-portrait-trace" d={linha.d} pathLength={1} />
            </svg>
            {[0,1,2,3].map(index => <span className={"daytake-particle-arrival particle-" + index} key={index} aria-hidden="true"><i className="daytake-particle" /></span>)}
            <ul className="daytake-creators">{creators.map(({ foto, name, specialty, color, tilt }) =>
              <li className="daytake-creator-arrival" key={name}>
                <button className="daytake-creator" type="button" onClick={() => filtraTrabalhos(name)} aria-label={"Ver trabalhos de " + name}>
                  <span className={"daytake-creator-plate " + color} style={{ "--tilt": tilt + "deg" } as CSSProperties}>
                    <span className={"daytake-creator-backplate " + color} aria-hidden="true" />
                    <span className="daytake-creator-body" aria-hidden="true" />
                    <span className="daytake-creator-avatar"><img src={foto} alt="" width="400" height="400" loading="lazy" /></span>
                    <span className="daytake-creator-caption"><strong>{name}</strong><span className="daytake-creator-badge">Ver <ArrowUpRight aria-hidden="true" /></span></span>
                  </span>
                  <small className="daytake-creator-specialty">{specialty}</small>
                </button>
              </li>)}</ul>
          </div>
          <a className="daytake-text-link" href="#trabalhos">Ver todos os trabalhos <ArrowUpRight aria-hidden="true" /></a>
        </section>
        <ComoFunciona item={photos[10].trabalho ? { t: photos[10].trabalho, f: photos[10].formato } : undefined} foto={photos[10].src} />
        <Pacotes aoEscolher={escolhePacote} />

        <section className="daytake-sobre daytake-wrap" id="sobre" aria-labelledby="daytake-sobre-title">
          <figure className="daytake-sobre-foto">
            <img src={fotoGiovanna} alt="Giovanna Hadama em retrato preto e branco, olhando para o alto" width="760" height="1388" loading="lazy" />
          </figure>
          <div className="daytake-sobre-texto">
            <span className="daytake-eyebrow">Sobre mim</span>
            <h2 id="daytake-sobre-title">Oi, eu sou a <span>Giovanna.</span></h2>
            <p>O vídeo me acompanha desde 2017, quando um curso técnico me apresentou à edição e eu não parei mais.
              Há 3 anos edito profissionalmente, sempre com o olhar de quem também estudou comunicação visual e fotografia.</p>
            <p>Gosto de vídeos com ritmo e personalidade: reels criativos, podcasts, VTs institucionais, eventos e YouTube em todos os formatos.
              Comigo você tem prazo cumprido, estética caprichada, cor e áudio no ponto, e uma parceira do briefing à entrega.</p>
            <p>O que me move é crescer no audiovisual. O sonho? Videoclipes, séries, filmes e realities. Por isso cada projeto recebe o meu melhor.</p>
            <ul className="daytake-sobre-formacao" aria-label="Formação">
              <li><b>2017</b><span><strong>Escola Saga</strong> · edição de vídeo, 3D, arte vetorial, desenho e pintura</span></li>
              <li><b>Técnico</b><span><strong>Etec Carlos de Campos</strong> · Comunicação Visual</span></li>
              <li><b>Técnico</b><span><strong>Fábrica de Cultura</strong> · Fotografia</span></li>
              <li><b>2027</b><span><strong>Barão de Mauá</strong> · Produção Audiovisual (em conclusão)</span></li>
            </ul>
            <ul className="daytake-sobre-ferramentas" aria-label="Ferramentas">
              <li>Premiere Pro</li><li>After Effects</li><li>Photoshop</li><li>Illustrator</li><li>CapCut</li>
            </ul>
            <div className="daytake-sobre-acoes">
              <a className="daytake-primary" href="#briefing">Pedir orçamento <ArrowRight aria-hidden="true" /></a>
              <a className="daytake-text-link" href={linkWhats()} target="_blank" rel="noreferrer">Falar no WhatsApp</a>
            </div>
          </div>
        </section>

        <Briefing pacoteEscolhido={pacote} />
        <Perguntas />
      </main>
      <VoltarTopo visivel={nav.longe} />
      <footer className="daytake-footer daytake-wrap">
        <div><a className="daytake-logo" href="#top"><Aperture aria-hidden="true" />hadgrafia</a><p>Giovanna Hadama · Edição de vídeo.</p></div>
        <nav aria-label="Navegação do rodapé"><a href="#showreel">Showreel</a><a href="#library">Destaques</a><a href="#trabalhos">Todos os trabalhos</a><a href="#antes-depois">Antes e depois</a><a href="#processo">Processo</a><a href="#pacotes">Pacotes</a><a href="#sobre">Sobre mim</a><a href="#briefing">Briefing</a><a href="#perguntas">Perguntas</a></nav>
        <small className="daytake-demo-note">hadgrafia.profissional@gmail.com · WhatsApp (11) 98913-5902 · behance.net/hadgrafia</small>
      </footer>
      <ContatoFixo />
      {selected && <PreviewDialog label={selected.title} vertical onClose={() => setSelected(null)}>
        <div className="daytake-dialog-tela">
          <img src={selected.src} alt={selected.description} width={selected.width} height={selected.height} />
          <span aria-hidden="true"><Play fill="currentColor" /></span>
        </div>
        <div className="daytake-dialog-info"><div><h2>{selected.title}</h2><p>{selected.description}</p></div>
          <a className="preview-icon-button" href={selected.src} download aria-label={"Baixar " + selected.title}><Download aria-hidden="true" /></a></div>
      </PreviewDialog>}
      {video && <PreviewDialog label={video.t.titulo} vertical={video.f === "v"} largo={video.f === "h"} onClose={() => setVideo(null)}>
        <PlayerVideo trabalho={video.t} formato={video.f} aoMudarFormato={f => setVideo({ t: video.t, f })} />
        <div className="daytake-dialog-info"><div><h2>{video.t.titulo}</h2>{video.t === showreel ? <p>Trechos de trabalhos editados por mim para clientes da Harmonika Produtora.</p>
          : <><p className="daytake-dialog-cliente">{credito(video.t)}</p><p>{video.t.categoria}</p></>}</div></div>
      </PreviewDialog>}
    </div>
  );
}
