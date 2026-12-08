// Site da Hadgrafia: abas com cortina, herói com vidro 3D, leque 3D de vídeos verticais,
// visor de horizontais, player próprio, fotografia (mosaico, galeria, antes/depois, foto ampliada),
// gaveta de orçamento, cursor com rótulos e rolagem suave.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import Lenis from "lenis";
import { PROFILE, VIDEOS, ROLE_LABELS, SERVICES, CATEGORIAS_VIDEO, FOTOS, CATEGORIAS_FOTO, ANTES_DEPOIS } from "./data.js";
import { iniciarGL } from "./gl.js";

gsap.registerPlugin(ScrollTrigger, Flip);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const ehCelular = () => innerWidth <= 760;
const temMouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
const doisDig = (n) => String(Math.floor(n)).padStart(2, "0");
const tc = (s = 0) => `${doisDig(s / 3600)}:${doisDig((s / 60) % 60)}:${doisDig(s % 60)}:${doisDig((s % 1) * 30)}`;
const ESC = "expo.out", TELA = "power4.inOut";

// Capas: embutidas (arquivo único), quadro escolhido do vídeo (assets/capas) ou capa do Instagram (assets/thumbs)
const capa = (v) => (window.CAPAS && window.CAPAS[v.id]) || (v.capa != null ? `assets/capas/${v.id}.jpg` : `assets/thumbs/${v.id}.jpg`);
const imagem = (nome) => (window.CAPAS && window.CAPAS[nome]) || `assets/capas/${nome}.jpg`;
const urlVideo = (id) => `${window.VIDEO_BASE || ""}assets/videos/${id}.mp4`;
const urlEmbed = (id) => `https://www.instagram.com/reel/${id}/embed/`;
const urlFoto = (arq) => (window.FOTOS_EMB && window.FOTOS_EMB[arq]) || `assets/fotos/${arq}`;
const verticais = VIDEOS.filter((v) => v.format !== "h");
const horizontais = VIDEOS.filter((v) => v.format === "h");
const rotuloCat = (v) => CATEGORIAS_VIDEO[(v.cats || [])[0]] || "Edição";
const formatoTxt = (v) => (v.format === "h" ? "Horizontal 16:9" : "Vertical 9:16");
const celularHTML = (tela, extra = "") => `<div class="celular ${extra}"><div class="celular__tela">
  <div class="celular__status"><span>9:41</span><i class="celular__ilha"></i><span class="celular__icones"><b></b><b></b><b></b></span></div>
  <div class="celular__midia">${tela}</div><div class="celular__home"><i></i></div></div></div>`;

/* ======================================================================
   1. Conteúdo
   ====================================================================== */
const VISUAIS = {
  edicao: () => `<div class="mg mg-edicao">
      <div class="mg-edicao__previa"><video data-video-feed muted loop playsinline autoplay preload="none"></video></div>
      <div class="mg-edicao__lt">
        <div class="mg-tc"><span data-timecode>00:00:00:00</span><small>Linha do tempo</small></div>
        <div class="trilha"><b>V2</b><i style="left:36%;width:14%"></i><i style="left:68%;width:11%"></i></div>
        <div class="trilha"><b>V1</b><i style="left:30px;width:20%"></i><i style="left:calc(30px + 22%);width:26%"></i><i style="left:calc(30px + 50%);width:18%"></i><i style="left:calc(30px + 70%);width:22%"></i></div>
        <div class="trilha trilha--audio"><b>A1</b><i style="left:30px;right:6px"></i></div>
        <span class="agulha"></span>
      </div></div>`,
  color: () => `<div class="mg mg-cor">
      <img class="mg-cor__antes" src="${imagem("cor")}" alt="" /><img class="mg-cor__depois" src="${imagem("cor")}" alt="" />
      <span class="mg-cor__linha"></span><span class="mg-rot" style="left:12px">Antes</span><span class="mg-rot" style="right:12px">Depois</span></div>`,
  foto: () => `<div class="mg mg-foto" data-ir="fotografia" data-cursor="Abrir" role="link" tabindex="0" aria-label="Abrir fotografia">
      <img src="${imagem("foto")}" alt="" />
      <div class="mg-foto__visor"><i></i><i></i><i></i><i></i><span class="mg-foto__foco"></span>
        <div class="mg-foto__dados"><span>ISO 400</span><span>f/1.8</span><span>1/125</span><span>RAW</span></div></div>
      <span class="mg-foto__flash"></span></div>`,
};

const pecaHTML = (v) => `<article class="peca peca--${v.format === "h" ? "h" : "v"}" data-video-id="${v.id}" data-cursor="Play" tabindex="0" role="button" aria-label="Assistir: ${v.title}">
  <img src="${capa(v)}" alt="" loading="lazy" draggable="false" /><span class="peca__tag pilula">${rotuloCat(v)}</span>
  <div class="peca__rodape"><b>${v.title}</b><span class="peca__tc mono">00:00:00:00</span></div></article>`;

function preencher() {
  $$("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));
  $("[data-bio]").innerHTML = PROFILE.bio.map((p) => `<p>${p}</p>`).join("");
  $("[data-ferramentas]").innerHTML = PROFILE.tools.map((t) => `<li>${t}</li>`).join("");
  $$("[data-email]").forEach((el) => (el.textContent = PROFILE.email));
  $$("[data-link-email]").forEach((el) => (el.href = `mailto:${PROFILE.email}`));
  $$("[data-wa-texto]").forEach((el) => (el.textContent = PROFILE.whatsappLabel || ""));
  const msg = encodeURIComponent("Oi, Giovanna! Vi seu portfólio e quero conversar sobre um projeto.");
  $$("[data-link-wa]").forEach((el) => (el.href = `https://wa.me/${PROFILE.whatsapp}?text=${msg}`));
  $$("[data-link-insta]").forEach((el) => (PROFILE.instagram ? (el.href = PROFILE.instagram) : el.remove()));
  $$("[data-link-behance]").forEach((el) => (PROFILE.behance ? (el.href = PROFILE.behance) : el.remove()));

  // Bento de projetos selecionados (proporções exatas de cada vídeo)
  const [v1, v2, v3, v4] = verticais, [h1, h2] = horizontais;
  $("[data-bento]").innerHTML = `
    <div class="bento__linha">${pecaHTML(v1)}<div class="bento__pilha">${pecaHTML(h1)}
      <div class="ficha-card spot"><span class="rotulo mono">/FORMATOS</span><b>Vertical para o feed, horizontal para séries, eventos e música.</b></div></div>${pecaHTML(v2)}</div>
    <div class="bento__linha bento__linha--inv">${pecaHTML(v3)}${pecaHTML(v4)}<div class="bento__pilha">${pecaHTML(h2)}
      <div class="ficha-card spot"><span class="rotulo mono">/PRÓXIMO PROJETO</span><b>O seu vídeo pode ser o próximo.</b>
        <div><button class="btn btn--branco btn--peq" data-orcamento>Iniciar projeto →</button></div></div></div></div>`;

  // Vitrine clara: celular no meio, stories dos lados
  const lados = [verticais[4], verticais[5], verticais[6], verticais[7], verticais[8], verticais[9]].filter(Boolean);
  $("[data-vitrine]").innerHTML = lados.map((v, i) => `<div class="historia" data-lado="${i < 3 ? i - 3 : i - 2}"><img src="${capa(v)}" alt="" loading="lazy" /><span>${v.title}</span></div>`).join("")
    + celularHTML(`<video data-video-feed muted loop playsinline autoplay preload="none"></video>`);

  // Serviços
  $("[data-servicos]").innerHTML = SERVICES.map((s, i) => `
    <article class="servico spot">${(VISUAIS[s.visual] || (() => ""))()}
      <div class="servico__txt"><span class="servico__num mono"><span>${doisDig(i + 1)}</span>${i === 0 ? '<span class="pilula">Foco principal</span>' : ""}</span>
        <h3>${s.title}</h3><p>${s.text}</p></div></article>`).join("");

  // Arquivo: três fileiras de quadros
  const capas = VIDEOS.map(capa);
  $("[data-arquivo]").innerHTML = [0, 1, 2].map((f) => {
    const lista = capas.slice(f * 4).concat(capas.slice(0, f * 4));
    const imgs = lista.map((c) => `<img src="${c}" alt="" loading="lazy" draggable="false" />`).join("");
    return `<div class="fileira" data-dir="${f % 2 ? -1 : 1}">${imgs}${imgs}</div>`;
  }).join("");

  // Vídeo curto com trechos dos Reels (prévia do herói, vitrine, feed e serviço de edição)
  $$("[data-video-feed]").forEach((v) => { v.poster = imagem("feed"); v.muted = true; });
  const show = $("[data-showreel]");
  show.poster = imagem("abertura");
  show.muted = true;
}

// Carrega vídeos decorativos só quando aparecem
function carregarQuandoVisivel(raiz) {
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) {
      if (!v.src) v.src = urlVideo(v.dataset.videoFeed !== undefined ? "feed" : "abertura");
      v.play?.().catch(() => {});
    } else if (v.src) v.pause();
  }), { rootMargin: "200px" });
  $$("[data-video-feed], [data-showreel]", raiz).forEach((v) => io.observe(v));
}

