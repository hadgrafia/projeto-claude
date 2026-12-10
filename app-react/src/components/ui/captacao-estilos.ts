/* Estilos das seções de captação de clientes. Usam as mesmas variáveis do site:
   --sage (destaque), --vidro e --vidro-borda (painéis), --ink e --muted (texto). */
export const estilosCaptacao = `
.daytake main > section.cap-reel, .daytake main > section.cap-processo { display: grid; align-content: safe center; }
.cap-cabeca { text-align: center; display: grid; justify-items: center; margin-bottom: clamp(22px, 3.5vh, 40px); }
.cap-cabeca h2, .cap-reel-texto h2, .cap-processo-lado h2 { margin-top: 16px; }
.cap-cabeca p, .cap-reel-texto p, .cap-processo-lado > p { max-width: 52ch; margin: 14px 0 0; color: var(--muted); font-size: .95rem; line-height: 1.65; }
.cap-processo-lado > p strong { color: var(--ink); font-weight: 600; }
.cap-botao-vidro {
  display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 50px; padding: 0 22px;
  border-radius: 99px; color: var(--ink); font-size: .84rem; font-weight: 600; cursor: pointer;
  background: rgb(255 255 255 / .05); border: 1px solid var(--vidro-borda);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); transition: background .2s, border-color .2s;
}
.cap-botao-vidro:hover { background: rgb(255 255 255 / .1); border-color: rgb(255 255 255 / .2); }
.cap-botao-vidro svg, .daytake .daytake-primary svg { width: 16px; height: 16px; }
.cap-painel-vidro, .cap-pacote, .brf, .cap-passo, .cap-fio, .cap-faq details {
  background: linear-gradient(160deg, rgb(255 255 255 / .06), rgb(255 255 255 / .015));
  border: 1px solid var(--vidro-borda); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .06);
}

/* Showreel */
.cap-reel { --alt: min(calc(100svh - 300px), 660px); grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: clamp(28px, 6vw, 96px); }
.cap-reel-texto .daytake-primary { margin-top: 28px; }
.cap-reel-mesa { display: grid; gap: 12px; justify-items: center; width: max(calc(var(--alt) * 9 / 16), min(440px, 100%)); justify-self: center; }
.reel-monitor { position: relative; height: var(--alt); aspect-ratio: 9 / 16; border-radius: 22px; overflow: hidden; background: #000; border: 1px solid var(--vidro-borda); box-shadow: 0 30px 90px rgb(0 0 0 / .6), 0 0 80px rgb(150 200 140 / .08); }
.reel-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.reel-sombra { position: absolute; inset: 0; background: linear-gradient(180deg, rgb(0 0 0 / .4), transparent 18%, transparent 62%, rgb(0 0 0 / .72)); pointer-events: none; }
.reel-rotulo { position: absolute; top: 14px; font-size: .6rem; letter-spacing: .06em; text-transform: uppercase; color: rgb(255 255 255 / .85); }
.reel-rotulo { left: 14px; right: 14px; display: flex; align-items: center; gap: 7px; line-height: 1.3; text-shadow: 0 1px 6px rgb(0 0 0 / .6); }
.reel-rotulo::before { content: ""; flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--sage); }
.reel-palavras { position: absolute; left: 10%; right: 10%; bottom: 9%; height: 1.1em; font-size: clamp(2rem, calc(var(--alt) * .085), 3.4rem); }
.reel-palavra { position: absolute; left: 0; bottom: 0; opacity: 0; visibility: hidden; white-space: nowrap; color: #fff; font-family: "Inter Tight Variable", system-ui, sans-serif; font-weight: 700; font-size: 1em; line-height: 1; letter-spacing: -.035em; text-shadow: 0 4px 24px rgb(0 0 0 / .5); }
.reel-palavra[data-ativa] { opacity: 1; visibility: visible; }
.reel-linha { position: relative; box-sizing: border-box; width: 100%; display: grid; grid-template-columns: 26px 1fr; gap: 6px 8px; padding: 12px 14px; border-radius: 14px; background: rgb(255 255 255 / .04); border: 1px solid var(--vidro-borda); }
.reel-trilha-nome { font-size: .58rem; color: var(--muted); align-self: center; letter-spacing: .1em; }
.reel-trilha { display: flex; gap: 3px; height: 30px; }
.reel-clipe { flex: 1; min-width: 0; border-radius: 5px; background-size: cover; background-position: center; opacity: .38; filter: grayscale(1); outline: 1px solid transparent; transition: opacity .2s, filter .2s, outline-color .2s; }
.reel-clipe[data-ativo="sim"] { opacity: 1; filter: none; outline-color: var(--sage); }
.reel-audio { align-items: center; gap: 2px; height: 22px; }
.reel-audio i { flex: 1; border-radius: 2px; background: rgb(185 211 168 / .45); }
.reel-agulha-area { position: absolute; top: 6px; bottom: 6px; left: 48px; right: 14px; pointer-events: none; }
.reel-agulha { position: absolute; top: 0; bottom: 0; left: 0; width: 2px; margin-left: -1px; background: var(--sage); box-shadow: 0 0 10px var(--sage); }

/* Antes e depois */
.cap-comparador { position: relative; aspect-ratio: 16 / 9; width: min(100%, 1000px, calc((100svh - 380px) * 16 / 9)); margin-inline: auto; border-radius: 22px; overflow: hidden; border: 1px solid var(--vidro-borda); box-shadow: 0 30px 90px rgb(0 0 0 / .55); user-select: none; }
.cap-comparador img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.cap-bruto { filter: saturate(.35) contrast(.72) brightness(1.14) sepia(.08); }
.cap-pos { position: absolute; inset: 0; clip-path: inset(0 0 0 var(--pos)); }
.cap-pos img { filter: saturate(1.18) contrast(1.1); }
.cap-pos::after { content: ""; position: absolute; inset: 0; background: radial-gradient(120% 90% at 50% 45%, transparent 55%, rgb(0 0 0 / .45)); }
.cap-rotulo { position: absolute; top: 16px; z-index: 2; padding: 6px 12px; border-radius: 99px; font-size: .66rem; letter-spacing: .12em; text-transform: uppercase; color: #fff; background: rgb(0 0 0 / .4); border: 1px solid rgb(255 255 255 / .2); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
.cap-rotulo-bruto { left: 16px; }
.cap-rotulo-pos { right: 16px; color: #0a0a0a; background: var(--sage); border-color: transparent; }
.cap-barra { position: absolute; top: 0; bottom: 0; left: var(--pos); width: 2px; translate: -1px 0; background: #fff; box-shadow: 0 0 18px rgb(0 0 0 / .5); z-index: 2; pointer-events: none; }
.cap-alca { position: absolute; top: 50%; left: 50%; translate: -50% -50%; width: 48px; height: 48px; display: grid; place-items: center; border-radius: 50%; color: #0a0a0a; background: #fff; box-shadow: 0 8px 30px rgb(0 0 0 / .4); transition: scale .2s; }
.cap-alca svg { width: 20px; height: 20px; }
.cap-comparador input { position: absolute; inset: 0; z-index: 3; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; }
.cap-comparador:has(input:focus-visible) .cap-alca { outline: 3px solid var(--sage); outline-offset: 3px; }
.cap-comparador:has(input:active) .cap-alca { scale: 1.12; }
.cap-ajustes { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; list-style: none; padding: 0; margin: 22px 0 0; }
.cap-ajustes li, .daytake-sobre-ferramentas li { padding: 8px 14px; border-radius: 99px; font-size: .74rem; color: var(--ink); background: rgb(255 255 255 / .05); border: 1px solid var(--vidro-borda); }

/* Como funciona */
.cap-processo { grid-template-columns: minmax(0, .95fr) minmax(0, 1.05fr); align-items: center; column-gap: clamp(28px, 5vw, 80px); }
.cap-fio { margin: 26px 0 0; padding: 12px; border-radius: 20px; max-width: 520px; }
.fio-tela { position: relative; aspect-ratio: 16 / 8; border-radius: 12px; overflow: hidden; }
.fio-tela :is(img, video) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.fio-selo { position: absolute; left: 10px; top: 10px; padding: 5px 10px; border-radius: 99px; font-size: .6rem; letter-spacing: .08em; text-transform: uppercase; color: #fff; background: rgb(0 0 0 / .5); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
.fio-barra { position: relative; height: 4px; margin: 16px 6px 12px; border-radius: 4px; background: rgb(255 255 255 / .12); }
.fio-agulha { position: absolute; top: -5px; width: 2px; height: 14px; background: #fff; border-radius: 2px; }
.fio-marca { position: absolute; top: -6px; width: 16px; height: 16px; margin-left: -8px; border-radius: 50%; background: var(--sage); box-shadow: 0 0 12px var(--sage); border: 3px solid #0d0d0d; }
.fio-comentarios { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.fio-comentario { display: flex; gap: 10px; align-items: baseline; padding: 8px 10px; border-radius: 10px; font-size: .74rem; color: var(--ink); background: rgb(255 255 255 / .04); }
.fio-comentario b { flex: none; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--sage); }
.cap-passos { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.cap-passo { display: grid; grid-template-columns: auto auto 1fr; align-items: center; gap: 14px; padding: 14px 18px; border-radius: 16px; }
.cap-passo-n { font-family: "Instrument Serif", Georgia, serif; font-style: italic; font-size: 1.5rem; color: var(--sage); width: 2ch; }
.cap-passo-icone { width: 38px; height: 38px; display: grid; place-items: center; border-radius: 50%; border: 1px solid var(--vidro-borda); color: var(--ink); }
.cap-passo-icone svg { width: 16px; height: 16px; }
.cap-passo h3 { margin: 0; font-size: .95rem; font-weight: 600; letter-spacing: -.01em; }
.cap-passo p { margin: 3px 0 0; font-size: .78rem; line-height: 1.5; color: var(--muted); }

/* Pacotes */
.cap-pacotes-grade { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(12px, 1.6vw, 22px); align-items: stretch; }
.cap-pacote { position: relative; display: flex; flex-direction: column; padding: clamp(22px, 2.4vw, 32px); border-radius: 24px; }
.cap-pacote-destaque { border-color: rgb(185 211 168 / .45); box-shadow: 0 0 0 1px rgb(185 211 168 / .15), 0 0 70px rgb(150 200 140 / .14), inset 0 1px 0 rgb(255 255 255 / .08); }
.cap-pacote-selo { position: absolute; top: -12px; left: 50%; translate: -50% 0; white-space: nowrap; padding: 5px 12px; border-radius: 99px; font-size: .64rem; font-weight: 600; color: #0a0a0a; background: var(--sage); }
.cap-pacote h3 { margin: 0; font-family: "Instrument Serif", Georgia, serif; font-style: italic; font-weight: 400; font-size: 2rem; }
.cap-pacote > p { margin: 8px 0 0; font-size: .8rem; line-height: 1.55; color: var(--muted); min-height: 2.6em; }
.cap-preco { display: flex; align-items: baseline; gap: 8px; margin: 18px 0; padding-bottom: 18px; border-bottom: 1px solid var(--vidro-borda); }
.cap-preco strong { font-size: 2rem; font-weight: 600; letter-spacing: -.03em; }
.cap-preco span { font-size: .74rem; color: var(--muted); }
.cap-pacote ul { list-style: none; margin: 0 0 22px; padding: 0; display: grid; gap: 10px; flex: 1; }
.cap-pacote li { display: flex; gap: 10px; align-items: flex-start; font-size: .8rem; line-height: 1.4; }
.cap-pacote li svg { flex: none; width: 15px; height: 15px; margin-top: 1px; color: var(--sage); }
.cap-pacote .daytake-primary, .cap-pacote .cap-botao-vidro { width: 100%; }

/* Briefing */
.brf { width: min(100%, 820px); margin-inline: auto; padding: clamp(18px, 2.6vw, 30px); border-radius: 26px; }
.brf-linha { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 14px; }
.brf-tc { font-size: .66rem; font-variant-numeric: tabular-nums; letter-spacing: .06em; color: var(--sage); }
.brf-clipes { position: relative; display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; }
.brf-clipe { height: 30px; display: grid; place-items: center; border-radius: 7px; font-size: .64rem; font-weight: 600; color: var(--muted); background: rgb(255 255 255 / .04); border: 1px solid var(--vidro-borda); transition: background .35s, color .35s, border-color .35s; }
.brf-clipe[data-estado="feito"] { color: #0a0a0a; background: rgb(185 211 168 / .75); border-color: transparent; }
.brf-clipe[data-estado="atual"] { color: var(--ink); background: rgb(185 211 168 / .14); border-color: rgb(185 211 168 / .6); }
.brf-agulha { position: absolute; top: -6px; bottom: -6px; width: 2px; margin-left: -1px; background: var(--sage); box-shadow: 0 0 12px var(--sage); transition: left .55s cubic-bezier(.65, 0, .35, 1); }
.brf-agulha::before { content: ""; position: absolute; top: -5px; left: -4px; width: 10px; height: 8px; background: var(--sage); clip-path: polygon(0 0, 100% 0, 50% 100%); }
.brf-contagem { margin: 14px 0 0; font-size: .7rem; color: var(--muted); }
.brf-corpo { min-height: clamp(200px, 30vh, 320px); }
.brf-pergunta { margin: 10px 0 16px; font-size: clamp(1.5rem, 2.4vw, 2.1rem); font-weight: 700; letter-spacing: -.03em; }
.brf-pergunta span { font-family: "Instrument Serif", Georgia, serif; font-style: italic; font-weight: 400; color: var(--sage); }
.brf-campos { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin-top: 4px; }
.brf-campo { display: grid; gap: 6px; font-size: .72rem; color: var(--muted); }
.brf-campo small { font-size: .66rem; }
.brf-campo input, .brf-campo textarea {
  width: 100%; box-sizing: border-box; padding: 13px 15px; border-radius: 12px; font: inherit; font-size: .88rem; color: var(--ink);
  background: rgb(255 255 255 / .04); border: 1px solid var(--vidro-borda); color-scheme: dark; resize: vertical;
  transition: border-color .2s, box-shadow .2s, background .2s;
}
.brf-campo input::placeholder, .brf-campo textarea::placeholder { color: rgb(255 255 255 / .3); }
.brf-campo input:focus, .brf-campo textarea:focus { outline: none; border-color: var(--sage); background: rgb(185 211 168 / .06); box-shadow: 0 0 0 4px rgb(185 211 168 / .12); }
.brf-grupo { border: 0; margin: 0 0 14px; padding: 0; min-width: 0; }
.brf-grupo legend { padding: 0; margin-bottom: 8px; font-size: .72rem; color: var(--muted); }
.brf-fichas { display: flex; flex-wrap: wrap; gap: 7px; }
.brf-ficha {
  display: inline-flex; align-items: center; gap: 7px; min-height: 38px; padding: 0 14px; border-radius: 99px; cursor: pointer;
  font: inherit; font-size: .78rem; color: var(--ink); background: rgb(255 255 255 / .04); border: 1px solid var(--vidro-borda);
  transition: background .2s, color .2s, border-color .2s, scale .15s;
}
.brf-ficha svg { width: 13px; height: 13px; opacity: .6; }
.brf-ficha:hover { border-color: rgb(255 255 255 / .25); }
.brf-ficha:active { scale: .96; }
.brf-ficha[aria-pressed="true"] { color: #0a0a0a; background: var(--sage); border-color: var(--sage); }
.brf-ficha[aria-pressed="true"] svg { opacity: 1; }
.brf-duplo { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
.brf-resumo { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 6px 18px; }
.brf-resumo li { padding: 8px 0; border-bottom: 1px solid var(--vidro-borda); font-size: .8rem; overflow-wrap: anywhere; }
.brf-resumo li span { display: block; font-size: .64rem; color: var(--muted); margin-bottom: 2px; }
.brf-nota { margin: 16px 0 0; font-size: .76rem; color: var(--muted); line-height: 1.55; }
.brf-envio { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }
.brf-erro { min-height: 1.2em; margin: 8px 0 0; font-size: .74rem; color: #f4f4f2; }
.brf-erro:not(:empty)::before { content: "• "; color: var(--sage); }
.brf-navegacao { display: flex; justify-content: space-between; gap: 10px; margin-top: 6px; }

/* Perguntas frequentes */
.cap-faq { width: min(100%, 820px); margin-inline: auto; display: grid; gap: 8px; }
.cap-faq details { border-radius: 16px; overflow: hidden; }
.cap-faq summary { list-style: none; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 17px 20px; font-size: .9rem; font-weight: 500; }
.cap-faq summary::-webkit-details-marker { display: none; }
.cap-faq summary svg { flex: none; width: 18px; height: 18px; color: var(--sage); transition: rotate .3s; }
.cap-faq details[open] summary svg { rotate: 45deg; }
.cap-faq details p { margin: 0; padding: 0 20px 18px; font-size: .82rem; line-height: 1.65; color: var(--muted); animation: faq-abre .35s ease; }
@keyframes faq-abre { from { opacity: 0; translate: 0 -6px; } }
.cap-faq-mais { text-align: center; margin: 22px 0 0; font-size: .8rem; color: var(--muted); }
.cap-faq-mais a { color: var(--sage); text-decoration: underline; text-underline-offset: 3px; }

/* Contato fixo */
.contato-fixo { position: fixed; right: clamp(16px, 2.4vw, 30px); bottom: clamp(16px, 2.4vw, 30px); z-index: 60; display: grid; justify-items: end; gap: 12px; }
.contato-botao { position: relative; width: 60px; height: 60px; display: grid; place-items: center; border-radius: 50%; border: 0; cursor: pointer; color: #0a0a0a; background: var(--sage); box-shadow: 0 12px 40px rgb(0 0 0 / .5), 0 0 30px rgb(150 200 140 / .35); transition: scale .2s; }
.contato-botao:hover { scale: 1.06; }
.contato-fixo { transition: translate .45s cubic-bezier(.65, 0, .35, 1), opacity .3s; }
.contato-fixo[data-recolhido="true"] { translate: 0 140%; opacity: 0; pointer-events: none; }
.contato-botao svg { width: 24px; height: 24px; position: relative; z-index: 1; }
.contato-pulso { position: absolute; inset: 0; border-radius: 50%; border: 2px solid var(--sage); animation: contato-pulso 2.4s ease-out infinite; }
.contato-botao[aria-expanded="true"] .contato-pulso { display: none; }
@keyframes contato-pulso { 0% { opacity: .8; scale: 1; } 100% { opacity: 0; scale: 1.7; } }
.contato-painel { width: min(300px, calc(100vw - 32px)); padding: 18px; border-radius: 22px; transform-origin: bottom right; display: grid; gap: 8px;
  background: rgb(14 14 14 / .9); border: 1px solid var(--vidro-borda); backdrop-filter: blur(22px); -webkit-backdrop-filter: blur(22px); box-shadow: 0 30px 80px rgb(0 0 0 / .6); }
.contato-topo { margin-bottom: 6px; }
.contato-topo strong { display: block; font-size: 1.15rem; font-weight: 600; letter-spacing: -.02em; }
.contato-topo strong span { font-family: "Instrument Serif", Georgia, serif; font-style: italic; font-weight: 400; color: var(--sage); }
.contato-topo p { margin: 6px 0 0; font-size: .76rem; line-height: 1.5; color: var(--muted); }
.contato-item { display: flex; align-items: center; gap: 10px; min-height: 46px; padding: 0 14px; border-radius: 14px; font-size: .82rem; color: var(--ink); background: rgb(255 255 255 / .04); border: 1px solid var(--vidro-borda); transition: background .2s; }
.contato-item:hover { background: rgb(255 255 255 / .09); }
.contato-item svg { width: 16px; height: 16px; color: var(--sage); }
.contato-item-principal { color: #0a0a0a; background: var(--sage); border-color: transparent; font-weight: 600; }
.contato-item-principal svg { color: #0a0a0a; }
.contato-item-principal:hover { background: #cde3be; }

/* Sobre mim com foto e formação */
.daytake-sobre-foto img { width: 100%; height: 100%; object-fit: cover; object-position: center 20%; }
.daytake-sobre-texto > p + p { margin-top: 12px; }
.daytake-sobre-formacao { list-style: none; margin: 22px 0 0; padding: 0; display: grid; gap: 8px; }
.daytake-sobre-formacao li { display: grid; grid-template-columns: 7.5ch 1fr; gap: 12px; font-size: .78rem; line-height: 1.45; color: var(--muted); }
.daytake-sobre-formacao b { font-family: "Instrument Serif", Georgia, serif; font-style: italic; font-weight: 400; font-size: 1rem; color: var(--sage); }
.daytake-sobre-formacao strong { color: var(--ink); font-weight: 500; }

@media (prefers-reduced-motion: reduce) {
  .contato-pulso { animation: none; display: none; }
  .brf-agulha { transition: none; }
}

@media (max-width: 759px) {
  .cap-reel, .cap-processo { grid-template-columns: 1fr; row-gap: 24px; }
  .cap-reel-texto { text-align: center; display: grid; justify-items: center; }
  .cap-reel-texto .daytake-primary { margin-top: 18px; }
  .cap-reel { --alt: clamp(300px, calc(100svh - 470px), 520px); }
  .cap-reel-mesa { width: 100%; }
  .cap-comparador { aspect-ratio: 4 / 5; width: 100%; max-height: calc(100svh - 300px); }
  .cap-cabeca p, .cap-reel-texto p, .cap-processo-lado > p { font-size: .84rem; }
  .cap-fio { max-width: none; }
  .cap-passo { padding: 12px 14px; gap: 10px; }
  .cap-passo-icone { display: none; }
  .cap-passo-n { font-size: 1.25rem; }
  .cap-pacotes-grade { grid-template-columns: 1fr; gap: 22px; }
  .cap-pacote > p { min-height: 0; }
  .brf-clipe { font-size: .54rem; }
  .brf-tc { display: none; }
  .brf-linha { grid-template-columns: 1fr; }
  .brf-duplo { grid-template-columns: 1fr; }
  .brf-envio > * { flex: 1 1 100%; }
  .contato-botao { width: 54px; height: 54px; }
}

/* Telas baixas (celular deitado, janelas curtas): o monitor ocupa quase toda a altura e a linha do tempo sai. */
@media (max-height: 600px) {
  .cap-reel { --alt: max(calc(100svh - 150px), 260px); }
  .reel-linha { display: none; }
}

/* Computador: o monitor ocupa a área ao lado do texto. O vídeo vertical fica no centro, com o
   próprio vídeo desfocado ao fundo, e a linha do tempo se estende por toda a largura. */
.reel-ambiente { display: none; }
@media (min-width: 1000px) and (min-height: 601px) {
  .cap-reel { --alt: clamp(380px, calc(100svh - 250px), 760px); grid-template-columns: minmax(300px, .78fr) minmax(0, 1.5fr); column-gap: clamp(28px, 4vw, 64px); }
  .cap-reel-mesa { width: 100%; }
  .reel-monitor { width: 100%; aspect-ratio: auto; }
  .reel-ambiente { display: block; position: absolute; inset: -12%; width: 124%; height: 124%; background-size: cover; background-position: center; filter: blur(34px) brightness(.5) saturate(1.25); }
  .reel-video { left: 50%; width: auto; aspect-ratio: 9 / 16; translate: -50% 0; box-shadow: 0 0 60px rgb(0 0 0 / .55); }
  .reel-rotulo { top: 18px; left: 20px; right: auto; font-size: .68rem; }
  .reel-palavras { left: 5%; right: auto; bottom: 8%; font-size: clamp(2.4rem, calc(var(--alt) * .1), 4.6rem); }
}
`;
