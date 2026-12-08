// Interações do site: abertura com vídeo, carrossel 3D em cilindro, player no formato
// original, textos animados palavra por palavra, showreel que cresce e rolagem suave.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { PROFILE, VIDEOS, ROLE_LABELS, SERVICES, FOTOS } from "./data.js";

gsap.registerPlugin(ScrollTrigger);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const ehDesktop = () => matchMedia("(min-width: 981px) and (hover: hover)").matches;
const temMouse = matchMedia("(hover: hover)").matches;
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
const doisDig = (n) => String(n).padStart(2, "0");

// Capas: embutidas (arquivo .html único), quadro escolhido do vídeo (assets/capas) ou capa do Instagram (assets/thumbs)
const capa = (v) => (window.CAPAS && window.CAPAS[v.id]) || (v.capa != null ? `assets/capas/${v.id}.jpg` : `assets/thumbs/${v.id}.jpg`);
// Vídeos: no site vêm da pasta assets/videos; no arquivo único vêm da internet
const urlVideo = (id) => `${window.VIDEO_BASE || ""}assets/videos/${id}.mp4`;
const urlEmbed = (id) => `https://www.instagram.com/reel/${id}/embed/`;
const capaAbertura = () => (window.CAPAS && window.CAPAS.abertura) || "assets/capas/abertura.jpg";
const funcoesHTML = (v) => v.roles.map((r) => `<li>${ROLE_LABELS[r] || r}</li>`).join("") +
  `<li class="info__ano">${v.format === "h" ? "Horizontal" : "Vertical"} · ${v.year}</li>`;

/* ------------------------------------------------------------------ */
/* 1. Conteúdo                                                         */
/* ------------------------------------------------------------------ */
// Imagem de fundo de cada serviço (capa de um dos vídeos)
const IMAGEM_SERVICO = { edicao: "DbZCoXPMGjM", color: "DfXm44VicKe", motion: "DgXgh2TAp88", foto: "Dd9TwJSR5v9", set: "DfpRpTDMC-C" };

function preencherPerfil() {
  $$("[data-nome]").forEach((el) => (el.textContent = PROFILE.name));
  $("[data-ano]").textContent = new Date().getFullYear();
  const hoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
  $("[data-hoje]").textContent = hoje.charAt(0).toUpperCase() + hoje.slice(1);
  $("[data-bio]").innerHTML = PROFILE.bio.map((p) => `<p>${p}</p>`).join("");
  $("[data-ferramentas]").innerHTML = PROFILE.tools.map((t) => `<li>${t}</li>`).join("");

  $("[data-servicos]").innerHTML = SERVICES.map((s, i) => {
    const v = VIDEOS.find((x) => x.id === IMAGEM_SERVICO[s.key]) || VIDEOS[i % VIDEOS.length];
    return `<article class="servico${s.destaque ? " servico--destaque" : ""}">
      <img src="${capa(v)}" alt="" loading="lazy" />
      <div><span class="pilula">${s.destaque ? "Foco principal" : doisDig(i + 1)}</span><h4>${s.title}</h4></div>
      <p>${s.text}</p></article>`;
  }).join("");

  $("[data-fotos]").innerHTML = FOTOS.map(
    (f) => `<figure class="foto"><img src="${(window.FOTOS_EMB && window.FOTOS_EMB[f.arquivo]) || `assets/fotos/${f.arquivo}`}" alt="${f.titulo}" loading="lazy" />
      <figcaption><b>${f.titulo}</b><span>${f.bio || ""}</span></figcaption></figure>`
  ).join("");
  if (!FOTOS.length) $$("[data-so-com-fotos]").forEach((el) => (el.hidden = true));

  // Três capas pequenas na abertura (abrem o vídeo)
  $("[data-capas-heroi]").innerHTML = VIDEOS.map((v, i) => ({ v, i })).filter(({ v }) => v.format !== "h").slice(1, 4)
    .map(({ v, i }) => `<button class="heroi__capa" data-abrir="${i}" aria-label="Assistir: ${v.title}"><img src="${capa(v)}" alt="" /></button>`).join("");
  $$("[data-abrir]").forEach((b) => b.addEventListener("click", () => abrirPlayer(+b.dataset.abrir)));

  $$("[data-email]").forEach((el) => (el.textContent = PROFILE.email));
  $$("[data-link-email]").forEach((el) => (el.href = `mailto:${PROFILE.email}`));
  $$("[data-wa-texto]").forEach((el) => (el.textContent = PROFILE.whatsappLabel || ""));
  const msg = encodeURIComponent("Oi, Giovanna! Vi seu portfólio e quero conversar sobre um projeto.");
  $$("[data-link-wa]").forEach((el) => {
    if (PROFILE.whatsapp) el.href = `https://wa.me/${PROFILE.whatsapp}?text=${msg}`;
    else el.href = `mailto:${PROFILE.email}`;
  });
  $$("[data-link-insta]").forEach((el) => (PROFILE.instagram ? (el.href = PROFILE.instagram) : el.remove()));
  $$("[data-link-behance]").forEach((el) => (PROFILE.behance ? (el.href = PROFILE.behance) : el.remove()));

  // Vídeo de abertura (trechos dos trabalhos), também usado no showreel
  $$("[data-video-abertura]").forEach((v) => {
    v.poster = capaAbertura();
    if (v.closest(".reel")) v.dataset.src = urlVideo("abertura");
    else v.src = urlVideo("abertura");
    v.muted = true;
    v.play?.().catch(() => {});
  });
}