/* ======================================================================
   2. Rolagem, cursor, botões magnéticos e spotlight
   ====================================================================== */
let lenis = null;
function iniciarRolagem() {
  const topo = $(".topo");
  const marcar = () => topo.classList.toggle("rolou", scrollY > 30);
  addEventListener("scroll", marcar, { passive: true });
  marcar();
  if (!reduzir) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
}
const rolarPara = (alvo, duracao = 1.4) => {
  const el = typeof alvo === "string" ? $(alvo) : null;
  if (lenis) return lenis.scrollTo(el || alvo, { duration: duracao, offset: el ? -80 : 0 });
  if (el) el.scrollIntoView({ behavior: "smooth" }); else scrollTo({ top: alvo, behavior: "smooth" });
};
const travar = (sim) => { document.body.classList.toggle("travado", sim); sim ? lenis?.stop() : lenis?.start(); };

function iniciarCursor() {
  if (!temMouse) return;
  const cursor = $(".cursor"), txt = $(".cursor__txt");
  const xPara = gsap.quickTo(cursor, "x", { duration: 0.4, ease: "power3" });
  const yPara = gsap.quickTo(cursor, "y", { duration: 0.4, ease: "power3" });
  addEventListener("pointermove", (e) => { xPara(e.clientX); yPara(e.clientY); gsap.to(cursor, { opacity: 1, duration: 0.3, overwrite: "auto" }); }, { passive: true });
  document.addEventListener("pointerover", (e) => {
    const rot = e.target.closest("[data-cursor]");
    const link = e.target.closest("a, button, label, input, .quadro, .foto, .mc figure");
    const usarRotulo = rot && (!link || rot.contains(link) === false || link === rot);
    cursor.classList.toggle("com-texto", !!usarRotulo);
    cursor.classList.toggle("sobre-link", !usarRotulo && !!link);
    txt.textContent = usarRotulo ? rot.dataset.cursor : "";
  });
  document.addEventListener("pointerleave", () => gsap.to(cursor, { opacity: 0, duration: 0.2 }));
}

function iniciarMagneticos(raiz = document) {
  if (!temMouse) return;
  $$(".magnetico", raiz).forEach((el) => {
    if (el.dataset.mag) return;
    el.dataset.mag = 1;
    const x = gsap.quickTo(el, "x", { duration: 0.6, ease: ESC }), y = gsap.quickTo(el, "y", { duration: 0.6, ease: ESC });
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.3); y((e.clientY - r.top - r.height / 2) * 0.35); });
    el.addEventListener("pointerleave", () => { x(0); y(0); });
  });
}

function iniciarSpotlight(raiz = document) {
  if (!temMouse) return;
  $$(".spot", raiz).forEach((el) => {
    if (el.dataset.spot) return;
    el.dataset.spot = 1;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
      el.style.setProperty("--spot", 1);
    });
    el.addEventListener("pointerleave", () => el.style.setProperty("--spot", 0));
  });
}

/* ======================================================================
   3. Títulos com máscara (entram palavra por palavra)
   ====================================================================== */
function separarPalavras(el) {
  if (el.dataset.separado) return $$(".palavra", el);
  el.dataset.separado = 1;
  [...el.childNodes].forEach((no) => {
    if (no.nodeType === 3) {
      const pai = no.parentNode;
      no.textContent.split(/(\s+)/).forEach((p) => {
        if (!p) return;
        if (/^\s+$/.test(p)) return pai.insertBefore(document.createTextNode(" "), no);
        const m = document.createElement("span"); m.className = "mascara";
        const s = document.createElement("span"); s.className = "palavra"; s.textContent = p;
        m.append(s); pai.insertBefore(m, no);
      });
      no.remove();
    } else if (no.nodeType === 1 && !no.classList.contains("seta-titulo")) {
      no.dataset.separado = 1;
      separarPalavras(no);
    }
  });
  return $$(".palavra", el);
}

function revelarTitulos(raiz) {
  $$(".titulo, .rodape__grande h2", raiz).forEach((el) => {
    const pal = separarPalavras(el);
    gsap.from(pal, { yPercent: 115, duration: 1.1, stagger: 0.05, ease: ESC, scrollTrigger: { trigger: el, start: "top 90%" } });
  });
  $$(".rotulo, .cab-aba__txt, .cab-duplo__txt, .filtros, .cab-aba__barra", raiz).forEach((el) => {
    if (el.closest(".heroi, .gaveta, .player")) return;
    gsap.from(el, { y: 16, opacity: 0, duration: 0.9, ease: ESC, scrollTrigger: { trigger: el, start: "top 92%" } });
  });
}

/* ======================================================================
   4. Abas (vistas) com cortina
   ====================================================================== */
const VISTAS = ["inicio", "edicao", "fotografia", "sobre"];
const ROTULOS = { inicio: "/INÍCIO", edicao: "/EDIÇÃO DE VÍDEO", fotografia: "/FOTOGRAFIA", sobre: "/SOBRE" };
const prontas = new Set();
let vistaAtual = null, gl = null, trocando = false;
const INIT = { inicio: iniciarInicio, edicao: iniciarEdicao, fotografia: iniciarFotografia, sobre: iniciarSobre };

function moverIndicador(instantaneo = false) {
  const menu = $(".menu"), ativo = $(`.menu a[data-ir="${vistaAtual}"]`);
  $$(".menu a").forEach((a) => a.classList.toggle("ativo", a === ativo));
  if (!ativo) return;
  gsap.to(".menu__indicador", { x: ativo.offsetLeft, width: ativo.offsetWidth, duration: instantaneo ? 0 : 0.7, ease: ESC });
}

function mostrarVista(nome) {
  VISTAS.forEach((v) => ($(`[data-vista="${v}"]`).hidden = v !== nome));
  vistaAtual = nome;
  history.replaceState(null, "", `#${nome}`);
  lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0);
  // Gatilhos de rolagem das abas escondidas ficam desligados
  ScrollTrigger.getAll().forEach((t) => {
    const vista = t.trigger?.closest?.("[data-vista]");
    if (!vista) return;
    vista.dataset.vista === nome ? t.enable(false) : t.disable(false);
  });
  $$("[data-vista] video").forEach((v) => { if (!v.closest(`[data-vista="${nome}"]`)) v.pause(); });
  if (!prontas.has(nome)) { prontas.add(nome); INIT[nome](); }
  else $$(`[data-vista="${nome}"] video[autoplay]`).forEach((v) => v.src && v.play?.().catch(() => {}));
  gl?.pausar(nome !== "inicio");
  if (nome === "edicao") leque.retomar?.();
  moverIndicador();
  caber();
  ScrollTrigger.refresh();
}

