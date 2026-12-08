// Interações do site: carrossel de vídeos em arco, rolagem suave, cursor e animações.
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
// As capas podem vir embutidas (arquivo .html único), de um quadro escolhido do vídeo
// (assets/capas, quando o vídeo tem "capa" no data.js) ou da capa do Instagram (assets/thumbs)
const capa = (v) => (window.CAPAS && window.CAPAS[v.id]) || (v.capa != null ? `assets/capas/${v.id}.jpg` : `assets/thumbs/${v.id}.jpg`);
// Endereço dos vídeos: no site é a pasta assets/videos; no arquivo único vem da internet
const urlVideo = (id) => `${window.VIDEO_BASE || ""}assets/videos/${id}.mp4`;

/* ------------------------------------------------------------------ */
/* 1. Conteúdo                                                         */
/* ------------------------------------------------------------------ */
function preencherPerfil() {
  $$("[data-nome]").forEach((el) => (el.textContent = PROFILE.name));
  $("[data-ano]").textContent = new Date().getFullYear();
  $("[data-bio]").innerHTML = PROFILE.bio.map((p) => `<p>${p}</p>`).join("");
  $("[data-ferramentas]").innerHTML = PROFILE.tools.map((t) => `<li>${t}</li>`).join("");
  $("[data-numeros]").innerHTML = PROFILE.stats
    .map((s) => `<div class="numero"><b data-ate="${s.value}" data-sufixo="${s.suffix}">0${s.suffix}</b><span>${s.label}</span></div>`)
    .join("");
  $("[data-servicos]").innerHTML = SERVICES.map(
    (s, i) => `<li class="servico${s.destaque ? " servico--destaque" : ""}"><span>${doisDig(i + 1)}</span><h4>${s.title}${s.destaque ? ' <small class="pilula">Foco principal</small>' : ""}</h4><p>${s.text}</p></li>`
  ).join("");
  $("[data-fotos]").innerHTML = FOTOS.map(
    (f) => `<figure class="foto"><img src="${(window.FOTOS_EMB && window.FOTOS_EMB[f.arquivo]) || `assets/fotos/${f.arquivo}`}" alt="${f.titulo}" loading="lazy" />
      <figcaption><b>${f.titulo}</b><span>${f.bio || ""}</span></figcaption></figure>`
  ).join("");
  $$("[data-link-behance]").forEach((el) => (PROFILE.behance ? (el.href = PROFILE.behance) : el.remove()));

  $$("[data-email]").forEach((el) => (el.textContent = PROFILE.email));
  $$("[data-link-email]").forEach((el) => (el.href = `mailto:${PROFILE.email}`));
  $$("[data-wa-texto]").forEach((el) => (el.textContent = PROFILE.whatsappLabel || ""));
  const msg = encodeURIComponent("Oi, Giovanna! Vi seu portfólio e quero conversar sobre um projeto.");
  $$("[data-link-wa]").forEach((el) => {
    if (PROFILE.whatsapp) el.href = `https://wa.me/${PROFILE.whatsapp}?text=${msg}`;
    else if (el.classList.contains("contato__grande")) el.href = `mailto:${PROFILE.email}`;
    else el.remove();
  });
  $$("[data-link-insta]").forEach((el) => (PROFILE.instagram ? (el.href = PROFILE.instagram) : el.remove()));
}

/* ------------------------------------------------------------------ */
/* 2. Rolagem suave                                                    */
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
      rolarPara(alvo === "#topo" || alvo === "#trabalhos" ? 0 : alvo);
    })
  );
  const nav = $(".nav");
  addEventListener("scroll", () => nav.classList.toggle("rolou", scrollY > 40), { passive: true });
}
const rolarPara = (alvo, duracao = 1.4) =>
  lenis ? lenis.scrollTo(alvo, { duration: duracao })
    : typeof alvo === "number" ? scrollTo({ top: alvo, behavior: "smooth" }) : $(alvo).scrollIntoView({ behavior: "smooth" });