/* ------------------------------------------------------------------ */
/* 2. Rolagem suave e menu                                             */
/* ------------------------------------------------------------------ */
let lenis = null;
function iniciarRolagem() {
  if (!reduzir) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const alvo = a.getAttribute("href");
      rolarPara(alvo === "#topo" ? 0 : alvo);
    })
  );
  const nav = $(".nav");
  const atualizar = () => nav.classList.toggle("rolou", scrollY > 40);
  addEventListener("scroll", atualizar, { passive: true });
  atualizar();
}
const rolarPara = (alvo, duracao = 1.4) =>
  lenis ? lenis.scrollTo(alvo, { duration: duracao })
    : typeof alvo === "number" ? scrollTo({ top: alvo, behavior: "smooth" }) : $(alvo).scrollIntoView({ behavior: "smooth" });

/* ------------------------------------------------------------------ */
/* 3. Cursor e botões magnéticos                                       */
/* ------------------------------------------------------------------ */
function iniciarCursor() {
  if (!temMouse) return;
  const cursor = $(".cursor");
  const txt = $(".cursor__txt");
  const xPara = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
  const yPara = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });
  addEventListener("pointermove", (e) => { xPara(e.clientX); yPara(e.clientY); });
  document.addEventListener("pointerover", (e) => {
    const ativo = e.target.closest(".cartao.ativo");
    const rot = ativo ? { dataset: { cursor: "Play" } } : e.target.closest("[data-cursor]");
    const link = !ativo && e.target.closest("a, button, label, .cartao");
    cursor.classList.toggle("com-texto", !!rot && !link);
    cursor.classList.toggle("sobre-link", !!link);
    txt.textContent = rot ? rot.dataset.cursor : "";
    gsap.to(cursor, { opacity: 1, duration: 0.2 });
  });
  document.addEventListener("pointerout", (e) => { if (!e.relatedTarget) gsap.to(cursor, { opacity: 0, duration: 0.2 }); });

  // Botões "puxados" levemente pelo cursor
  $$(".btn-seta, .seta").forEach((b) => {
    const bx = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3" });
    const by = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3" });
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      bx((e.clientX - r.left - r.width / 2) * 0.25); by((e.clientY - r.top - r.height / 2) * 0.35);
    });
    b.addEventListener("pointerleave", () => { bx(0); by(0); });
  });
}

/* ------------------------------------------------------------------ */
/* 4. Carrossel 3D em cilindro                                         */
/* ------------------------------------------------------------------ */
const car = { lista: VIDEOS.map((v, i) => ({ ...v, n: i })), pos: 0, idx: -1, cartoes: [], angulos: [], raio: 800, gatilho: null, arrastou: false };