function irVista(nome, instantaneo = false) {
  if (!VISTAS.includes(nome)) nome = "inicio";
  if (nome === vistaAtual) return rolarPara(0);
  if (trocando) return;
  if (instantaneo || reduzir) return mostrarVista(nome);
  trocando = true;
  $("[data-cortina-txt]").textContent = ROTULOS[nome];
  gsap.timeline({ onComplete: () => (trocando = false) })
    .set(".cortina", { transformOrigin: "50% 100%" })
    .to(".cortina", { scaleY: 1, duration: 0.55, ease: TELA })
    .to(".cortina span", { opacity: 1, duration: 0.2 }, "-=.15")
    .add(() => mostrarVista(nome))
    .set(".cortina", { transformOrigin: "50% 0%" })
    .to(".cortina span", { opacity: 0, duration: 0.15 }, "+=.05")
    .to(".cortina", { scaleY: 0, duration: 0.55, ease: TELA })
    .from(`[data-vista="${nome}"] .cab-aba > *, [data-vista="${nome}"] .heroi__conteudo`, { y: 40, opacity: 0, duration: 0.9, stagger: 0.06, ease: ESC }, "-=.3");
}

function iniciarNavegacao() {
  document.addEventListener("click", (e) => {
    const ir = e.target.closest("[data-ir]");
    if (ir) { e.preventDefault(); return irVista(ir.dataset.ir); }
    const rol = e.target.closest("[data-rolar]");
    if (rol) { e.preventDefault(); return rolarPara(rol.dataset.rolar); }
    const orc = e.target.closest("[data-orcamento]");
    if (orc) { e.preventDefault(); return gaveta.abrir(); }
    const peca = e.target.closest("[data-video-id]");
    if (peca && !peca.closest("[data-arrastou]")) return player.abrir(VIDEOS.find((v) => v.id === peca.dataset.videoId));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches?.("[data-video-id], [role=link]")) e.target.click();
  });
  addEventListener("hashchange", () => { const h = location.hash.slice(1); if (VISTAS.includes(h) && h !== vistaAtual) irVista(h); });
}

// Relógio (horário de Brasília)
function iniciarRelogio() {
  const hora = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" });
  const data = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const atualizar = () => {
    const agora = new Date();
    $$("[data-relogio]").forEach((el) => (el.textContent = `${hora.format(agora)} BRT`));
    $$("[data-relogio-data]").forEach((el) => (el.textContent = data.format(agora).replace(",", " ·")));
  };
  atualizar();
  setInterval(atualizar, 1000);
}

// Prévia ao passar o mouse, com timecode correndo
function iniciarPrevias(raiz) {
  $$(".peca", raiz).forEach((p) => {
    if (p.dataset.previa) return;
    p.dataset.previa = 1;
    if (!temMouse) return;
    const tcEl = $(".peca__tc", p);
    let video = null, tick = null;
    p.addEventListener("pointerenter", () => {
      if (!video) {
        video = document.createElement("video");
        Object.assign(video, { muted: true, loop: true, playsInline: true, preload: "auto", src: urlVideo(p.dataset.videoId) });
        video.setAttribute("playsinline", "");
        p.insertBefore(video, $(".peca__tag", p));
      }
      video.play?.().then(() => p.classList.add("tocando")).catch(() => {});
      tick = () => (tcEl.textContent = tc(video.currentTime));
      gsap.ticker.add(tick);
    });
    p.addEventListener("pointerleave", () => { video?.pause(); p.classList.remove("tocando"); if (tick) gsap.ticker.remove(tick); });
  });
}

/* ======================================================================
   5. Início
   ====================================================================== */
