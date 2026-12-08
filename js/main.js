/* ==========================================================================
   Giovanna Hadama — comportamento do site
   Seções: abertura com cartões (BullsEye), faixa de plataformas, vitrine com
   celular (Web Stories), celular tocando os vídeos como stories, vídeos 16:9,
   mural de fotos pendurado ("Trusted by leaders"), contato e player.
   ========================================================================== */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { PROFILE, VIDEOS, CATEGORIAS_VIDEO, FOTOS } from "./data.js";

gsap.registerPlugin(ScrollTrigger);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const movimentoReduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
const celular = () => innerWidth <= 600;

/* ---------- Endereços de capas, vídeos e fotos ---------- */
const capa = (v) => (window.CAPAS && window.CAPAS[v.id]) || (v.capa != null ? `assets/capas/${v.id}.jpg` : `assets/thumbs/${v.id}.jpg`);
const imagem = (nome) => (window.CAPAS && window.CAPAS[nome]) || `assets/capas/${nome}.jpg`;
const urlVideo = (id) => `${window.VIDEO_BASE || ""}assets/videos/${id}.mp4`;
const urlEmbed = (id) => `https://www.instagram.com/reel/${id}/embed/`;
const urlFoto = (arq) => (window.FOTOS_EMB && window.FOTOS_EMB[arq]) || `assets/fotos/${arq}`;
const doisDig = (n) => String(Math.floor(n)).padStart(2, "0");
const tc = (s = 0) => `${doisDig((s / 60) % 60)}:${doisDig(s % 60)}:${doisDig((s % 1) * 30)}`;
const porId = (id) => VIDEOS.find((v) => v.id === id);
const verticais = VIDEOS.filter((v) => v.format !== "h");
const horizontais = VIDEOS.filter((v) => v.format === "h");
const categorias = (v) => (v.cats || []).map((c) => CATEGORIAS_VIDEO[c]).filter(Boolean).join(" · ");
const linkWa = (texto) => `https://wa.me/${PROFILE.whatsapp}?text=${encodeURIComponent(texto)}`;

