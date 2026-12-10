/* Estilos da seção "Todos os trabalhos" e do player de vídeo. Mesmas variáveis do site. */
export const estilosTrabalhos = `
/* Seção */
.trab-topo { display: flex; align-items: end; justify-content: space-between; gap: 24px; flex-wrap: wrap; }
.trab-topo h2 { margin-top: 14px; }
.trab-topo p { max-width: 40ch; margin: 0; color: var(--muted); font-size: .92rem; line-height: 1.6; }
.trab-filtros { display: flex; gap: 8px; margin: clamp(16px, 2.6vh, 28px) 0 clamp(14px, 2.2vh, 22px); overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; }
.trab-filtros::-webkit-scrollbar { display: none; }
.trab-filtros button {
  flex: none; min-height: 38px; padding: 0 16px; border-radius: 99px; font-size: .8rem; font-weight: 600; cursor: pointer;
  color: var(--muted); background: rgb(255 255 255 / .04); border: 1px solid var(--vidro-borda); transition: color .2s, background .2s, border-color .2s;
}
.trab-filtros button:hover { color: var(--ink); border-color: rgb(255 255 255 / .2); }
.trab-filtros button[aria-pressed="true"] { color: #0a0a0a; background: var(--sage); border-color: transparent; }

.trab-trilho-area { position: relative; --alto: clamp(260px, calc(100svh - 360px), 540px); }
.trab-trilho {
  display: flex; gap: 14px; margin: 0; padding: 4px 2px 10px; list-style: none; overflow-x: auto;
  scroll-snap-type: x mandatory; scroll-padding-inline: 2px; scrollbar-width: thin; scrollbar-color: rgb(255 255 255 / .15) transparent;
  overscroll-behavior-x: contain;
}
.trab-cartao { flex: none; scroll-snap-align: start; }
.trab-nota { display: none; }
/* Computador: título e filtros na mesma linha, vídeos grandes ocupando a largura toda e centralizados,
   e o texto de apoio pequeno, centralizado embaixo. */
@media (min-width: 1000px) {
  .daytake main > section.trab { display: grid; grid-template-columns: auto minmax(0, 1fr); align-content: safe center; column-gap: 32px; }
  .trab-topo p, .trab-topo .daytake-eyebrow { display: none; }
  .trab-topo h2 { margin-top: 0; }
  .trab-filtros { align-self: end; justify-content: flex-end; margin: 0 0 4px; }
  .trab-trilho-area { grid-column: 1 / -1; margin-top: clamp(18px, 3vh, 30px); --alto: clamp(300px, calc(100svh - 300px), 660px); }
  .trab-trilho { justify-content: safe center; gap: 18px; }
  .trab-texto strong { font-size: .95rem; }
  .trab-nota { display: block; grid-column: 1 / -1; margin: 10px 0 0; text-align: center; color: var(--muted); font-size: .74rem; }
}
.trab-cartao > button { display: grid; gap: 10px; width: 100%; padding: 0; text-align: left; color: inherit; background: none; border: 0; cursor: pointer; }
.trab-midia { position: relative; display: block; height: var(--alto); border-radius: 16px; overflow: hidden; background: #111; border: 1px solid var(--vidro-borda); }
.trab-v { width: calc(var(--alto) * 9 / 16); }
.trab-h { width: calc(var(--alto) * 9 / 16 * 1.9); }
.trab-midia img, .trab-midia video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .5s cubic-bezier(.2, .7, .2, 1), opacity .3s; }
.trab-midia img[data-falhou] { visibility: hidden; }
.trab-midia::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 55%, rgb(0 0 0 / .55)); pointer-events: none; }
.trab-cartao > button:hover .trab-midia :is(img, video), .trab-cartao > button:focus-visible .trab-midia :is(img, video) { transform: scale(1.04); }
.trab-play {
  position: absolute; left: 50%; top: 50%; z-index: 1; display: grid; place-items: center; width: 52px; height: 52px; margin: -26px 0 0 -26px;
  border-radius: 50%; color: #0a0a0a; background: rgb(244 244 242 / .92); box-shadow: 0 10px 30px rgb(0 0 0 / .4);
  transition: transform .25s, opacity .25s;
}
.trab-play svg { width: 18px; height: 18px; margin-left: 2px; }
.trab-cartao > button:hover .trab-play { transform: scale(1.08); }
.trab-selos { position: absolute; left: 10px; bottom: 10px; z-index: 1; display: flex; flex-wrap: wrap; gap: 5px; }
.trab-selos i { padding: 3px 8px; border-radius: 99px; font-style: normal; font-size: .6rem; font-weight: 600; letter-spacing: .06em; color: #fff; background: rgb(0 0 0 / .45); border: 1px solid rgb(255 255 255 / .18); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
.trab-selos .trab-selo-ad { color: #0a0a0a; background: var(--sage); border-color: transparent; }
.trab-texto { display: grid; gap: 3px; max-width: 100%; }
.trab-texto small { color: var(--muted); font-size: .68rem; letter-spacing: .04em; }
.trab-cliente { color: var(--sage); font-size: .7rem; line-height: 1.35; }
.trab-texto strong { font-size: .86rem; font-weight: 600; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.trab-seta {
  position: absolute; top: calc(var(--alto) / 2 - 22px); z-index: 2; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%;
  color: var(--ink); background: rgb(12 12 12 / .7); border: 1px solid var(--vidro-borda); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  cursor: pointer; transition: opacity .2s;
}
.trab-seta:disabled { opacity: 0; pointer-events: none; }
.trab-seta svg { width: 20px; height: 20px; }
.trab-seta-esq { left: -10px; }
.trab-seta-dir { right: -10px; }
@media (max-width: 760px) {
  .trab-trilho-area { --alto: clamp(240px, calc(100svh - 400px), 460px); }
  .trab-seta { display: none; }
  .trab-topo p { font-size: .84rem; }
}

/* Janela do player */
.daytake .preview-dialog.preview-dialog-largo { width: min(1100px, calc(100% - 28px), calc((100svh - 150px) * 16 / 9)); }

/* Player */
.daytake .preview-dialog .preview-close { z-index: 6; }
.player { display: grid; gap: 10px; }
.player-moldura { position: relative; overflow: hidden; border-radius: 14px; background: #000; }
.player-v .player-moldura { height: min(76svh, 820px); aspect-ratio: 9 / 16; max-width: calc(100vw - 52px); }
.player-h .player-moldura { width: 100%; aspect-ratio: 16 / 9; }
.player-moldura[data-tela-cheia="true"] { height: 100%; width: 100%; max-width: none; aspect-ratio: auto; border-radius: 0; }
.player-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; background: #000; }
.player-antes { pointer-events: none; }
.player-play-grande {
  position: absolute; left: 50%; top: 50%; z-index: 3; display: grid; place-items: center; width: 74px; height: 74px; margin: -37px 0 0 -37px;
  border-radius: 50%; color: #0a0a0a; background: rgb(244 244 242 / .94); border: 0; cursor: pointer; box-shadow: 0 16px 40px rgb(0 0 0 / .45);
}
.player-play-grande svg { width: 26px; height: 26px; margin-left: 3px; }
.player-carregando { position: absolute; left: 50%; top: 50%; z-index: 3; width: 40px; height: 40px; margin: -20px 0 0 -20px; color: var(--sage); animation: player-gira 1s linear infinite; }
@keyframes player-gira { to { transform: rotate(360deg); } }

.player-controles {
  position: absolute; left: 0; right: 0; bottom: 0; z-index: 4; padding: 26px 12px 10px;
  background: linear-gradient(180deg, transparent, rgb(0 0 0 / .78)); transition: opacity .25s;
}
.player-barra { position: relative; height: 18px; display: grid; align-items: center; }
.player-barra::before { content: ""; position: absolute; left: 0; right: 0; height: 4px; border-radius: 4px; background: rgb(255 255 255 / .22); }
.player-barra-cheia { position: absolute; left: 0; height: 4px; border-radius: 4px; background: var(--sage); pointer-events: none; }
.player-barra input { position: relative; width: 100%; height: 18px; margin: 0; opacity: 0; cursor: pointer; }
.player-barra:focus-within::before { outline: 2px solid var(--focus); outline-offset: 3px; }
.player-botoes { display: flex; align-items: center; gap: 4px; margin-top: 4px; }
.player-botoes button, .player-qualidade > button {
  display: inline-flex; align-items: center; gap: 6px; min-width: 36px; height: 36px; padding: 0 8px; border-radius: 9px;
  color: #fff; background: transparent; border: 0; cursor: pointer; font-size: .74rem; font-weight: 600;
}
.player-botoes button:hover { background: rgb(255 255 255 / .12); }
.player-botoes svg { width: 18px; height: 18px; flex: none; }
.player-som[aria-pressed="false"] { color: var(--sage); }
.player-tempo { padding: 0 6px; color: rgb(255 255 255 / .85); font-size: .72rem; font-variant-numeric: tabular-nums; white-space: nowrap; }
.player-espaco { flex: 1; }
.player-qualidade { position: relative; }
.player-menu {
  position: absolute; right: 0; bottom: calc(100% + 8px); display: grid; min-width: 140px; padding: 6px; border-radius: 12px;
  background: rgb(18 18 18 / .96); border: 1px solid var(--vidro-borda); box-shadow: 0 18px 40px rgb(0 0 0 / .5);
}
.player-menu button { justify-content: space-between; width: 100%; color: var(--ink); }
.player-menu button[aria-checked="true"] { color: var(--sage); }
.player-menu button[aria-checked="true"]::after { content: "✓"; }

.player-corte { position: absolute; top: 0; bottom: 0; z-index: 2; width: 2px; margin-left: -1px; background: #fff; box-shadow: 0 0 12px rgb(0 0 0 / .6); pointer-events: none; }
.player-corte i { position: absolute; top: 50%; left: 50%; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; background: #fff; box-shadow: 0 6px 20px rgb(0 0 0 / .45); }
.player-corte i::before { content: "‹ ›"; position: absolute; inset: 0; display: grid; place-items: center; color: #0a0a0a; font-size: .8rem; font-weight: 700; font-style: normal; }
.player-corte-range { position: absolute; inset: 0 0 64px; z-index: 2; width: 100%; height: calc(100% - 64px); margin: 0; opacity: 0; cursor: ew-resize; }
.player-etiqueta { position: absolute; bottom: 82px; z-index: 3; padding: 5px 11px; border-radius: 99px; font-size: .62rem; letter-spacing: .12em; text-transform: uppercase; color: #fff; background: rgb(0 0 0 / .45); border: 1px solid rgb(255 255 255 / .2); pointer-events: none; }
.player-etiqueta-antes { left: 12px; }
.player-etiqueta-depois { right: 12px; color: #0a0a0a; background: var(--sage); border-color: transparent; }

.player-aviso { margin: 0; color: var(--muted); font-size: .78rem; }
.player-opcoes { display: flex; flex-wrap: wrap; gap: 8px; }
.player-alterna { display: inline-flex; padding: 3px; border-radius: 99px; background: rgb(255 255 255 / .05); border: 1px solid var(--vidro-borda); }
.player-alterna button, .player-comparar {
  display: inline-flex; align-items: center; gap: 7px; min-height: 36px; padding: 0 14px; border-radius: 99px;
  color: var(--muted); background: transparent; border: 0; cursor: pointer; font-size: .76rem; font-weight: 600;
}
.player-alterna button svg, .player-comparar svg { width: 16px; height: 16px; }
.player-alterna button[aria-pressed="true"] { color: #0a0a0a; background: var(--sage); }
.player-comparar { color: var(--ink); background: rgb(255 255 255 / .05); border: 1px solid var(--vidro-borda); }
.player-comparar[aria-pressed="true"] { color: #0a0a0a; background: var(--sage); border-color: transparent; }
@media (max-width: 760px) {
  .player-v .player-moldura { height: min(70svh, calc((100vw - 52px) * 16 / 9)); }
  .player-som span, .player-qualidade span { display: none; }
  .player-tempo { font-size: .68rem; }
}
`;