function iniciarInicio() {
  const raiz = $('[data-vista="inicio"]');
  carregarQuandoVisivel(raiz);
  iniciarPrevias(raiz);
  revelarTitulos(raiz);

  // Vidro 3D sobre o showreel
  if (!reduzir) {
    gl = iniciarGL($("[data-gl]"), $("[data-showreel]"));
    if (gl) {
      document.documentElement.classList.add("gl-ativo");
      gsap.to(gl.uFundo.uBrilho, { value: 0.62, duration: 2.2, delay: 0.4, ease: "power2.out" });
      ScrollTrigger.create({ trigger: ".heroi", start: "top top", end: "bottom top", onUpdate: (s) => gl.rolagem(s.progress) });
    }
  }
  gsap.to(".heroi__conteudo", { yPercent: -18, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".heroi", start: "top top", end: "bottom top", scrub: true } });

  // Timecode do cartão de prévia
  const prev = $(".cartao-previa video"), tcPrev = $("[data-tc-previa]");
  gsap.ticker.add(() => { if (prev && !prev.paused) tcPrev.textContent = tc(prev.currentTime); });

  // Bento entra em cascata
  gsap.from(".bento .peca, .bento .ficha-card", { y: 60, opacity: 0, duration: 1.1, stagger: 0.07, ease: ESC, scrollTrigger: { trigger: ".bento", start: "top 85%" } });

  // Vitrine: os stories se abrem dos lados do celular conforme a rolagem
  const cel = $(".vitrine .celular"), hist = $$(".historia");
  gsap.set(cel, { xPercent: -50, yPercent: -50 });
  gsap.set(hist, { xPercent: -50, yPercent: -50 });
  const abrir = (p) => {
    const w = hist[0].offsetWidth, celW = cel.offsetWidth;
    hist.forEach((h) => {
      const d = +h.dataset.lado, ad = Math.abs(d);
      const x = Math.sign(d) * (celW / 2 + w * 0.62 + (ad - 1) * w * (ehCelular() ? 0.55 : 1.12));
      gsap.set(h, { x: x * p, y: ((ad % 2 ? -1 : 1) * 26 + ad * 10) * p, rotationY: -Math.sign(d) * 14 * p, rotation: Math.sign(d) * ad * 1.5 * p, z: -ad * 40, opacity: 0.2 + 0.8 * p, zIndex: 10 - ad });
    });
  };
  abrir(0);
  ScrollTrigger.create({ trigger: ".vitrine", start: "top 75%", end: "center 55%", scrub: 0.8, onUpdate: (s) => abrir(gsap.parseEase("power2.out")(s.progress)), onRefresh: (s) => abrir(gsap.parseEase("power2.out")(s.progress)) });
  gsap.from(cel, { y: 120, rotation: -6, duration: 1.4, ease: ESC, scrollTrigger: { trigger: ".vitrine", start: "top 70%" } });

  // Feed: letreiro gigante corre atrás do celular e acelera com a rolagem
  $$("[data-letreiro]").forEach((linha) => {
    const dir = +linha.dataset.letreiro;
    const tw = gsap.fromTo(linha, { xPercent: dir > 0 ? 0 : -50 }, { xPercent: dir > 0 ? -50 : 0, duration: 30, ease: "none", repeat: -1 });
    ScrollTrigger.create({ trigger: ".feed", start: "top bottom", end: "bottom top",
      onUpdate: (st) => gsap.to(tw, { timeScale: 1 + Math.min(6, Math.abs(st.getVelocity()) / 300), duration: 0.2, overwrite: true, onComplete: () => gsap.to(tw, { timeScale: 1, duration: 1 }) }) });
  });
  gsap.fromTo(".celular--feed", { rotation: -8, y: 70 }, { rotation: 5, y: -50, ease: "none", scrollTrigger: { trigger: ".feed", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.from(".feed__lado", { opacity: 0, x: (i) => (i ? 40 : -40), duration: 1.1, ease: ESC, stagger: 0.1, scrollTrigger: { trigger: ".feed", start: "top 55%" } });

  // Serviços
  gsap.from(".servico", { y: 70, opacity: 0, stagger: 0.1, duration: 1.1, ease: ESC, scrollTrigger: { trigger: ".servicos__grade", start: "top 85%" } });
  const tcEl = $("[data-timecode]");
  if (tcEl) { const t0 = performance.now(); gsap.ticker.add(() => { const s = ((performance.now() - t0) / 1000) % 7; tcEl.textContent = tc(s); }); }

  // Arquivo: fileiras em direções alternadas; aceleram com a rolagem e pausam com o mouse
  const fileiras = $$(".fileira").map((f) => {
    const dir = +f.dataset.dir;
    return gsap.fromTo(f, { xPercent: dir > 0 ? 0 : -50 }, { xPercent: dir > 0 ? -50 : 0, duration: 60, ease: "none", repeat: -1 });
  });
  let pausado = false;
  const arq = $(".arquivo");
  arq.addEventListener("pointerenter", () => { pausado = true; fileiras.forEach((t) => gsap.to(t, { timeScale: 0, duration: 0.8, overwrite: true })); });
  arq.addEventListener("pointerleave", () => { pausado = false; fileiras.forEach((t) => gsap.to(t, { timeScale: 1, duration: 0.8, overwrite: true })); });
  ScrollTrigger.create({ trigger: arq, start: "top bottom", end: "bottom top", onUpdate: (st) => {
    if (pausado) return;
    const v = Math.min(5, Math.abs(st.getVelocity()) / 400);
    fileiras.forEach((t) => gsap.to(t, { timeScale: 1 + v, duration: 0.3, overwrite: true, onComplete: () => gsap.to(t, { timeScale: 1, duration: 1.2 }) }));
    gsap.to(".fileira", { skewX: gsap.utils.clamp(-6, 6, st.getVelocity() / -300), duration: 0.4, overwrite: "auto", onComplete: () => gsap.to(".fileira", { skewX: 0, duration: 0.8 }) });
  } });

  iniciarSpotlight(raiz);
  iniciarMagneticos(raiz);
}

/* ======================================================================
   6. Edição de vídeo: leque 3D, visor e filtros
   ====================================================================== */
const leque = { lista: [], pos: 0, idx: -1, pw: 250, quadros: [], som: false, video: null };

function medirLeque() {
  const alt = innerHeight * (ehCelular() ? 0.5 : 0.58);
  leque.pw = gsap.utils.clamp(150, 300, Math.min(alt * 9 / 19.5, innerWidth * (ehCelular() ? 0.5 : 0.3)));
  $("[data-leque3d]").style.setProperty("--pw", `${leque.pw}px`);
}

function montarLeque(lista) {
  leque.lista = lista;
  const trilho = $("[data-leque-trilho]");
  trilho.innerHTML = lista.map((v, i) => `<div class="quadro" data-i="${i}"><img src="${capa(v)}" alt="${v.title}" draggable="false" /></div>`).join("");
  leque.quadros = $$(".quadro", trilho);
  const vazio = !lista.length;
  $("[data-leque-vazio]").hidden = !vazio;
  $("[data-leque3d]").hidden = vazio;
  $("[data-leque-info]").hidden = vazio;
  $(".leque3d__acoes").hidden = vazio;
  if (vazio) { leque.video?.pause(); return; }
  // Começa no meio, com quadros dos dois lados
  leque.pos = Math.floor((lista.length - 1) / 2); leque.idx = -1;
  renderLeque();
  gsap.from(leque.quadros, { opacity: 0, z: -300, duration: 1, stagger: { each: 0.04, from: "start" }, ease: ESC });
}

function renderLeque() {
  const { pw, pos } = leque, passo = pw * 1.02, resto = pw * (ehCelular() ? 0.32 : 0.6);
  leque.quadros.forEach((q, i) => {
    const d = i - pos, ad = Math.abs(d), s = Math.sign(d);
    const x = s * (ad <= 1 ? ad * passo : passo + (ad - 1) * resto);
    gsap.set(q, {
      x, y: 0, xPercent: -50, yPercent: -50, z: -Math.min(ad, 4) * 130, rotationY: -gsap.utils.clamp(-2.4, 2.4, d) * 24,
      scale: 1 - Math.min(ad, 3) * 0.05, opacity: ad > 3.4 ? 0 : gsap.utils.clamp(0, 1, ad * 2.4) * (ad > 2.8 ? (3.4 - ad) / 0.6 : 1),
      zIndex: 100 - Math.round(ad * 10), "--esc": Math.min(ad, 3) * 0.18, pointerEvents: ad < 0.5 || ad > 3.2 ? "none" : "auto",
    });
  });
  const idx = Math.round(gsap.utils.clamp(0, leque.lista.length - 1, pos));
  if (idx !== leque.idx) { leque.idx = idx; trocarNoCelular(); }
}

function trocarNoCelular() {
  const v = leque.lista[leque.idx];
  const midia = $("[data-celular-midia]");
  midia.innerHTML = `<img src="${capa(v)}" alt="" />`;
  clearTimeout(leque.espera);
  // Espera o leque assentar para não carregar vídeos à toa durante o arraste
  leque.espera = setTimeout(() => {
    const video = document.createElement("video");
    Object.assign(video, { src: urlVideo(v.id), muted: !leque.som, loop: true, playsInline: true, autoplay: true, preload: "auto" });
    video.setAttribute("playsinline", "");
    video.style.opacity = 0;
    video.addEventListener("playing", () => gsap.to(video, { opacity: 1, duration: 0.4 }), { once: true });
    video.addEventListener("error", () => video.remove(), { once: true });
    midia.appendChild(video);
    leque.video = video;
    video.play?.().catch(() => { video.muted = true; leque.som = false; atualizarSom(); video.play?.().catch(() => {}); });
  }, 260);
  $("[data-titulo]").textContent = v.title;
  $("[data-funcoes]").innerHTML = (v.roles || []).map((r) => `<li>${ROLE_LABELS[r] || r}</li>`).join("")
    + (v.cats || []).map((c) => `<li>${CATEGORIAS_VIDEO[c]}</li>`).join("") + `<li>${formatoTxt(v)} · ${v.year}</li>`;
  $("[data-leque-pos]").textContent = `${doisDig(leque.idx + 1)} / ${doisDig(leque.lista.length)}`;
  gsap.fromTo(".leque3d__txt > *", { opacity: 0, y: 10, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, stagger: 0.05, ease: ESC, overwrite: true });
}

function atualizarSom() {
  $("[data-som-txt]").textContent = leque.som ? "Som ativado" : "Ativar som";
  $("[data-som]").setAttribute("aria-pressed", leque.som);
}

function irLeque(i, dur = 0.9) {
  const alvo = gsap.utils.clamp(0, leque.lista.length - 1, i);
  gsap.to(leque, { pos: alvo, duration: dur, ease: ESC, onUpdate: renderLeque, overwrite: true });
}

function iniciarLeque() {
  medirLeque();
  const palco = $("[data-leque3d]"), cel = $("[data-celular]");
  gsap.set(cel, { xPercent: -50, yPercent: -50 });
  let x0 = 0, p0 = 0, ult = 0, tUlt = 0, vel = 0, arrastando = false, moveu = false;
  palco.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    arrastando = true; moveu = false; x0 = ult = e.clientX; p0 = leque.pos; tUlt = performance.now(); vel = 0;
    gsap.killTweensOf(leque);
  });
  addEventListener("pointermove", (e) => {
    if (!arrastando) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 6) moveu = true;
    if (!moveu) return;
    const agora = performance.now();
    vel = (e.clientX - ult) / Math.max(1, agora - tUlt); ult = e.clientX; tUlt = agora;
    leque.pos = gsap.utils.clamp(-0.4, leque.lista.length - 0.6, p0 - dx / (leque.pw * 1.02));
    renderLeque();
    gsap.to(cel, { rotationY: gsap.utils.clamp(-18, 18, vel * 14), duration: 0.4, overwrite: "auto" });
  }, { passive: true });
  addEventListener("pointerup", (e) => {
    if (!arrastando) return;
    arrastando = false;
    gsap.to(cel, { rotationY: 0, duration: 1, ease: ESC });
    if (moveu) { palco.dataset.arrastou = 1; setTimeout(() => delete palco.dataset.arrastou, 60); return irLeque(Math.round(leque.pos - vel * 2.2), 1.1); }
    const q = e.target.closest(".quadro");
    if (q) irLeque(+q.dataset.i);
    else if (e.target.closest("[data-celular]")) player.abrir(leque.lista[leque.idx]);
  });
  $("[data-ant]").addEventListener("click", () => irLeque(leque.idx - 1));
  $("[data-prox]").addEventListener("click", () => irLeque(leque.idx + 1));
  $("[data-abrir-ativo]").addEventListener("click", () => player.abrir(leque.lista[leque.idx]));
  $("[data-som]").addEventListener("click", () => {
    leque.som = !leque.som;
    if (leque.video) { leque.video.muted = !leque.som; leque.video.play?.().catch(() => {}); }
    atualizarSom();
  });
  addEventListener("keydown", (e) => {
    if (vistaAtual !== "edicao" || player.aberto || gaveta.aberta || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === "ArrowRight") { e.preventDefault(); irLeque(leque.idx + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); irLeque(leque.idx - 1); }
  });
  // Reflexo do vidro acompanha o mouse
  if (temMouse) palco.addEventListener("pointermove", (e) => cel.style.setProperty("--gx", `${(e.clientX / innerWidth - 0.5) * 40}deg`));
  leque.retomar = () => leque.video?.play?.().catch(() => {});
  montarLeque(verticais);
}