/* ------------------------------------------------------------------ */
/* 3. Cursor                                                           */
/* ------------------------------------------------------------------ */
function iniciarCursor() {
  if (!temMouse) return;
  const cursor = $(".cursor");
  const txt = $(".cursor__txt");
  const xPara = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
  const yPara = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });
  addEventListener("pointermove", (e) => { xPara(e.clientX); yPara(e.clientY); });
  document.addEventListener("pointerover", (e) => {
    const ativo = e.target.closest(".card.ativo:not(.carregado)");
    const rot = ativo ? { dataset: { cursor: "Play" } } : e.target.closest("[data-cursor]");
    const link = !ativo && e.target.closest("a, button, label, .card");
    cursor.classList.toggle("com-texto", !!rot && !link);
    cursor.classList.toggle("sobre-link", !!link);
    txt.textContent = rot ? rot.dataset.cursor : "";
    gsap.to(cursor, { opacity: 1, duration: 0.2 });
  });
  document.addEventListener("pointerout", (e) => { if (!e.relatedTarget) gsap.to(cursor, { opacity: 0, duration: 0.2 }); });
}

/* ------------------------------------------------------------------ */
/* 4. Carrossel de vídeos em arco                                      */
/* ------------------------------------------------------------------ */
const car = { todos: VIDEOS.map((v, i) => ({ ...v, n: i + 1 })), lista: [], idx: 0, cards: new Map(), gatilho: null, timerAuto: null, AUTO_MS: 30000 };
const urlEmbed = (id) => `https://www.instagram.com/reel/${id}/embed/`;

function montarCarrossel() {
  const trilho = $(".carrossel__trilho");
  car.todos.forEach((v) => {
    const card = document.createElement("article");
    card.className = `card ${v.format === "h" ? "card--h" : "card--v"}`;
    const funcao = ROLE_LABELS[v.roles[0]] || "Edição";
    card.innerHTML = `
      <img src="${capa(v)}" alt="Capa: ${v.title} (${funcao})" draggable="false" />
      <div class="card__play" aria-hidden="true">▶</div>`;
    card.addEventListener("click", () => {
      if (car.arrastou) return;
      const i = car.lista.findIndex((x) => x.id === v.id);
      if (i === -1) return;
      if (i !== car.idx) irPara(i);
      else tocar(v, card);
    });
    trilho.appendChild(card);
    car.cards.set(v.id, card);
  });

  // Filtros por função
  const usados = [...new Set(car.todos.flatMap((v) => v.roles))];
  const filtros = $(".filtros");
  if (usados.length < 2) filtros.hidden = true;
  filtros.innerHTML = `<button class="filtro ativo" data-f="todos">Todos</button>` +
    usados.map((r) => `<button class="filtro" data-f="${r}">${ROLE_LABELS[r] || r}</button>`).join("");
  filtros.addEventListener("click", (e) => {
    const b = e.target.closest(".filtro");
    if (!b) return;
    $$(".filtro", filtros).forEach((x) => x.classList.toggle("ativo", x === b));
    aplicarFiltro(b.dataset.f);
  });

  $("[data-assistir]").addEventListener("click", () => {
    const v = car.lista[car.idx];
    if (!v) return;
    tocar(v, car.cards.get(v.id));
    // No celular, rola a tela até o vídeo
    if (!ehDesktop()) rolarPara(Math.max(0, $(".palco__meio").getBoundingClientRect().top + scrollY - 76), 0.8);
  });
  $("[data-ant]").addEventListener("click", () => irPara(car.idx - 1));
  $("[data-prox]").addEventListener("click", () => irPara(car.idx + 1));
  addEventListener("keydown", (e) => {
    const r = $(".palco").getBoundingClientRect();
    if (r.bottom < innerHeight * 0.5) return;
    if (e.key === "ArrowRight") { e.preventDefault(); irPara(car.idx + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); irPara(car.idx - 1); }
  });

  // Arrastar para os lados
  const area = $(".carrossel");
  let x0 = 0, y0 = 0, arrastando = false;
  area.addEventListener("pointerdown", (e) => { arrastando = true; car.arrastou = false; x0 = e.clientX; y0 = e.clientY; });
  addEventListener("pointermove", (e) => {
    if (!arrastando) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - y0)) {
      car.arrastou = true;
      gsap.to(trilho, { x: dx * 0.6, duration: 0.3, overwrite: true });
    }
  });
  addEventListener("pointerup", (e) => {
    if (!arrastando) return;
    arrastando = false;
    const dx = e.clientX - x0;
    gsap.to(trilho, { x: 0, duration: 0.6, ease: "expo.out", overwrite: true });
    if (car.arrastou) irPara(car.idx - Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / 220)));
    setTimeout(() => (car.arrastou = false), 50);
  });

  $("[data-auto]").addEventListener("change", (e) => {
    clearInterval(car.timerAuto);
    if (e.target.checked) car.timerAuto = setInterval(() => irPara((car.idx + 1) % car.lista.length), car.AUTO_MS);
  });

  aplicarFiltro("todos");
}