function montarCilindro() {
  const trilho = $(".cilindro__trilho");
  car.lista.forEach((v, i) => {
    const c = document.createElement("article");
    c.className = `cartao ${v.format === "h" ? "cartao--h" : "cartao--v"}`;
    c.innerHTML = `<img src="${capa(v)}" alt="Capa: ${v.title}" draggable="false" /><div class="cartao__play" aria-hidden="true">▶</div>`;
    c.addEventListener("click", () => {
      if (car.arrastou) return;
      if (i === Math.round(car.pos)) abrirPlayer(i);
      else irPara(i);
    });
    trilho.appendChild(c);
    car.cartoes.push(c);
  });
  medirCilindro();

  $("[data-ant]").addEventListener("click", () => irPara(Math.round(car.pos) - 1));
  $("[data-prox]").addEventListener("click", () => irPara(Math.round(car.pos) + 1));
  $("[data-assistir]").addEventListener("click", () => abrirPlayer(Math.round(car.pos)));
  addEventListener("keydown", (e) => {
    if (!$(".player").hidden) return;
    const r = $(".cilindro").getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    if (e.key === "ArrowRight") { e.preventDefault(); irPara(Math.round(car.pos) + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); irPara(Math.round(car.pos) - 1); }
  });

  // Arrastar para girar o cilindro
  const area = $(".cilindro");
  let x0 = 0, y0 = 0, p0 = 0, arrastando = false;
  area.addEventListener("pointerdown", (e) => { arrastando = true; car.arrastou = false; x0 = e.clientX; y0 = e.clientY; p0 = car.pos; });
  addEventListener("pointermove", (e) => {
    if (!arrastando) return;
    const dx = e.clientX - x0;
    if (!car.arrastou && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - y0)) car.arrastou = true;
    if (car.arrastou && !car.gatilho) definirPos(gsap.utils.clamp(-0.4, car.lista.length - 0.6, p0 - dx / passoPx()));
  });
  addEventListener("pointerup", (e) => {
    if (!arrastando) return;
    arrastando = false;
    if (car.arrastou) {
      const dx = e.clientX - x0;
      irPara(car.gatilho ? Math.round(p0 - dx / passoPx()) : Math.round(car.pos));
    }
    setTimeout(() => (car.arrastou = false), 50);
  });
  definirPos(0);
}

const passoPx = () => (innerWidth > 760 ? 260 : 170);

// Ângulo de cada cartão no cilindro, de acordo com a largura de cada um
function medirCilindro() {
  car.raio = innerWidth > 760 ? Math.max(760, innerWidth * 0.62) : Math.max(360, innerWidth * 1.05);
  const vao = innerWidth > 760 ? 26 : 14;
  const larg = car.cartoes.map((c) => c.offsetWidth);
  car.angulos = [0];
  for (let i = 1; i < larg.length; i++) car.angulos[i] = car.angulos[i - 1] + (larg[i - 1] / 2 + vao + larg[i] / 2) / car.raio;
  $(".cilindro__trilho").style.transform = `translateZ(${-car.raio}px)`;
}

// Desenha o cilindro na posição "p" (0 = primeiro vídeo; pode ser fracionada)
function definirPos(p) {
  car.pos = p;
  const n = car.lista.length;
  const i0 = Math.max(0, Math.min(n - 1, Math.floor(p))), i1 = Math.min(n - 1, i0 + 1);
  const f = gsap.utils.clamp(0, 1, p - i0);
  let giro = car.angulos[i0] + (car.angulos[i1] - car.angulos[i0]) * f;
  if (p < 0) giro = car.angulos[0] + p * (car.angulos[1] - car.angulos[0]);
  car.cartoes.forEach((c, i) => {
    const a = car.angulos[i] - giro, aa = Math.abs(a);
    c.style.transform = `translate(-50%, -50%) rotateY(${a}rad) translateZ(${car.raio}px)`;
    c.style.opacity = aa > 1.5 ? 0 : aa > 1.1 ? 1 - (aa - 1.1) / 0.4 : 1;
    c.style.filter = `brightness(${1 - Math.min(aa, 1) * 0.55})`;
    c.style.zIndex = String(100 - Math.round(aa * 20));
    c.style.pointerEvents = aa > 1.2 ? "none" : "auto";
  });
  const ativo = gsap.utils.clamp(0, n - 1, Math.round(p));
  if (ativo !== car.idx) {
    car.cartoes.forEach((c, i) => c.classList.toggle("ativo", i === ativo));
    car.idx = ativo;
    mostrarInfo(ativo);
    ajustarAltura();
  }
  $("[data-progresso]").style.transform = `scaleX(${n > 1 ? gsap.utils.clamp(0, 1, p / (n - 1)) : 1})`;
}