function montarVisor(lista) {
  const trilho = $("[data-visor]");
  trilho.innerHTML = lista.map((v) => `
    <div class="ficha-v spot" data-cats="${(v.cats || []).join(" ")}"><span class="rotulo mono">/FICHA · ${v.year}</span>
      <div><h3>${v.title}</h3></div><p>${v.notes}</p>
      <dl class="ficha"><dt>Função</dt><dd>${(v.roles || []).map((r) => ROLE_LABELS[r]).join(", ")}</dd><dt>Formato</dt><dd>${formatoTxt(v)}</dd></dl></div>
    ${pecaHTML(v).replace('class="peca', `data-cats="${(v.cats || []).join(" ")}" class="peca`)}`).join("");
  iniciarPrevias(trilho);
  iniciarSpotlight(trilho);
  // Arrastar para os lados no computador
  let x0 = 0, s0 = 0, ativo = false;
  trilho.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; ativo = true; x0 = e.clientX; s0 = trilho.scrollLeft; trilho.style.scrollSnapType = "none"; });
  addEventListener("pointermove", (e) => {
    if (!ativo) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 6) trilho.dataset.arrastou = 1;
    trilho.scrollLeft = s0 - dx;
  });
  addEventListener("pointerup", () => { if (!ativo) return; ativo = false; trilho.style.scrollSnapType = ""; setTimeout(() => delete trilho.dataset.arrastou, 60); });
}

function iniciarFiltrosVideo() {
  const barra = $("[data-filtros-video]");
  barra.innerHTML = `<button class="ativo" data-cat="">Todos</button>` + Object.entries(CATEGORIAS_VIDEO).map(([k, n]) => `<button data-cat="${k}">${n}</button>`).join("");
  barra.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.classList.contains("ativo")) return;
    $$("button", barra).forEach((x) => x.classList.toggle("ativo", x === b));
    const cat = b.dataset.cat, casa = (v) => !cat || (v.cats || []).includes(cat);
    gsap.to(".leque3d__palco", { opacity: 0, duration: 0.25, onComplete: () => { montarLeque(verticais.filter(casa)); gsap.to(".leque3d__palco", { opacity: 1, duration: 0.5 }); } });
    const itens = $$("[data-visor] > *");
    const estado = Flip.getState(itens);
    itens.forEach((el) => (el.hidden = !!cat && !el.dataset.cats.split(" ").includes(cat)));
    $("[data-visor-vazio]").hidden = itens.some((el) => !el.hidden);
    Flip.from(estado, { duration: 0.7, ease: ESC, absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.6, ease: ESC }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.35 }) });
  });
}

function iniciarEdicao() {
  const raiz = $('[data-vista="edicao"]');
  iniciarFiltrosVideo();
  iniciarLeque();
  montarVisor(horizontais);
  revelarTitulos(raiz);
  gsap.from(".visor__moldura", { y: 60, opacity: 0, duration: 1.2, ease: ESC, scrollTrigger: { trigger: ".visor", start: "top 85%" } });
  iniciarMagneticos(raiz);
  iniciarSpotlight(raiz);
}

/* ======================================================================
   7. Player cinema (sem os controles do navegador)
   ====================================================================== */