function aplicarFiltro(funcao) {
  car.lista = funcao === "todos" ? car.todos : car.todos.filter((v) => v.roles.includes(funcao));
  car.idx = 0;
  $$("[data-total]").forEach((el) => (el.textContent = doisDig(car.lista.length)));
  configurarFixacao();
  posicionar(true);
  mostrarInfo(true);
}

// Calcula a posição de cada card: o ativo no centro e maior, os outros em arco, menores e desfocados
function posicionar(instantaneo = false) {
  // No computador o tamanho dos cards acompanha o espaço livre do palco, para nunca cobrir os textos
  const meio = $(".palco__meio");
  if (innerWidth > 760) meio.style.setProperty("--alt", `${Math.max(150, Math.min(420, meio.clientHeight - 20))}px`);
  const n = car.lista.length;
  const larg = car.lista.map((v) => car.cards.get(v.id).offsetWidth);
  const esc = (d) => (d === 0 ? 1 : Math.max(0.6, 0.84 - (Math.abs(d) - 1) * 0.08));
  const vao = 18;
  const xs = new Array(n).fill(0);
  for (let i = car.idx + 1; i < n; i++) {
    const d = i - car.idx;
    xs[i] = xs[i - 1] + (larg[i - 1] * esc(d - 1) + larg[i] * esc(d)) / 2 + vao * esc(d);
  }
  for (let i = car.idx - 1; i >= 0; i--) {
    const d = i - car.idx;
    xs[i] = xs[i + 1] - (larg[i + 1] * esc(d + 1) + larg[i] * esc(d)) / 2 - vao * esc(d);
  }

  car.todos.forEach((v) => {
    const card = car.cards.get(v.id);
    const i = car.lista.findIndex((x) => x.id === v.id);
    const w = card.offsetWidth, h = card.offsetHeight;
    let p;
    if (i === -1) {
      p = { x: -w / 2, y: -h / 2, scale: 0.3, opacity: 0, zIndex: 0, pointerEvents: "none" };
    } else {
      const d = i - car.idx, ad = Math.abs(d);
      p = {
        x: xs[i] - w / 2,
        y: -h / 2,
        scale: esc(d),
        filter: `brightness(${d === 0 ? 1 : 0.5})`,
        opacity: ad > 5 ? 0 : 1,
        zIndex: 100 - ad,
        pointerEvents: ad > 6 ? "none" : "auto",
      };
    }
    gsap.to(card, { ...p, duration: instantaneo ? 0 : 1, ease: "expo.out", overwrite: true });
    card.classList.toggle("ativo", i !== -1 && i === car.idx);
    // Saiu do centro: para o vídeo
    if (i !== car.idx && card.classList.contains("tocando")) parar(card);
  });
  $("[data-atual]").textContent = doisDig(car.idx + 1);
}