/* ---------- Links de contato ---------- */
function preencherLinks() {
  const msg = "Olá, Giovanna! Vi seu portfólio e quero conversar sobre a edição de um vídeo.";
  $$("[data-link-wa]").forEach((a) => { a.href = linkWa(msg); a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-link-email]").forEach((a) => { a.href = `mailto:${PROFILE.email}`; });
  $$("[data-link-behance]").forEach((a) => { a.href = PROFILE.behance; a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-link-insta]").forEach((a) => { if (PROFILE.instagram) { a.href = PROFILE.instagram; a.target = "_blank"; } else a.remove(); });
  $$("[data-wa-texto]").forEach((a) => { a.textContent = PROFILE.whatsappLabel; });
  $$("[data-email]").forEach((a) => { a.textContent = PROFILE.email; });
  $$("[data-ano]").forEach((s) => { s.textContent = new Date().getFullYear(); });
}

/* ==========================================================================
   Abertura: duas colunas de cartões que sobem e descem sem parar
   ========================================================================== */
function cartaoVideoFeed(inicio, tag) {
  return `<div class="cartao cartao--video" style="aspect-ratio:9/14" data-ir="#formatos">
      <video src="${urlVideo("feed")}" data-inicio="${inicio}" muted loop playsinline autoplay preload="auto" poster="${imagem("feed")}"></video>
      <span class="cartao__tag">${tag}</span></div>`;
}
function cartaoCapa(id, tag) {
  const v = porId(id);
  return `<div class="cartao cartao--video" style="aspect-ratio:9/14" data-abrir="${id}">
      <img src="${capa(v)}" alt="${v.title}" /><span class="cartao__tag">${tag}</span></div>`;
}
function bloco(cor, pequeno, grande, texto, extra = "") {
  return `<div class="cartao cartao--bloco cartao--${cor}" style="height:150px"><small>${pequeno}</small><b ${extra}>${grande}</b><span>${texto}</span></div>`;
}
function montarBento() {
  const el = $("[data-bento]");
  if (!el) return;
  const produto = porId("DfmolmUibDf");
  const colA = [
    cartaoVideoFeed(0, "Reels · 9:16"),
    bloco("branco", "Timecode", "00:00:00", "ritmo pensado quadro a quadro", "data-tc"),
    cartaoCapa("DgYRITThexK", "Série · 1/7"),
    bloco("cinza", "Legendas", "Aa", "dinâmicas, no tempo da fala"),
  ].join("");
  const colB = [
    bloco("cinza", "Gancho", "3s", "o começo que segura a atenção"),
    cartaoCapa("Dd_U_hbBj9R", "Corte de podcast"),
    `<div class="cartao cartao--produto"><img src="${capa(produto)}" alt="" /><b>${produto.title}</b><span>Reels de produto</span>
       <button type="button" data-abrir="${produto.id}">Assistir</button></div>`,
    cartaoVideoFeed(6, "Cortes no beat"),
    bloco("branco", "Formatos", "4", "9:16 · 4:5 · 1:1 · 16:9"),
  ].join("");
  // Conteúdo duplicado para o laço parecer infinito
  el.innerHTML = `<div class="bento__col bento__col--a">${colA}${colA}</div><div class="bento__col bento__col--b">${colB}${colB}</div>`;

  $$("video[data-inicio]", el).forEach((v) => {
    v.muted = true;
    const comecar = () => { v.currentTime = +v.dataset.inicio % (v.duration || 1); v.play().catch(() => {}); };
    if (v.readyState >= 1) comecar(); else v.addEventListener("loadedmetadata", comecar, { once: true });
  });
  el.addEventListener("click", (e) => {
    const abrir = e.target.closest("[data-abrir]");
    if (abrir) return abrirPlayer(porId(abrir.dataset.abrir));
    const ir = e.target.closest("[data-ir]");
    if (ir) rolarPara(ir.dataset.ir);
  });

  // Timecode correndo
  const tcs = $$("[data-tc]", el);
  tcs.forEach((b) => { b.style.fontSize = "clamp(24px, 2.2vw, 32px)"; });
  const t0 = performance.now();
  gsap.ticker.add(() => { const s = (performance.now() - t0) / 1000; tcs.forEach((b) => { b.textContent = tc(s); }); });

  if (!movimentoReduzido) {
    gsap.fromTo(".bento__col--a", { yPercent: 0 }, { yPercent: -50, duration: 46, ease: "none", repeat: -1 });
    gsap.fromTo(".bento__col--b", { yPercent: -50 }, { yPercent: 0, duration: 52, ease: "none", repeat: -1 });
  }
}

/* ---------- Faixa branca com as plataformas ---------- */
function montarFaixa() {
  const el = $("[data-faixa]");
  if (!el) return;
  const nomes = [["Instagram Reels", "f1"], ["TikTok", "f2"], ["YouTube Shorts", "f3"], ["Stories", "f4"], ["Podcasts", "f5"], ["Institucional", "f2"], ["Séries", "f1"], ["Eventos", "f4"]];
  const um = nomes.map(([n, c]) => `<span class="${c}">${n}</span>`).join("");
  el.innerHTML = um + um;
  if (!movimentoReduzido) gsap.to(el, { xPercent: -50, duration: 30, ease: "none", repeat: -1 });
}

/* ==========================================================================
   Vitrine clara: celular com o app e stories que se abrem dos lados
   ========================================================================== */
function montarVitrine() {
  const palco = $("[data-vitrine]");
  if (!palco) return;
  const [largo] = horizontais;
  const destaque = verticais.slice(0, 2);
  const lados = verticais.slice(2, 8);
  palco.innerHTML = `
    ${lados.map((v, i) => `<button class="historia" type="button" data-abrir="${v.id}" data-i="${i}">
        <img src="${capa(v)}" alt="" loading="lazy" /><span>${v.title}</span></button>`).join("")}
    <div class="celular"><div class="celular__tela"><div class="app">
      <div class="app__status"><span>9:41</span><span>●●● ▮</span></div>
      <div class="app__barra"><span>hadgrafia</span><span>⌕</span></div>
      <div class="app__tit"><span>Reels</span><span>›</span></div>
      <div class="app__grade">
        <button class="app__card app__card--largo" type="button" data-abrir="${largo.id}"><img src="${capa(largo)}" alt="" /><span>${largo.title}<small>16:9</small></span></button>
        ${destaque.map((v) => `<button class="app__card" type="button" data-abrir="${v.id}"><img src="${capa(v)}" alt="" /><span>${v.title}<small>${categorias(v).split(" · ")[0]}</small></span></button>`).join("")}
      </div>
      <div class="app__nav"><span>Início</span><span>Reels</span><span>Séries</span><span>Contato</span></div>
      <div class="app__home"><i></i></div>
    </div></div></div>`;

  palco.addEventListener("click", (e) => {
    const b = e.target.closest("[data-abrir]");
    if (b) abrirPlayer(porId(b.dataset.abrir));
  });

  const tel = $(".celular", palco);
  const cartoes = $$(".historia", palco);
  gsap.set([tel, ...cartoes], { xPercent: -50, yPercent: -50 });

  // Posição de cada cartão: do celular para fora, cada vez menores
  let posicoes = [];
  const calcular = () => {
    const w = tel.offsetWidth;
    const gap = celular() ? 12 : 22;
    const escalas = [0.62, 0.5, 0.4];
    posicoes = cartoes.map((c, i) => {
      const lado = i < 3 ? -1 : 1;
      const k = i % 3;
      let x = w / 2 + gap;
      for (let j = 0; j < k; j++) x += w * escalas[j] + gap;
      const cw = w * escalas[k];
      c.style.setProperty("--w", `${cw}px`);
      return lado * (x + cw / 2);
    });
  };
  calcular();
  addEventListener("resize", calcular);

  if (movimentoReduzido) { cartoes.forEach((c, i) => gsap.set(c, { x: posicoes[i] })); return; }
  gsap.fromTo(cartoes, { x: 0, scale: 0.7, opacity: 0 }, {
    x: (i) => posicoes[i], scale: 1, opacity: 1, ease: "power2.out", stagger: 0.04,
    scrollTrigger: { trigger: palco, start: "top 85%", end: "center 55%", scrub: 0.8, invalidateOnRefresh: true },
  });
  gsap.from(tel, { y: 80, scrollTrigger: { trigger: palco, start: "top bottom", end: "center center", scrub: 0.8 } });
}

/* ==========================================================================
   Celular escuro: os vídeos verticais tocando em sequência, como stories
   ========================================================================== */
const DURACAO_STORY = 12;
function montarStory() {
  const raiz = $("[data-story]");
  if (!raiz) return;
  const lista = verticais;
  const barras = $("[data-story-barras]", raiz);
  const midia = $("[data-story-midia]", raiz);
  const nome = $("[data-story-nome]", raiz);
  const titulo = $("[data-story-titulo]");
  const notas = $("[data-story-notas]");
  const som = $("[data-story-som]", raiz);
  barras.innerHTML = lista.map(() => "<i><b></b></i>").join("");
  const preenchimentos = $$("b", barras);

  let atual = -1, video = null, inicioFalha = 0, ativo = false, mudo = true;

  const ir = (i) => {
    atual = (i + lista.length) % lista.length;
    const v = lista[atual];
    preenchimentos.forEach((b, j) => { b.style.width = j < atual ? "100%" : "0%"; });
    nome.textContent = v.title;
    titulo.textContent = v.title;
    notas.textContent = v.notes;
    midia.innerHTML = `<img src="${capa(v)}" alt="" /><video src="${urlVideo(v.id)}" playsinline preload="auto"></video>`;
    video = $("video", midia);
    video.muted = mudo;
    inicioFalha = 0;
    video.addEventListener("error", () => { video?.remove(); video = null; inicioFalha = performance.now(); }, { once: true });
    if (ativo) video.play().catch(() => {});
    gsap.fromTo([titulo, notas], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05 });
  };

  gsap.ticker.add(() => {
    if (!ativo || atual < 0) return;
    let p;
    if (video) {
      const limite = Math.min(video.duration || DURACAO_STORY, DURACAO_STORY);
      p = video.ended ? 1 : video.currentTime / limite;
    } else {
      if (!inicioFalha) inicioFalha = performance.now();
      p = (performance.now() - inicioFalha) / 1000 / 6;
    }
    preenchimentos[atual].style.width = `${Math.min(p, 1) * 100}%`;
    if (p >= 1) ir(atual + 1);
  });

  $("[data-story-prox]", raiz).addEventListener("click", () => ir(atual + 1));
  $("[data-story-ant]", raiz).addEventListener("click", () => ir(atual - 1));
  som.addEventListener("click", () => {
    mudo = !mudo;
    if (video) video.muted = mudo;
    som.textContent = mudo ? "Som desligado" : "Som ligado";
  });
  som.textContent = "Som desligado";
  $("[data-story-abrir]", raiz).addEventListener("click", () => abrirPlayer(lista[atual]));

  ir(0);
  new IntersectionObserver(([e]) => {
    ativo = e.isIntersecting;
    if (!video) return;
    if (ativo) video.play().catch(() => {}); else video.pause();
  }, { threshold: 0.35 }).observe(raiz);
}

/* ---------- Vídeos horizontais ---------- */
function montarHorizontais() {
  const el = $("[data-horizontais]");
  if (!el) return;
  el.innerHTML = horizontais.map((v) => `<button class="horizontal" type="button" data-abrir="${v.id}">
      <figure><img src="${capa(v)}" alt="" loading="lazy" /></figure><b>${v.title}</b><span>${categorias(v)} · ${v.year}</span></button>`).join("");
  el.addEventListener("click", (e) => { const b = e.target.closest("[data-abrir]"); if (b) abrirPlayer(porId(b.dataset.abrir)); });
}

/* ==========================================================================
   Mural de fotos pendurado. Sem fotos ainda: molduras vazias.
   ========================================================================== */
const ICONE_FOTO = `<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.5"><rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/></svg>`;
function montarMural() {
  const el = $("[data-mural]");
  if (!el) return;
  const quantidades = celular() ? [3, 2, 1, 2, 3] : [3, 3, 2, 1, 1, 2, 3, 3];
  const topos = celular() ? [-30, 20, 60, 10, -20] : [-40, 30, -10, 70, 40, 0, 50, -30];
  let n = 0;
  el.innerHTML = quantidades.map((q, c) => {
    let cartoes = "";
    for (let i = 0; i < q; i++) {
      const f = FOTOS.length ? FOTOS[n++ % FOTOS.length] : null;
      cartoes += f
        ? `<a class="foto" href="${urlFoto(f.arquivo)}" target="_blank" rel="noopener" title="${f.titulo || ""}"><img src="${urlFoto(f.arquivo)}" alt="${f.titulo || ""}" loading="lazy" /></a>`
        : `<div class="foto foto--vazia" aria-hidden="true">${ICONE_FOTO}</div>`;
    }
    return `<div class="coluna" style="--topo:${topos[c]}px">${cartoes}</div>`;
  }).join("");

  if (movimentoReduzido) return;
  const colunas = $$(".coluna", el);
  gsap.from(colunas, {
    yPercent: -100, duration: 1.4, ease: "elastic.out(1, 0.6)", stagger: { each: 0.06, from: "center" },
    scrollTrigger: { trigger: el, start: "top 75%" },
  });
  // Balanço leve, como cartões pendurados por um fio
  colunas.forEach((c, i) => {
    gsap.to(c, { rotation: i % 2 ? 1.2 : -1.2, duration: 2.6 + (i % 3) * 0.5, ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.2 });
  });
}

/* ==========================================================================
   Player
   ========================================================================== */
let lenis = null;
function abrirPlayer(v) {
  if (!v) return;
  const p = $("[data-player]");
  const caixa = $(".player__video", p);
  const video = $("[data-player-video]", p);
  $("iframe", caixa)?.remove();
  video.hidden = false;
  p.classList.toggle("player--h", v.format === "h");
  p.classList.toggle("player--v", v.format !== "h");
  $("[data-player-titulo]", p).textContent = v.title;
  $("[data-player-meta]", p).textContent = [categorias(v), v.year, v.format === "h" ? "16:9" : "9:16"].filter(Boolean).join(" · ");
  $("[data-player-notas]", p).textContent = v.notes || "";
  const orc = $("[data-player-orcamento]", p);
  orc.href = linkWa(`Olá, Giovanna! Vi o vídeo “${v.title}” no seu portfólio e quero um vídeo assim.`);
  orc.target = "_blank"; orc.rel = "noopener";

  video.onerror = () => {
    // Sem o arquivo do vídeo: mostra o Reel incorporado do Instagram
    video.hidden = true;
    const f = document.createElement("iframe");
    f.src = urlEmbed(v.id);
    f.title = v.title;
    f.allow = "autoplay; encrypted-media";
    f.style.cssText = "border:0;background:#fff;width:min(400px,90vw);height:min(720px,calc(100svh - 40px))";
    caixa.appendChild(f);
  };
  video.src = urlVideo(v.id);
  video.poster = capa(v);
  p.hidden = false;
  document.body.classList.add("travado");
  lenis?.stop();
  $$("[data-story-midia] video").forEach((x) => x.pause());
  video.play().catch(() => {});
  gsap.fromTo($(".player__caixa", p), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "expo.out" });
  gsap.fromTo($(".player__fundo", p), { opacity: 0 }, { opacity: 1, duration: 0.4 });
  $(".player__fechar", p).focus({ preventScroll: true });
}
function fecharPlayer() {
  const p = $("[data-player]");
  if (p.hidden) return;
  const video = $("[data-player-video]", p);
  video.pause();
  video.onerror = null;
  video.removeAttribute("src");
  video.load();
  $("iframe", p)?.remove();
  p.hidden = true;
  document.body.classList.remove("travado");
  lenis?.start();
}