const player = {
  aberto: false, v: null,
  abrir(v) {
    if (!v) return;
    const el = $("[data-player]"), video = $("[data-player-video]");
    this.v = v; this.aberto = true;
    leque.video?.pause();
    el.classList.toggle("player--v", v.format !== "h");
    el.classList.toggle("player--h", v.format === "h");
    el.classList.remove("tocando");
    $("[data-player-palco] iframe")?.remove();
    video.hidden = false;
    video.poster = capa(v);
    video.src = urlVideo(v.id);
    video.muted = false;
    $("[data-player-titulo]").textContent = v.title;
    $("[data-player-notas]").textContent = v.notes;
    const linhas = [["Função", (v.roles || []).map((r) => ROLE_LABELS[r]).join(", ")], ["Categoria", (v.cats || []).map((c) => CATEGORIAS_VIDEO[c]).join(", ")],
      ["Formato", formatoTxt(v)], ["Ano", v.year]];
    if (v.softwares) linhas.push(["Softwares", v.softwares.join(", ")]);
    $("[data-player-ficha]").innerHTML = linhas.filter(([, x]) => x).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("");
    el.hidden = false;
    travar(true);
    gsap.fromTo(".player__fundo", { opacity: 0 }, { opacity: 1, duration: 0.5 });
    gsap.fromTo(".player__caixa > *", { y: 40, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.8, stagger: 0.08, ease: ESC });
    video.play?.().catch(() => {});
    this.mexeu();
  },
  fechar() {
    if (!this.aberto) return;
    const video = $("[data-player-video]");
    this.aberto = false;
    if (document.fullscreenElement) document.exitFullscreen?.();
    gsap.to("[data-player]", { opacity: 0, duration: 0.3, onComplete: () => {
      video.pause(); video.removeAttribute("src"); video.load();
      gsap.set("[data-player]", { clearProps: "opacity" });
      $("[data-player]").hidden = true;
      travar(false);
      if (vistaAtual === "edicao") leque.retomar?.();
    } });
  },
  alternar() { const v = $("[data-player-video]"); v.paused ? v.play?.().catch(() => {}) : v.pause(); },
  mexeu() {
    const el = $("[data-player]");
    el.classList.remove("ocioso");
    clearTimeout(this.t);
    this.t = setTimeout(() => el.classList.add("ocioso"), 2200);
  },
  iniciar() {
    const el = $("[data-player]"), video = $("[data-player-video]"), linha = $("[data-linha]");
    $$("[data-pp]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); this.alternar(); }));
    video.addEventListener("click", () => this.alternar());
    video.addEventListener("play", () => { el.classList.add("tocando"); $("[data-pp-txt]").textContent = "❚❚"; });
    video.addEventListener("pause", () => { el.classList.remove("tocando"); $("[data-pp-txt]").textContent = "▶"; });
    video.addEventListener("error", () => {
      if (!this.aberto || !video.getAttribute("src")) return;
      video.hidden = true; // sem o arquivo: mostra o vídeo pelo Instagram
      $("[data-player-palco]").insertAdjacentHTML("afterbegin", `<iframe src="${urlEmbed(this.v.id)}" title="${this.v.title}" style="width:min(400px,90vw);height:min(720px,80svh);border:0;background:#fff" allow="autoplay; encrypted-media" allowfullscreen></iframe>`);
    });
    $$("[data-fechar-player]").forEach((b) => b.addEventListener("click", () => this.fechar()));
    el.addEventListener("pointermove", () => this.mexeu());
    // Linha do tempo, timecode e buffer
    gsap.ticker.add(() => {
      if (!this.aberto) return;
      const d = video.duration || 0, t = video.currentTime || 0, p = d ? t / d : 0;
      $("[data-player-tc]").textContent = tc(t);
      $("[data-player-dur]").textContent = tc(d);
      $("[data-progresso]").style.width = `${p * 100}%`;
      $("[data-agulha]").style.left = `${p * 100}%`;
      if (video.buffered.length && d) $("[data-buffer]").style.width = `${(video.buffered.end(video.buffered.length - 1) / d) * 100}%`;
    });
    const buscar = (e) => { const r = linha.getBoundingClientRect(); if (video.duration) video.currentTime = gsap.utils.clamp(0, 1, (e.clientX - r.left) / r.width) * video.duration; };
    linha.addEventListener("pointerdown", (e) => { linha.setPointerCapture(e.pointerId); buscar(e); linha.onpointermove = buscar; });
    linha.addEventListener("pointerup", () => (linha.onpointermove = null));
    const mudo = () => { video.muted = !video.muted; $("[data-mute-txt]").textContent = video.muted ? "Mudo" : "Som"; };
    $("[data-mute]").addEventListener("click", mudo);
    $("[data-volume]").addEventListener("input", (e) => { video.volume = +e.target.value; video.muted = video.volume === 0; $("[data-mute-txt]").textContent = video.muted ? "Mudo" : "Som"; });
    const telaCheia = () => {
      const palco = $("[data-player-palco]");
      if (document.fullscreenElement) return document.exitFullscreen?.();
      if (palco.requestFullscreen) palco.requestFullscreen();
      else video.webkitEnterFullscreen?.();
    };
    $("[data-tela-cheia]").addEventListener("click", telaCheia);
    addEventListener("keydown", (e) => {
      if (!this.aberto) return;
      const k = e.key.toLowerCase();
      if (k === " ") { e.preventDefault(); this.alternar(); }
      else if (k === "m") mudo();
      else if (k === "f") telaCheia();
      else if (k === "escape") this.fechar();
      else if (k === "arrowright") video.currentTime += 5;
      else if (k === "arrowleft") video.currentTime -= 5;
      this.mexeu();
    });
    $("[data-orcamento-ref]").addEventListener("click", () => {
      const v = this.v;
      this.fechar();
      setTimeout(() => gaveta.abrir({ servicos: ["Edição de vídeo"], formato: [v.format === "h" ? "Vídeo horizontal (YouTube, evento)" : "Reels / TikTok / Shorts"], detalhes: `Referência: "${v.title}" do seu portfólio.` }), 350);
    });
  },
};

/* ======================================================================
   8. Fotografia: mosaico claro, galeria, antes/depois e foto ampliada
   ====================================================================== */
const foto = { filtro: "", visiveis: [] };
const metaFoto = (f) => [f.serie, f.funcao, f.camera].filter(Boolean).join(" · ");

// Posições dos cartões pendurados (x, y e largura em % do quadro)
const LAYOUT_MOSAICO = {
  grande: [[3, 9, 9], [3, 31, 9], [13.5, 17, 9], [24, 6, 9], [34.5, 13, 8.5], [45.5, 5, 9], [56.5, 12, 8.5], [67, 4, 9], [77.5, 15, 9], [88, 8, 9], [88, 30, 9], [13.5, 39, 9], [77.5, 37, 9]],
  pequeno: [[3, 3, 22], [27, 9, 22], [51, 2, 22], [75, 8, 22], [3, 21, 22], [75, 26, 22], [27, 27, 22], [51, 20, 22]],
};

function montarMosaico() {
  const lista = FOTOS.filter((f) => !foto.filtro || f.categoria === foto.filtro);
  const pos = LAYOUT_MOSAICO[ehCelular() ? "pequeno" : "grande"];
  $("[data-mosaico]").innerHTML = pos.map(([x, y, w], i) => {
    const f = lista[i];
    const conteudo = f ? `<img src="${urlFoto(f.arquivo)}" alt="${f.titulo}" loading="lazy" draggable="false" /><figcaption><b>${f.titulo}</b><br />${f.funcao || ""}</figcaption>`
      : `<span class="mono">Foto ${doisDig(i + 1)}</span>`;
    return `<div class="mc${f ? "" : " mc--vazio"}" style="--x:${x}%;--y:${y}%;--w:${w}%" data-vel="${(i % 4) * 0.25 + 0.4}">
      <figure ${f ? `data-foto="${FOTOS.indexOf(f)}" data-cursor="Ver foto"` : ""}>${conteudo}</figure></div>`;
  }).join("");
  // Inclinação 3D ao passar o mouse
  if (temMouse) $$(".mc figure").forEach((fig) => {
    const rx = gsap.quickTo(fig, "rotationX", { duration: 0.6, ease: ESC }), ry = gsap.quickTo(fig, "rotationY", { duration: 0.6, ease: ESC });
    const z = gsap.quickTo(fig, "z", { duration: 0.6, ease: ESC });
    fig.addEventListener("pointermove", (e) => { const r = fig.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 26); rx(-((e.clientY - r.top) / r.height - 0.5) * 26); z(60); });
    fig.addEventListener("pointerleave", () => { rx(0); ry(0); z(0); });
  });
}

function montarGaleria() {
  const grade = $("[data-galeria]");
  const lista = FOTOS.filter((f) => !foto.filtro || f.categoria === foto.filtro);
  foto.visiveis = lista;
  $("[data-fotos-vazio]").hidden = FOTOS.length > 0;
  if (!FOTOS.length) {
    grade.innerHTML = Array.from({ length: 9 }, (_, i) => `<figure class="foto foto--vazia"><span class="mono">Foto ${doisDig(i + 1)}</span></figure>`).join("");
    return;
  }
  const cartao = (f) => `<figure class="foto" data-foto="${FOTOS.indexOf(f)}" data-cursor="Ver foto"><img src="${urlFoto(f.arquivo)}" alt="${f.titulo}" loading="lazy" draggable="false" />
    <figcaption><b>${f.titulo}</b><span>${f.bio || metaFoto(f)}</span></figcaption></figure>`;
  // Agrupa por série (ensaio)
  const series = [...new Set(lista.map((f) => f.serie || ""))];
  grade.innerHTML = series.map((s) => (s ? `<div class="serie-tit"><span class="mono">/${s}</span><span class="mono apagado">${lista.filter((f) => f.serie === s).length} fotos</span></div>` : "")
    + lista.filter((f) => (f.serie || "") === s).map(cartao).join("")).join("") || `<p class="apagado">Nenhuma foto nesta categoria.</p>`;
}

function iniciarComparador() {
  const box = $("[data-comparador]"), par = ANTES_DEPOIS[0];
  if (par) {
    $("[data-comp-antes]").src = urlFoto(par.antes);
    $("[data-comp-depois]").src = urlFoto(par.depois);
    $("[data-comparador-legenda]").textContent = par.titulo || "";
  } else {
    // Sem pares enviados ainda: demonstração com um quadro de vídeo tratado
    box.classList.add("demo");
    $("[data-comp-antes]").src = $("[data-comp-depois]").src = imagem("cor");
    $("[data-comparador-legenda]").textContent = "Demonstração com um quadro de vídeo. Os pares de retoque das fotos entram aqui.";
  }
  const p = { v: 50 };
  const aplicar = () => box.style.setProperty("--p", `${p.v}%`);
  const mover = (e) => { const r = box.getBoundingClientRect(); gsap.killTweensOf(p); p.v = gsap.utils.clamp(0, 100, ((e.clientX - r.left) / r.width) * 100); aplicar(); };
  box.addEventListener("pointerdown", (e) => { box.setPointerCapture(e.pointerId); mover(e); box.onpointermove = mover; });
  box.addEventListener("pointerup", () => (box.onpointermove = null));
  gsap.timeline({ scrollTrigger: { trigger: box, start: "top 70%" } })
    .to(p, { v: 18, duration: 1, ease: "power2.inOut", onUpdate: aplicar })
    .to(p, { v: 82, duration: 1.3, ease: "power2.inOut", onUpdate: aplicar })
    .to(p, { v: 50, duration: 1, ease: ESC, onUpdate: aplicar });
}