// No celular, a área do carrossel acompanha a altura do vídeo da frente (sem espaço sobrando)
function ajustarAltura(instantaneo = false) {
  if (innerWidth > 760) { $(".cilindro").style.height = ""; return; }
  const c = car.cartoes[car.idx];
  if (c) gsap.to(".cilindro", { height: c.offsetHeight + 36, duration: instantaneo ? 0 : 0.6, ease: "expo.out", onComplete: () => ScrollTrigger.refresh() });
}

function mostrarInfo(i) {
  const v = car.lista[i];
  const els = [$("[data-titulo]"), $("[data-funcoes]")];
  const preencher = () => { $("[data-titulo]").textContent = v.title; $("[data-funcoes]").innerHTML = funcoesHTML(v); };
  if (!mostrarInfo.ja) { mostrarInfo.ja = true; return preencher(); }
  gsap.timeline()
    .to(els, { opacity: 0, filter: "blur(6px)", y: -6, duration: 0.18, stagger: 0.03, overwrite: true })
    .add(preencher)
    .to(els, { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.45, stagger: 0.05, ease: "expo.out" });
}

// No computador, a seção fica fixa e a rolagem gira o cilindro
function configurarFixacao() {
  if (!ehDesktop()) return;
  const n = car.lista.length;
  const alvo = { p: 0 };
  car.gatilho = ScrollTrigger.create({
    trigger: ".trabalhos__palco", start: "center center",
    end: () => `+=${innerHeight * 0.34 * (n - 1)}`,
    pin: ".trabalhos", pinSpacing: true, anticipatePin: 1,
    snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: "power2.inOut" },
    onUpdate: (self) => gsap.to(alvo, { p: self.progress * (n - 1), duration: 0.6, ease: "power3.out", overwrite: true, onUpdate: () => definirPos(alvo.p) }),
  });
}

function irPara(i) {
  const n = car.lista.length;
  i = gsap.utils.clamp(0, n - 1, i);
  const g = car.gatilho;
  if (g) return rolarPara(g.start + (g.end - g.start) * (n > 1 ? i / (n - 1) : 0) + 1, 1);
  const o = { p: car.pos };
  gsap.to(o, { p: i, duration: 0.9, ease: "expo.out", overwrite: true, onUpdate: () => definirPos(o.p) });
}