// Toca o vídeo dentro do card (player oficial do Instagram, recortado)
function tocar(v, card) {
  if (card.classList.contains("tocando")) return;
  card.classList.add("tocando");
  const midia = document.createElement("div");
  midia.className = "card__midia";
  const video = document.createElement("video");
  Object.assign(video, { src: urlVideo(v.id), poster: capa(v), controls: true, playsInline: true, autoplay: true, preload: "auto" });
  video.setAttribute("playsinline", "");
  video.addEventListener("loadeddata", () => card.classList.add("carregado"));
  video.addEventListener("error", () => {
    // Sem o arquivo do vídeo: usa o player oficial do Instagram, recortado
    midia.classList.add("card__midia--insta");
    const f = document.createElement("iframe");
    f.src = urlEmbed(v.id);
    f.title = `Vídeo: ${v.title}`;
    f.allow = "autoplay; encrypted-media; picture-in-picture; clipboard-write";
    f.setAttribute("allowfullscreen", "");
    f.setAttribute("scrolling", "no");
    f.addEventListener("load", () => card.classList.add("carregado"));
    video.replaceWith(f);
  }, { once: true });
  midia.appendChild(video);
  card.classList.add("carregado");
  const fechar = document.createElement("button");
  fechar.className = "card__fechar";
  fechar.setAttribute("aria-label", "Fechar vídeo");
  fechar.textContent = "✕";
  fechar.addEventListener("click", (e) => { e.stopPropagation(); parar(card); });
  card.append(midia, fechar);
}
function parar(card) {
  card.classList.remove("tocando", "carregado");
  $(".card__midia", card)?.remove();
  $(".card__fechar", card)?.remove();
}

function mostrarInfo(instantaneo = false) {
  const v = car.lista[car.idx];
  if (!v) return;
  const els = $$(".palco__info > *");
  const preencher = () => {
    $("[data-titulo]").textContent = v.title;
    $("[data-funcoes]").innerHTML = v.roles.map((r) => `<li>${ROLE_LABELS[r] || r}</li>`).join("") +
      `<li class="info__ano">${v.format === "h" ? "Horizontal" : "Vertical"} · ${v.year}</li>`;
    $("[data-notas]").textContent = v.notes;
  };
  if (instantaneo) return preencher();
  gsap.timeline()
    .to(els, { opacity: 0, filter: "blur(6px)", y: -6, duration: 0.2, stagger: 0.02 })
    .add(preencher)
    .fromTo(els, { opacity: 0, filter: "blur(8px)", y: 10 }, { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.5, stagger: 0.04, ease: "expo.out" });
}

function definirIndice(i) {
  i = gsap.utils.clamp(0, car.lista.length - 1, i);
  if (i === car.idx) return;
  car.idx = i;
  posicionar();
  mostrarInfo();
}

// No computador o palco fica fixo e a rolagem da página passa os vídeos
function configurarFixacao() {
  if (car.gatilho) { car.gatilho.kill(); car.gatilho = null; }
  if (!ehDesktop() || car.lista.length < 2) return;
  car.gatilho = ScrollTrigger.create({
    trigger: ".palco", start: "top top",
    end: () => `+=${innerHeight * 0.45 * (car.lista.length - 1)}`,
    pin: true, anticipatePin: 1,
    onUpdate: (self) => definirIndice(Math.round(self.progress * (car.lista.length - 1))),
  });
  ScrollTrigger.refresh();
}

function irPara(i) {
  i = gsap.utils.clamp(0, car.lista.length - 1, i);
  const g = car.gatilho;
  if (g) rolarPara(g.start + (g.end - g.start) * (car.lista.length > 1 ? i / (car.lista.length - 1) : 0) + 1, 1);
  else definirIndice(i);
}