const lightbox = {
  i: 0, aberto: false,
  abrir(i, origem) {
    this.i = i; this.aberto = true;
    const lb = $("[data-lightbox]"), img = $("[data-lb-img]");
    lb.hidden = false;
    travar(true);
    this.mostrar();
    gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: 0.4 });
    // Transição do elemento compartilhado: a foto sai do lugar da miniatura
    if (origem) {
      const r0 = origem.getBoundingClientRect();
      img.onload = null;
      requestAnimationFrame(() => {
        const r1 = img.getBoundingClientRect();
        if (!r1.width) return;
        gsap.from(img, { x: r0.left + r0.width / 2 - (r1.left + r1.width / 2), y: r0.top + r0.height / 2 - (r1.top + r1.height / 2), scale: r0.width / r1.width, duration: 0.8, ease: ESC });
      });
    }
  },
  mostrar() {
    const f = FOTOS[this.i];
    const img = $("[data-lb-img]");
    $("[data-lightbox]").classList.remove("zoom");
    gsap.set(img, { scale: 1, transformOrigin: "50% 50%" });
    img.src = urlFoto(f.arquivo); img.alt = f.titulo;
    $("[data-lb-titulo]").textContent = f.titulo;
    $("[data-lb-meta]").textContent = [metaFoto(f), f.bio].filter(Boolean).join(" — ");
  },
  passo(d) {
    const lista = foto.visiveis.length ? foto.visiveis : FOTOS;
    const atual = lista.indexOf(FOTOS[this.i]);
    this.i = FOTOS.indexOf(lista[(atual + d + lista.length) % lista.length]);
    gsap.fromTo("[data-lb-img]", { opacity: 0, x: d * 40 }, { opacity: 1, x: 0, duration: 0.5, ease: ESC });
    this.mostrar();
  },
  fechar() {
    if (!this.aberto) return;
    this.aberto = false;
    gsap.to("[data-lightbox]", { opacity: 0, duration: 0.3, onComplete: () => { $("[data-lightbox]").hidden = true; gsap.set("[data-lightbox]", { clearProps: "opacity" }); travar(false); } });
  },
  iniciar() {
    document.addEventListener("click", (e) => {
      const f = e.target.closest("[data-foto]");
      if (f) lightbox.abrir(+f.dataset.foto, $("img", f));
    });
    $("[data-lb-fechar]").addEventListener("click", () => this.fechar());
    $("[data-lb-ant]").addEventListener("click", () => this.passo(-1));
    $("[data-lb-prox]").addEventListener("click", () => this.passo(1));
    const palco = $("[data-lb-palco]"), img = $("[data-lb-img]");
    let x0 = null;
    palco.addEventListener("pointerdown", (e) => (x0 = e.clientX));
    palco.addEventListener("pointerup", (e) => {
      const dx = e.clientX - (x0 ?? e.clientX); x0 = null;
      if (Math.abs(dx) > 50) return this.passo(dx < 0 ? 1 : -1);
      if (e.target !== img) return this.fechar();
      // Zoom no ponto clicado
      const lb = $("[data-lightbox]"), r = img.getBoundingClientRect();
      const zoom = lb.classList.toggle("zoom");
      gsap.to(img, { scale: zoom ? 2 : 1, transformOrigin: `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`, duration: 0.7, ease: ESC });
    });
    addEventListener("keydown", (e) => {
      if (!this.aberto) return;
      if (e.key === "Escape") this.fechar();
      if (e.key === "ArrowRight") this.passo(1);
      if (e.key === "ArrowLeft") this.passo(-1);
    });
    $("[data-orcamento-foto]").addEventListener("click", () => { this.fechar(); setTimeout(() => gaveta.abrir({ servicos: ["Fotografia", "Retoque de fotos"], formato: ["Ensaio / fotos"] }), 350); });
  },
};

function iniciarFotografia() {
  const raiz = $('[data-vista="fotografia"]');
  const barra = $("[data-filtros-foto]");
  barra.innerHTML = `<button class="ativo" data-cat="">Todos</button>` + Object.entries(CATEGORIAS_FOTO).map(([k, n]) => `<button data-cat="${k}">${n}</button>`).join("");
  barra.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.classList.contains("ativo")) return;
    $$("button", barra).forEach((x) => x.classList.toggle("ativo", x === b));
    foto.filtro = b.dataset.cat;
    const estado = Flip.getState(".galeria__grade > *");
    montarGaleria(); montarMosaico();
    Flip.from(estado, { duration: 0.6, ease: ESC, absolute: true, onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.6 }) });
  });
  $$("[data-modo]").forEach((b) => b.addEventListener("click", () => {
    if (b.classList.contains("ativo") || !b.closest(".alternador")) return;
    $$(".alternador button").forEach((x) => x.classList.toggle("ativo", x === b));
    const grade = $("[data-galeria]"), estado = Flip.getState(".galeria__grade > *");
    grade.dataset.modo = b.dataset.modo;
    Flip.from(estado, { duration: 0.8, ease: ESC, scale: true });
    if (vistaAtual === "fotografia") rolarPara("#galeria");
  }));
  $("[data-pb]").addEventListener("change", (e) => $(".galeria").classList.toggle("pb", e.target.checked));

  montarMosaico();
  montarGaleria();
  iniciarComparador();
  revelarTitulos(raiz);
  // Cartões pendurados descem com um leve balanço e se movem em velocidades diferentes na rolagem
  gsap.from(".mc", { y: -220, opacity: 0, duration: 1.4, stagger: { each: 0.05, from: "center" }, ease: ESC, scrollTrigger: { trigger: ".mosaico-claro", start: "top 80%" } });
  $$(".mc").forEach((mc) => gsap.to(mc, { y: () => -60 * +mc.dataset.vel, ease: "none", scrollTrigger: { trigger: ".mosaico-claro", start: "top bottom", end: "bottom top", scrub: true } }));
  gsap.from(".galeria__grade > *", { y: 50, opacity: 0, duration: 1, stagger: 0.05, ease: ESC, scrollTrigger: { trigger: ".galeria__grade", start: "top 85%" } });
  iniciarMagneticos(raiz);
}

function iniciarSobre() {
  const raiz = $('[data-vista="sobre"]');
  revelarTitulos(raiz);
  gsap.from(".sobre__bio p", { y: 40, opacity: 0, duration: 1.1, stagger: 0.12, ease: ESC, scrollTrigger: { trigger: ".sobre", start: "top 85%" } });
  gsap.from(".sobre__bloco", { y: 40, opacity: 0, duration: 1.1, stagger: 0.12, ease: ESC, scrollTrigger: { trigger: ".sobre__lado", start: "top 85%" } });
  gsap.from(".linha-tempo li", { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: ESC, scrollTrigger: { trigger: ".linha-tempo", start: "top 85%" } });
  iniciarSpotlight(raiz);
}

/* ======================================================================
   9. Gaveta de orçamento (3 passos → WhatsApp ou e-mail)
   ====================================================================== */