/* ------------------------------------------------------------------ */
/* 5. Player: vídeo no formato original, informações ao lado           */
/* ------------------------------------------------------------------ */
let atualPlayer = -1;
function abrirPlayer(i) {
  const n = car.lista.length;
  i = (i + n) % n;
  const v = car.lista[i];
  atualPlayer = i;
  const player = $(".player");
  const midia = $("[data-midia]");
  midia.className = `player__midia player__midia--${v.format === "h" ? "h" : "v"}`;
  midia.innerHTML = "";
  const video = document.createElement("video");
  Object.assign(video, { src: urlVideo(v.id), poster: capa(v), controls: true, playsInline: true, autoplay: true, preload: "auto" });
  video.setAttribute("playsinline", "");
  video.addEventListener("error", () => {
    // Sem o arquivo do vídeo: usa o player oficial do Instagram
    const f = document.createElement("iframe");
    f.src = urlEmbed(v.id);
    f.title = `Vídeo: ${v.title}`;
    f.allow = "autoplay; encrypted-media; picture-in-picture; clipboard-write";
    f.setAttribute("allowfullscreen", "");
    f.setAttribute("scrolling", "no");
    video.replaceWith(f);
  }, { once: true });
  midia.appendChild(video);

  $("[data-p-contador]").textContent = `${v.format === "h" ? "Horizontal" : "Vertical"} · ${v.year}`;
  $("[data-p-titulo]").textContent = v.title;
  $("[data-p-funcoes]").innerHTML = v.roles.map((r) => `<li>${ROLE_LABELS[r] || r}</li>`).join("");
  $("[data-p-notas]").textContent = v.notes;

  if (player.hidden) {
    player.hidden = false;
    document.body.classList.add("travado");
    lenis?.stop();
    gsap.fromTo(".player__fundo", { opacity: 0 }, { opacity: 1, duration: 0.4 });
    gsap.fromTo(".player__caixa", { opacity: 0, y: 40, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "expo.out" });
  } else {
    gsap.fromTo(".player__caixa", { opacity: 0.3 }, { opacity: 1, duration: 0.4 });
  }
  video.play?.().catch(() => {});
}
function fecharPlayer() {
  const player = $(".player");
  if (player.hidden) return;
  gsap.to(".player__caixa", { opacity: 0, y: 20, duration: 0.25 });
  gsap.to(".player__fundo", { opacity: 0, duration: 0.3, onComplete: () => {
    player.hidden = true;
    $("[data-midia]").innerHTML = "";
    document.body.classList.remove("travado");
    lenis?.start();
  } });
}
function iniciarPlayer() {
  $$("[data-fechar]").forEach((b) => b.addEventListener("click", fecharPlayer));
  $("[data-p-ant]").addEventListener("click", () => abrirPlayer(atualPlayer - 1));
  $("[data-p-prox]").addEventListener("click", () => abrirPlayer(atualPlayer + 1));
  addEventListener("keydown", (e) => {
    if ($(".player").hidden) return;
    if (e.key === "Escape") fecharPlayer();
    if (e.key === "ArrowRight") abrirPlayer(atualPlayer + 1);
    if (e.key === "ArrowLeft") abrirPlayer(atualPlayer - 1);
  });
}

/* ------------------------------------------------------------------ */
/* 6. Textos palavra por palavra                                       */
/* ------------------------------------------------------------------ */
function separarPalavras(el) {
  const partes = el.textContent.split(/(\s+)/);
  el.innerHTML = partes.map((p) => (/^\s+$/.test(p) ? " " : p ? `<span class="palavra">${p}</span>` : "")).join("");
  return $$(".palavra", el);
}

/* ------------------------------------------------------------------ */
/* 7. Abertura                                                         */
/* ------------------------------------------------------------------ */
function abertura() {
  $$("[data-palavras]").forEach(separarPalavras);
  const heroi = $$(".heroi [data-palavras] .palavra");
  const cont = { v: 0 };
  const d = reduzir ? 0.2 : 1.2;
  gsap.timeline()
    .to(cont, { v: 100, duration: d, ease: "power2.inOut", onUpdate: () => ($("[data-contagem]").textContent = doisDig(Math.round(cont.v))) })
    .to(".loader", { opacity: 0, duration: 0.5, ease: "power2.out" })
    .set(".loader", { display: "none" })
    .add(() => document.body.classList.remove("carregando"))
    .from(".heroi__fundo", { scale: 1.25, opacity: 0, duration: 1.8, ease: "expo.out" }, "<")
    .from(heroi, { yPercent: 60, opacity: 0, filter: "blur(16px)", duration: 1.1, stagger: 0.06, ease: "expo.out", clearProps: "filter" }, "<.1")
    .from(".heroi__marca", { scale: 0, rotation: -180, duration: 1.2, ease: "expo.out" }, "<.2")
    .from(".heroi__topo, .heroi__acoes, .heroi__mini, .heroi__capa, .nav", { opacity: 0, y: 24, duration: 0.8, stagger: 0.06, ease: "expo.out" }, "<.3");
}