/* ------------------------------------------------------------------ */
/* 5. Abertura                                                         */
/* ------------------------------------------------------------------ */
function abertura() {
  const cont = { v: 0 };
  const d = reduzir ? 0.2 : 1.4;
  const cards = car.lista.map((v) => car.cards.get(v.id));
  gsap.timeline()
    .to(cont, { v: 100, duration: d, ease: "power2.inOut", onUpdate: () => ($("[data-contagem]").textContent = doisDig(Math.round(cont.v))) })
    .to(".loader", { opacity: 0, duration: 0.6, ease: "power2.out" })
    .set(".loader", { display: "none" })
    .add(() => document.body.classList.remove("carregando"))
    .from(".palco__brilho", { opacity: 0, scale: 0.6, duration: 1.6, ease: "expo.out" }, "<")
    .from(".palco__titulo .palavra", { y: 40, opacity: 0, filter: "blur(14px)", duration: 1.2, stagger: 0.12, ease: "expo.out", clearProps: "filter" }, "<.1")
    .from(cards, { yPercent: 30, opacity: 0, duration: 1.1, stagger: { each: 0.05, from: "center" }, ease: "expo.out" }, "<.3")
    .from(".palco__topo .pilula, .palco__sub, .palco__ao-vivo, .seta, .palco__info, .palco__controles, .nav", { opacity: 0, y: 12, duration: 0.7, stagger: 0.05 }, "<.4");
}

/* ------------------------------------------------------------------ */
/* 6. Efeitos de rolagem e mouse                                       */
/* ------------------------------------------------------------------ */
function efeitos() {
  // Paralaxe do palco com o mouse
  if (temMouse) {
    const tx = gsap.quickTo(".palco__titulo", "x", { duration: 1.2, ease: "power3" });
    const ty = gsap.quickTo(".palco__titulo", "y", { duration: 1.2, ease: "power3" });
    const bx = gsap.quickTo(".palco__brilho", "x", { duration: 1.6, ease: "power3" });
    $(".palco").addEventListener("pointermove", (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      tx(nx * -16); ty(ny * -8); bx(nx * 60);
    });
  }

  $$(".titulo-secao, .contato__grande").forEach((el) =>
    gsap.from(el, { filter: "blur(20px)", opacity: 0, y: 50, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%" } }));

  $$("[data-ate]").forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, { v: +el.dataset.ate, duration: 1.8, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%" },
      onUpdate: () => (el.textContent = Math.round(o.v) + el.dataset.sufixo) });
  });

  gsap.from(".servico", { x: -60, opacity: 0, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".servicos__lista", start: "top 80%" } });

  // Menu: destaca a seção visível
  const links = $$(".nav__links a");
  links.forEach((a) => {
    const sec = $(a.getAttribute("href"));
    if (!sec) return;
    ScrollTrigger.create({ trigger: sec, start: "top 50%", end: "bottom 50%",
      onToggle: (st) => st.isActive && links.forEach((x) => x.classList.toggle("ativo", x === a)) });
  });

  const trilho = $(".processo__trilho");
  if (ehDesktop()) {
    gsap.to(trilho, { x: () => -(trilho.scrollWidth - innerWidth), ease: "none",
      scrollTrigger: { trigger: ".processo", start: "top top", end: () => `+=${trilho.scrollWidth - innerWidth}`, scrub: 1, pin: true, invalidateOnRefresh: true } });
  } else {
    Object.assign(trilho.style, { width: "auto", overflowX: "auto", scrollSnapType: "x mandatory" });
  }
}

/* ------------------------------------------------------------------ */
/* 7. Títulos que se ajustam à largura da tela                         */
/* ------------------------------------------------------------------ */
// Se um título não couber na largura disponível (celular, fonte diferente),
// a fonte diminui até caber, sem cortar nenhuma letra.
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
montarCarrossel();
efeitos();
abertura();
caber();
document.fonts?.ready.then(() => { caber(); ScrollTrigger.refresh(); });

let eraDesktop = ehDesktop();
addEventListener("resize", () => {
  if (ehDesktop() !== eraDesktop) return location.reload();
  caber();
  posicionar(true);
});