const gaveta = {
  aberta: false, passo: 1,
  sel: { servicos: new Set(), formato: new Set(), prazo: new Set() },
  abrir(pre = {}) {
    if (player.aberto) player.fechar();
    this.aberta = true;
    Object.values(this.sel).forEach((s) => s.clear());
    (pre.servicos || []).forEach((x) => this.sel.servicos.add(x));
    (pre.formato || []).forEach((x) => this.sel.formato.add(x));
    $$("[data-grupo] button").forEach((b) => b.classList.toggle("ativo", this.sel[b.parentElement.dataset.grupo].has(b.dataset.valor)));
    if (pre.detalhes) $('[data-campo="detalhes"]').value = pre.detalhes;
    this.irPasso(1, true);
    const g = $("[data-gaveta]");
    g.hidden = false;
    travar(true);
    gsap.fromTo(".gaveta__fundo", { opacity: 0 }, { opacity: 1, duration: 0.4 });
    gsap.fromTo(".gaveta__painel", ehCelular() ? { yPercent: 100 } : { xPercent: 105 }, { xPercent: 0, yPercent: 0, duration: 0.8, ease: ESC });
  },
  fechar() {
    if (!this.aberta) return;
    this.aberta = false;
    gsap.to(".gaveta__fundo", { opacity: 0, duration: 0.35 });
    gsap.to(".gaveta__painel", { ...(ehCelular() ? { yPercent: 100 } : { xPercent: 105 }), duration: 0.5, ease: TELA, onComplete: () => { $("[data-gaveta]").hidden = true; travar(false); } });
  },
  irPasso(n, instantaneo = false) {
    const atual = $(`.passo:not([hidden])`);
    const mostrar = () => {
      $$(".passo").forEach((p) => (p.hidden = p.dataset.passo !== String(n)));
      this.passo = n;
      const ok = n === "ok";
      $("[data-passo-num]").textContent = ok ? "Pronto" : `0${n} / 03`;
      $("[data-gaveta-barra]").style.width = ok ? "100%" : `${(n / 3) * 100}%`;
      $("[data-voltar]").style.visibility = n === 1 || ok ? "hidden" : "visible";
      $("[data-avancar]").hidden = n === 3 || ok;
      $("[data-envio]").hidden = n !== 3;
      if (n === 3) this.resumo();
      if (!instantaneo) gsap.fromTo(`.passo[data-passo="${n}"] > *`, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.04, ease: ESC });
    };
    if (instantaneo || !atual) return mostrar();
    gsap.to(atual, { opacity: 0, x: -20, duration: 0.2, onComplete: () => { gsap.set(atual, { clearProps: "all" }); mostrar(); } });
  },
  mensagem() {
    const c = (k) => $(`[data-campo="${k}"]`).value.trim();
    const l = (s) => [...s].join(", ");
    return ["Olá, Giovanna! Vim pelo seu portfólio.", "",
      `• Preciso de: ${l(this.sel.servicos) || "—"}`,
      `• Formato: ${l(this.sel.formato) || "—"}`,
      `• Prazo: ${l(this.sel.prazo) || "—"}`,
      `• Nome: ${c("nome") || "—"}${c("marca") ? ` (${c("marca")})` : ""}`,
      c("detalhes") ? `• Detalhes: ${c("detalhes")}` : ""].filter((x, i) => x || i === 1).join("\n");
  },
  resumo() {
    const m = this.mensagem();
    $("[data-resumo]").textContent = m;
    $('[data-enviar="wa"]').href = `https://wa.me/${PROFILE.whatsapp}?text=${encodeURIComponent(m)}`;
    $('[data-enviar="email"]').href = `mailto:${PROFILE.email}?subject=${encodeURIComponent("Orçamento — portfólio")}&body=${encodeURIComponent(m)}`;
  },
  iniciar() {
    $$("[data-fechar-gaveta]").forEach((b) => b.addEventListener("click", () => this.fechar()));
    $$("[data-grupo]").forEach((g) => g.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const s = this.sel[g.dataset.grupo];
      if (!g.hasAttribute("data-multi")) { s.clear(); $$("button", g).forEach((x) => x !== b && x.classList.remove("ativo")); }
      s.has(b.dataset.valor) ? s.delete(b.dataset.valor) : s.add(b.dataset.valor);
      b.classList.toggle("ativo", s.has(b.dataset.valor));
      gsap.fromTo(b, { scale: 0.96 }, { scale: 1, duration: 0.4, ease: ESC });
    }));
    $("[data-avancar]").addEventListener("click", () => {
      if (this.passo === 1 && !this.sel.servicos.size) return gsap.fromTo('[data-grupo="servicos"]', { x: -8 }, { x: 0, duration: 0.5, ease: "elastic.out(1, .3)" });
      this.irPasso(this.passo + 1);
    });
    $("[data-voltar]").addEventListener("click", () => this.irPasso(Math.max(1, this.passo - 1)));
    $$("[data-campo]").forEach((c) => c.addEventListener("input", () => this.passo === 3 && this.resumo()));
    $$("[data-enviar]").forEach((a) => a.addEventListener("click", () => {
      this.resumo();
      $("[data-ok-txt]").textContent = a.dataset.enviar === "wa" ? "Termine o envio no WhatsApp que abriu. Obrigada!" : "Termine o envio no seu e-mail. Obrigada!";
      setTimeout(() => this.irPasso("ok"), 400);
    }));
    $("[data-copiar]").addEventListener("click", async (e) => {
      try { await navigator.clipboard.writeText(this.mensagem()); e.currentTarget.textContent = "Copiado ✓"; }
      catch { e.currentTarget.textContent = "Selecione o resumo"; }
    });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && this.aberta) this.fechar(); });
  },
};

/* ======================================================================
   10. Rodapé, abertura e ajustes de tamanho
   ====================================================================== */
function iniciarRodape() {
  const giro = gsap.to(".selo svg", { rotation: 360, duration: 22, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
  ScrollTrigger.create({ trigger: ".rodape", start: "top bottom", end: "bottom top",
    onUpdate: (st) => gsap.to(giro, { timeScale: 1 + Math.min(8, Math.abs(st.getVelocity()) / 200), duration: 0.2, overwrite: true, onComplete: () => gsap.to(giro, { timeScale: 1, duration: 1.2 }) }) });
  revelarTitulos($(".rodape"));
  gsap.from(".rodape__bloco", { y: 60, opacity: 0, duration: 1.2, ease: ESC, scrollTrigger: { trigger: ".rodape__bloco", start: "top 92%" } });
}

// Títulos que precisam caber na largura (herói)
function caber() {
  $$("[data-caber]").forEach((el) => {
    if (!el.offsetParent) return;
    el.style.fontSize = "";
    const disp = el.clientWidth, w = el.scrollWidth;
    if (w > disp + 1) el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) * disp / w) * 0.98}px`;
  });
}

function abertura(inicial) {
  const cont = { v: 0 };
  const d = reduzir ? 0.2 : 1.5;
  const tl = gsap.timeline();
  tl.to(cont, { v: 100, duration: d, ease: "power2.inOut", onUpdate: () => {
      $("[data-contagem]").textContent = String(Math.round(cont.v)).padStart(2, "0");
      $("[data-contagem-tc]").textContent = tc(cont.v / 100 * 4);
      gsap.set("[data-barra]", { scaleX: cont.v / 100 });
    } })
    .to(".loader", { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: TELA }, "+=.1")
    .set(".loader", { display: "none" })
    .add(() => document.body.classList.remove("carregando"), "<");
  if (inicial === "inicio") {
    tl.from(".heroi__linha > span", { yPercent: 110, duration: 1.2, stagger: 0.08, ease: ESC }, "-=.55")
      .from(".heroi .rotulo, .heroi__rodape", { opacity: 0, y: 14, duration: 0.8, ease: ESC }, "<.2")
      .from(".heroi__cards > *", { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: ESC }, "<.1");
  }
  tl.from(".topo > *", { y: -20, opacity: 0, duration: 0.8, stagger: 0.06, ease: ESC }, "-=.9");
}

/* ------------------------------------------------------------------ */
preencher();
iniciarRolagem();
iniciarCursor();
iniciarNavegacao();
iniciarRelogio();
player.iniciar();
lightbox.iniciar();
gaveta.iniciar();
iniciarRodape();
iniciarMagneticos($(".topo"));
iniciarMagneticos($(".rodape"));
const inicial = VISTAS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "inicio";
mostrarVista(inicial);
moverIndicador(true);
abertura(inicial);
document.fonts?.ready.then(() => { caber(); moverIndicador(true); ScrollTrigger.refresh(); });

let larguraAntes = innerWidth;
addEventListener("resize", () => {
  if (innerWidth === larguraAntes && ehCelular()) return; // barra do navegador do celular muda só a altura
  larguraAntes = innerWidth;
  caber();
  moverIndicador(true);
  if (prontas.has("edicao")) { medirLeque(); renderLeque(); }
  if (prontas.has("fotografia")) montarMosaico();
});