/* ------------------------------------------------------------------ */
/* 8. Efeitos de rolagem                                               */
/* ------------------------------------------------------------------ */
function efeitos() {
  // Abertura: o vídeo de fundo se afasta e o título sobe ao rolar
  gsap.to(".heroi__fundo video", { yPercent: 12, scale: 1.18, ease: "none", scrollTrigger: { trigger: ".heroi", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".heroi__titulo", { yPercent: -30, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".heroi", start: "top top", end: "bottom top", scrub: true } });

  // Títulos das seções: palavras entram desfocadas
  $$("section:not(.heroi) [data-palavras]").forEach((el) =>
    gsap.from($$(".palavra", el), { yPercent: 70, opacity: 0, filter: "blur(14px)", duration: 1, stagger: 0.07, ease: "expo.out", clearProps: "filter",
      scrollTrigger: { trigger: el, start: "top 88%" } }));
  $$(".seta-titulo").forEach((el) =>
    gsap.from(el, { x: -40, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } }));

  // Parágrafos que se "acendem" palavra por palavra ao rolar
  [...$$("[data-preencher]"), ...$$(".sobre__texto p")].forEach((el) => {
    const palavras = separarPalavras(el);
    gsap.to(palavras, { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 55%", scrub: true } });
  });

  // Showreel: começa como um card e cresce até ocupar a tela
  const reel = $(".reel__caixa");
  ScrollTrigger.create({ trigger: ".reel", start: "top bottom", once: true, onEnter: () => {
    const v = $("video", reel); if (v.dataset.src && !v.src) { v.src = v.dataset.src; v.play?.().catch(() => {}); }
  } });
  gsap.fromTo(reel, { clipPath: "inset(8% 16% 8% 16% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "none",
    scrollTrigger: { trigger: ".reel", start: "top 85%", end: "center 55%", scrub: true } });
  gsap.fromTo(".reel__txt", { opacity: 0, y: 20 }, { opacity: 1, y: 0, scrollTrigger: { trigger: ".reel", start: "center 70%", toggleActions: "play none none reverse" } });

  // Cards de serviços e fotos entram em cascata
  gsap.from(".servico", { y: 80, opacity: 0, rotation: (i) => (i % 2 ? 2 : -2), stagger: 0.08, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: ".servicos__trilho", start: "top 85%" } });
  $$(".foto").forEach((f) => gsap.from(f, { y: 60, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: f, start: "top 92%" } }));
  gsap.from(".ferramentas li", { y: 20, opacity: 0, stagger: 0.05, duration: 0.7, ease: "expo.out", scrollTrigger: { trigger: ".ferramentas", start: "top 90%" } });

  // Menu: destaca a seção visível
  const links = $$(".nav__links a");
  links.forEach((a) => {
    const sec = $(a.getAttribute("href"));
    if (!sec || sec.hidden) return;
    ScrollTrigger.create({ trigger: sec, start: "top 50%", end: "bottom 50%",
      onToggle: (st) => st.isActive && links.forEach((x) => x.classList.toggle("ativo", x === a)) });
  });

  // Processo: rolagem horizontal fixa no computador; deslizar no celular
  const trilho = $(".processo__trilho");
  if (ehDesktop()) {
    gsap.to(trilho, { x: () => -(trilho.scrollWidth - innerWidth), ease: "none",
      scrollTrigger: { trigger: ".processo", start: "top top", end: () => `+=${trilho.scrollWidth - innerWidth}`, scrub: 1, pin: true, invalidateOnRefresh: true } });
  } else {
    Object.assign(trilho.style, { width: "auto", overflowX: "auto", scrollSnapType: "x mandatory", scrollbarWidth: "none" });
  }
}

/* ------------------------------------------------------------------ */
/* 9. Títulos que se ajustam à largura da tela                         */
/* ------------------------------------------------------------------ */
// Se um título não couber na largura disponível, a fonte diminui até caber.
function caber() {
  $$("[data-caber]").forEach((el) => {
    el.style.fontSize = "";
    const disp = el.clientWidth, w = el.scrollWidth;
    if (w > disp + 1) el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) * disp / w) * 0.97}px`;
  });
}

/* ------------------------------------------------------------------ */
preencherPerfil();
iniciarRolagem();
iniciarCursor();
iniciarPlayer();
abertura();
caber();
montarCilindro();
configurarFixacao();
efeitos();
document.fonts?.ready.then(() => { caber(); ScrollTrigger.refresh(); });

let eraDesktop = ehDesktop(), larguraAntes = innerWidth;
addEventListener("resize", () => {
  if (ehDesktop() !== eraDesktop) return location.reload();
  if (innerWidth === larguraAntes) return; // no celular a barra do navegador muda só a altura
  larguraAntes = innerWidth;
  caber();
  medirCilindro();
  definirPos(car.pos);
  ajustarAltura(true);
});