/* ---------- Rolagem ---------- */
function rolarPara(alvo) {
  const el = $(alvo);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -10, duration: 1.4 }); else el.scrollIntoView({ behavior: "smooth" });
}

/* ==========================================================================
   Entrada e animações de rolagem
   ========================================================================== */
function entrada() {
  const loader = $(".loader");
  const barra = $("[data-barra]");
  const tl = gsap.timeline();
  tl.to(barra, { scaleX: 1, duration: movimentoReduzido ? 0.1 : 1.1, ease: "power2.inOut" })
    .to(loader, { opacity: 0, duration: 0.5, onComplete: () => { loader.remove(); document.body.classList.remove("carregando"); ScrollTrigger.refresh(); } })
    .from(".heroi__titulo .linha > span", { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.1 }, "-=0.2")
    .to(".sublinhado path", { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" }, "-=0.5")
    .from([".nota", ".heroi__sub", ".heroi__botoes", ".heroi .numeros"], { y: 20, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.08 }, "-=1")
    .from(".bento", { opacity: 0, y: 40, duration: 1, ease: "expo.out" }, "<")
    .from(".nav", { y: -20, opacity: 0, duration: 0.6 }, "<");
}

function revelar() {
  if (movimentoReduzido) return;
  const itens = [".vitrine__icone", ".vitrine__titulo", ".tela__lado", ".horizontais__cab", ".horizontal", ".fotos__txt > *", ".contato__titulo", ".contato .heroi__botoes", ".numeros--contato > div"];
  itens.forEach((s) => gsap.set(s, { y: 30, opacity: 0 }));
  ScrollTrigger.batch(itens.join(","), {
    start: "top 88%", once: true,
    onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.07 }),
  });
}

function iniciar() {
  preencherLinks();
  montarBento();
  montarFaixa();
  montarVitrine();
  montarStory();
  montarHorizontais();
  montarMural();

  if (!movimentoReduzido) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const nav = $(".nav");
  const aoRolar = () => nav.classList.toggle("rolou", scrollY > 30);
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const alvo = a.getAttribute("href");
    if (alvo.length > 1 && $(alvo)) { e.preventDefault(); rolarPara(alvo); }
  }));
  $$("[data-fechar-player]").forEach((b) => b.addEventListener("click", fecharPlayer));
  addEventListener("keydown", (e) => { if (e.key === "Escape") fecharPlayer(); });

  revelar();
  entrada();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
