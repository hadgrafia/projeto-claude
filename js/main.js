// Interações do site: leque de celulares em 3D, carrossel com o vídeo dentro de um celular,
// letreiro do feed, animações dos serviços, mural de capas, aba de fotografia e rolagem suave.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { PROFILE, VIDEOS, ROLE_LABELS, SERVICES, FOTOS } from "./data.js";

gsap.registerPlugin(ScrollTrigger);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const ehDesktop = () => matchMedia("(min-width: 981px) and (hover: hover)").matches;
const ehCelular = () => innerWidth <= 760;
const temMouse = matchMedia("(hover: hover)").matches;
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
const doisDig = (n) => String(n).padStart(2, "0");

// Capas: embutidas (arquivo .html único), quadro escolhido do vídeo (assets/capas) ou capa do Instagram (assets/thumbs)
const capa = (v) => (window.CAPAS && window.CAPAS[v.id]) || (v.capa != null ? `assets/capas/${v.id}.jpg` : `assets/thumbs/${v.id}.jpg`);
// Imagens de apoio (vídeo do feed, color, fotografia) ficam em assets/capas
const imagem = (nome) => (window.CAPAS && window.CAPAS[nome]) || `assets/capas/${nome}.jpg`;
// Vídeos: no site vêm da pasta assets/videos; no arquivo único vêm da internet
const urlVideo = (id) => `${window.VIDEO_BASE || ""}assets/videos/${id}.mp4`;
const funcoesHTML = (v) => v.roles.map((r) => `<li>${ROLE_LABELS[r] || r}</li>`).join("") +
  `<li class="info__ano">${v.format === "h" ? "Horizontal" : "Vertical"} · ${v.year}</li>`;
const verticais = VIDEOS.filter((v) => v.format !== "h");

// Moldura de celular com o conteúdo informado na tela
const celularHTML = (tela, extra = "") => `<div class="celular ${extra}"><div class="celular__tela">
  <div class="celular__status"><span>9:41</span><i class="celular__ilha"></i><span class="celular__icones"><b></b><b></b><b></b></span></div>
  <div class="celular__midia">${tela}</div><div class="celular__home"><i></i></div></div></div>`;

/* ------------------------------------------------------------------ */
/* 1. Conteúdo                                                         */
/* ------------------------------------------------------------------ */
// Animação de cada serviço, na mesma ordem do data.js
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
  motion: () => `<div class="mg mg-motion"><span class="mg-motion__anel"></span>
      <div class="mg-motion__palavras"><span>Ritmo</span><span>impacto</span><span>Retenção</span></div>
      <div class="mg-motion__legenda"><i></i>Legenda animada</div></div>`,
  foto: () => `<div class="mg mg-foto" data-abrir-fotos role="button" aria-label="Abrir fotografia">
      <img src="${imagem("foto")}" alt="" />
      <div class="mg-foto__visor"><i></i><i></i><i></i><i></i><span class="mg-foto__foco"></span>
        <div class="mg-foto__dados"><span>ISO 400</span><span>f/1.8</span><span>1/125</span><span>RAW</span></div></div>
      <span class="mg-foto__flash"></span></div>`,
  set: () => `<div class="mg mg-luz"><svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <radialGradient id="g-facho" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(200 128) scale(170)"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <pattern id="g-grade" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,.05)"/></pattern>
      </defs>
      <rect width="400" height="250" fill="url(#g-grade)"/>
      <polygon class="facho" points="88,48 122,78 212,128 188,112" fill="url(#g-facho)" opacity=".9"/>
      <polygon class="facho facho--2" points="318,62 290,88 210,128 214,112" fill="url(#g-facho)" opacity=".45"/>
      <polygon class="facho facho--3" points="190,24 210,24 204,112 196,112" fill="url(#g-facho)" opacity=".6"/>
      <g fill="#fff"><rect x="70" y="34" width="44" height="22" rx="4" transform="rotate(38 92 45)"/><rect x="296" y="50" width="36" height="18" rx="4" transform="rotate(-40 314 59)" opacity=".7"/><rect x="186" y="12" width="28" height="12" rx="3" opacity=".85"/></g>
      <circle cx="200" cy="124" r="15" fill="#fff"/><circle cx="200" cy="124" r="24" fill="none" stroke="rgba(255,255,255,.35)" stroke-dasharray="3 4"/>
      <rect x="186" y="200" width="28" height="18" rx="3" fill="#bdbdb9"/><rect x="195" y="190" width="10" height="12" rx="2" fill="#8a8a87"/>
      <line x1="200" y1="188" x2="200" y2="146" stroke="rgba(255,255,255,.35)" stroke-dasharray="4 4"/>
      <g fill="#a3a3a0" font-size="11" font-family="Inter Tight, Arial"><text x="52" y="86">Luz principal</text><text x="300" y="96">Preenchimento</text><text x="222" y="22">Contraluz</text><text x="222" y="214">Câmera</text></g>
    </svg></div>`,
};

function preencherPerfil() {
  $$("[data-nome]").forEach((el) => (el.textContent = PROFILE.name));
  $("[data-ano]").textContent = new Date().getFullYear();
  $("[data-bio]").innerHTML = PROFILE.bio.map((p) => `<p>${p}</p>`).join("");
  $("[data-ferramentas]").innerHTML = PROFILE.tools.map((t) => `<li>${t}</li>`).join("");

  // Serviços na ordem do data.js, cada um com a sua animação
  $("[data-servicos]").innerHTML = SERVICES.map((s, i) => `
    <article class="servico${s.destaque ? " servico--destaque" : ""}">
      ${(VISUAIS[s.key] || (() => ""))()}
      <div class="servico__txt">
        <span class="servico__num">${doisDig(i + 1)}${s.destaque ? ' <span class="pilula">Foco principal</span>' : ""}</span>
        <h4>${s.title}</h4><p>${s.text}</p>
      </div>
    </article>`).join("");

  // Mural de capas penduradas
  const fios = [40, 110, 14, 80, 150, 30, 96, 20, 130, 60];
  $("[data-mural]").innerHTML = fios.map((f, i) => {
    const a = verticais[i % verticais.length], b = verticais[(i + 5) % verticais.length];
    return `<div class="coluna" style="--fio:${f}px;animation-delay:${-i * 0.7}s"><img src="${capa(a)}" alt="" loading="lazy" />${i % 3 !== 1 ? `<img src="${capa(b)}" alt="" loading="lazy" />` : ""}</div>`;
  }).join("");

  // Fotografia
  $("[data-fotos]").innerHTML = FOTOS.map((f, i) => `<figure class="foto" data-foto="${i}">
      <img src="${(window.FOTOS_EMB && window.FOTOS_EMB[f.arquivo]) || `assets/fotos/${f.arquivo}`}" alt="${f.titulo}" loading="lazy" />
      <figcaption><b>${f.titulo}</b><span>${f.bio || ""}</span></figcaption></figure>`).join("");
  $("[data-fotos-vazio]").hidden = FOTOS.length > 0;

  // Leque de celulares da abertura: o do meio toca trechos dos vídeos
  const lados = [verticais[2], verticais[0], null, verticais[1], verticais[8] || verticais[3]];
  $("[data-leque]").innerHTML = lados.map((v) => celularHTML(v ? `<img src="${capa(v)}" alt="" />` : `<video data-video-feed muted loop playsinline autoplay preload="auto"></video>`)).join("");

  $$("[data-email]").forEach((el) => (el.textContent = PROFILE.email));
  $$("[data-link-email]").forEach((el) => (el.href = `mailto:${PROFILE.email}`));
  $$("[data-wa-texto]").forEach((el) => (el.textContent = PROFILE.whatsappLabel || ""));
  const msg = encodeURIComponent("Oi, Giovanna! Vi seu portfólio e quero conversar sobre um projeto.");
  $$("[data-link-wa]").forEach((el) => (el.href = PROFILE.whatsapp ? `https://wa.me/${PROFILE.whatsapp}?text=${msg}` : `mailto:${PROFILE.email}`));
  $$("[data-link-insta]").forEach((el) => (PROFILE.instagram ? (el.href = PROFILE.instagram) : el.remove()));
  $$("[data-link-behance]").forEach((el) => (PROFILE.behance ? (el.href = PROFILE.behance) : el.remove()));

  // Vídeo curto com trechos dos Reels (usado nos celulares e na linha do tempo)
  $$("[data-video-feed]").forEach((v) => { v.poster = imagem("feed"); v.muted = true; });
}

// Carrega os vídeos do feed só quando aparecem na tela
function carregarVideosFeed() {
  $$("[data-video-feed]").forEach((v) => ScrollTrigger.create({ trigger: v, start: "top bottom+=200", once: true,
    onEnter: () => { v.src = urlVideo("feed"); v.play?.().catch(() => {}); } }));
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
  $$('a[href^="#"]:not([data-abrir-fotos])').forEach((a) =>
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
    const rot = e.target.closest("[data-cursor]");
    const link = e.target.closest("a, button, label, .card");
    cursor.classList.toggle("com-texto", !!rot && !link);
    cursor.classList.toggle("sobre-link", !!link && !rot);
    txt.textContent = rot ? rot.dataset.cursor : "";
    gsap.to(cursor, { opacity: 1, duration: 0.2 });
  });
  document.addEventListener("pointerout", (e) => { if (!e.relatedTarget) gsap.to(cursor, { opacity: 0, duration: 0.2 }); });
}

/* ------------------------------------------------------------------ */
/* 4. Trabalhos: o vídeo da frente toca dentro do celular              */
/* ------------------------------------------------------------------ */
// O carrossel começa por um vídeo vertical (o formato das redes sociais)
const ordemCarrossel = [verticais[0], ...VIDEOS.filter((v) => v !== verticais[0])];
const car = { lista: ordemCarrossel, idx: 0, cards: [], gatilho: null, arrastou: false, deitado: false, pw: 240, escala: 1 };

function montarCarrossel() {
  const trilho = $(".carrossel__trilho");
  car.lista.forEach((v, i) => {
    const card = document.createElement("article");
    card.className = `card ${v.format === "h" ? "card--h" : "card--v"}`;
    card.innerHTML = `<img src="${capa(v)}" alt="Capa: ${v.title}" draggable="false" />`;
    card.addEventListener("click", () => { if (!car.arrastou) irPara(i); });
    trilho.appendChild(card);
    car.cards.push(card);
  });
  gsap.set(".celular--palco", { xPercent: -50, yPercent: -50 });

  $("[data-ant]").addEventListener("click", () => irPara(car.idx - 1));
  $("[data-prox]").addEventListener("click", () => irPara(car.idx + 1));
  $("[data-assistir]").addEventListener("click", tocarComSom);
  $("[data-celular]").addEventListener("click", (e) => { if (!e.target.closest("video.tocando")) tocarComSom(); });
  addEventListener("keydown", (e) => {
    if (!$(".aba-fotos").hidden) return;
    const r = $(".palco").getBoundingClientRect();
    if (r.bottom < innerHeight * 0.4 || r.top > innerHeight * 0.6) return;
    if (e.key === "ArrowRight") { e.preventDefault(); irPara(car.idx + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); irPara(car.idx - 1); }
  });

  // Arrastar para os lados
  const area = $(".palco__meio");
  let x0 = 0, y0 = 0, arrastando = false;
  area.addEventListener("pointerdown", (e) => { if (e.target.closest("video.tocando, .seta")) return; arrastando = true; car.arrastou = false; x0 = e.clientX; y0 = e.clientY; });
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
    if (car.arrastou) irPara(car.idx - Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / 200)));
    setTimeout(() => (car.arrastou = false), 50);
  });

  medirPalco();
  atualizarCelular(true);
  posicionar(true);
  mostrarInfo(true);
}

// Tamanho do celular: no computador acompanha a altura livre; no celular, a largura da tela
function medirPalco() {
  const meio = $(".palco__meio");
  if (ehCelular()) car.pw = Math.min(230, innerWidth * 0.56);
  else car.pw = Math.max(90, Math.min(620, meio.clientHeight - 6, innerHeight * 0.68)) * 9 / 19.5;
  meio.style.setProperty("--pw", `${car.pw}px`);
  const ph = car.pw * 19.5 / 9;
  car.escala = car.deitado ? Math.min(1, (innerWidth - (ehCelular() ? 28 : 220)) / ph) : 1;
}

// Largura que o celular ocupa no carrossel (em pé ou deitado)
const larguraCelular = () => (car.deitado ? car.pw * 19.5 / 9 * car.escala : car.pw);

function posicionar(instantaneo = false) {
  const n = car.lista.length;
  const esc = (d) => (d === 0 ? 1 : Math.max(0.62, 0.9 - (Math.abs(d) - 1) * 0.08));
  const vao = ehCelular() ? 14 : 26;
  const larg = car.cards.map((c, i) => (i === car.idx ? larguraCelular() : c.offsetWidth));
  const xs = new Array(n).fill(0);
  for (let i = car.idx + 1; i < n; i++) { const d = i - car.idx; xs[i] = xs[i - 1] + (larg[i - 1] * esc(d - 1) + larg[i] * esc(d)) / 2 + vao; }
  for (let i = car.idx - 1; i >= 0; i--) { const d = i - car.idx; xs[i] = xs[i + 1] - (larg[i + 1] * esc(d + 1) + larg[i] * esc(d)) / 2 - vao; }
  car.cards.forEach((card, i) => {
    const d = i - car.idx, ad = Math.abs(d);
    gsap.to(card, {
      x: xs[i] - card.offsetWidth / 2, y: -card.offsetHeight / 2, scale: esc(d),
      opacity: d === 0 ? 0 : ad > 5 ? 0 : 1, filter: `brightness(${d === 0 ? 1 : 0.5})`,
      zIndex: 100 - ad, pointerEvents: d === 0 || ad > 5 ? "none" : "auto",
      duration: instantaneo ? 0 : 0.9, ease: "expo.out", overwrite: true,
    });
  });
  // No celular, a área acompanha o tamanho do aparelho (sem espaço sobrando)
  if (ehCelular()) {
    const alt = car.deitado ? car.pw * car.escala + 40 : car.pw * 19.5 / 9 + 20;
    gsap.to(".palco__meio", { height: alt, duration: instantaneo ? 0 : 0.6, ease: "expo.out" });
  }
}

// Coloca o vídeo da frente no celular (prévia sem som). Vídeo horizontal: o celular gira.
function atualizarCelular(instantaneo = false) {
  const v = car.lista[car.idx];
  const cel = $("[data-celular]");
  const midia = $("[data-celular-midia]");
  const deitar = v.format === "h";
  const trocar = () => {
    midia.innerHTML = `<img src="${capa(v)}" alt="" />`;
    const video = document.createElement("video");
    Object.assign(video, { src: urlVideo(v.id), muted: true, loop: true, playsInline: true, autoplay: true, preload: "auto" });
    video.setAttribute("playsinline", ""); video.setAttribute("muted", "");
    video.style.opacity = 0;
    video.addEventListener("playing", () => gsap.to(video, { opacity: 1, duration: 0.4 }), { once: true });
    midia.appendChild(video);
    video.play?.().catch(() => {});
  };
  const mudouFormato = deitar !== car.deitado;
  car.deitado = deitar;
  medirPalco();
  if (instantaneo || !mudouFormato) {
    cel.classList.toggle("celular--deitado", deitar);
    gsap.set(cel, { rotation: deitar ? -90 : 0, scale: car.escala });
    if (!instantaneo) gsap.fromTo(midia, { opacity: 0.2 }, { opacity: 1, duration: 0.4 });
    return trocar();
  }
  gsap.timeline()
    .to(midia, { opacity: 0, duration: 0.2 })
    .add(() => { cel.classList.toggle("celular--deitado", deitar); trocar(); })
    .to(cel, { rotation: deitar ? -90 : 0, scale: car.escala, duration: 0.8, ease: "expo.inOut" }, "<")
    .to(midia, { opacity: 1, duration: 0.3 }, "-=.25");
}

// Toca o vídeo da frente com som e controles, no formato original
function tocarComSom() {
  const video = $("[data-celular-midia] video");
  if (!video) return;
  video.classList.add("tocando");
  video.style.opacity = 1;
  Object.assign(video, { muted: false, loop: false, controls: true });
  video.removeAttribute("muted");
  video.currentTime = 0;
  video.play?.().catch(() => {});
  if (ehCelular()) rolarPara(Math.max(0, $(".palco__meio").getBoundingClientRect().top + scrollY - 70), 0.8);
}

function mostrarInfo(instantaneo = false) {
  const v = car.lista[car.idx];
  const els = $$(".palco__info > *");
  const preencher = () => {
    $("[data-titulo]").textContent = v.title;
    $("[data-funcoes]").innerHTML = funcoesHTML(v);
    $("[data-notas]").textContent = v.notes;
  };
  if (instantaneo) return preencher();
  gsap.timeline()
    .to(els, { opacity: 0, filter: "blur(6px)", y: -6, duration: 0.2, stagger: 0.02, overwrite: true })
    .add(preencher)
    .fromTo(els, { opacity: 0, filter: "blur(8px)", y: 10 }, { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.5, stagger: 0.04, ease: "expo.out" });
}

function definirIndice(i) {
  i = gsap.utils.clamp(0, car.lista.length - 1, i);
  if (i === car.idx) return;
  car.idx = i;
  atualizarCelular();
  posicionar();
  mostrarInfo();
}

// No computador o palco fica fixo e a rolagem da página passa os vídeos
function configurarFixacao() {
  if (!ehDesktop()) return;
  const n = car.lista.length;
  car.gatilho = ScrollTrigger.create({
    trigger: ".palco", start: "top top",
    end: () => `+=${innerHeight * 0.45 * (n - 1)}`,
    pin: true, anticipatePin: 1,
    onUpdate: (self) => definirIndice(Math.round(self.progress * (n - 1))),
  });
}

function irPara(i) {
  const n = car.lista.length;
  i = gsap.utils.clamp(0, n - 1, i);
  const g = car.gatilho;
  if (g) rolarPara(g.start + (g.end - g.start) * (n > 1 ? i / (n - 1) : 0) + 1, 1);
  else definirIndice(i);
}

/* ------------------------------------------------------------------ */
/* 5. Aba de fotografia                                                */
/* ------------------------------------------------------------------ */
function iniciarFotos() {
  const aba = $(".aba-fotos");
  const abrir = (e) => {
    e?.preventDefault();
    aba.hidden = false;
    aba.scrollTop = 0;
    document.body.classList.add("travado");
    lenis?.stop();
    history.replaceState(null, "", "#fotografia");
    gsap.fromTo(aba, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" });
    gsap.from($$(".foto", aba), { y: 50, opacity: 0, stagger: 0.06, duration: 0.8, ease: "expo.out", delay: 0.15 });
  };
  const fechar = (e) => {
    e?.preventDefault();
    gsap.to(aba, { opacity: 0, y: 20, duration: 0.3, onComplete: () => {
      aba.hidden = true;
      document.body.classList.remove("travado");
      lenis?.start();
      history.replaceState(null, "", location.pathname + location.search);
    } });
  };
  document.addEventListener("click", (e) => { if (e.target.closest("[data-abrir-fotos]")) abrir(e); });
  $$("[data-fechar-fotos]").forEach((b) => b.addEventListener("click", fechar));

  // Foto ampliada com a bio
  const zoom = $("[data-foto-zoom]");
  $("[data-fotos]").addEventListener("click", (e) => {
    const f = e.target.closest("[data-foto]");
    if (!f) return;
    const dado = FOTOS[+f.dataset.foto];
    $("img", zoom).src = $("img", f).src;
    $("figcaption b", zoom).textContent = dado.titulo;
    $("figcaption span", zoom).textContent = dado.bio || "";
    zoom.hidden = false;
    gsap.fromTo($("figure", zoom), { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "expo.out" });
  });
  zoom.addEventListener("click", () => (zoom.hidden = true));
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!zoom.hidden) zoom.hidden = true;
    else if (!aba.hidden) fechar();
  });
  if (location.hash === "#fotografia") abrir();
}

/* ------------------------------------------------------------------ */
/* 6. Abertura                                                         */
/* ------------------------------------------------------------------ */
// Separa o texto em palavras (mantendo o itálico) para animar uma a uma
function separarPalavras(el) {
  [...el.childNodes].forEach((no) => {
    if (no.nodeType === 3) {
      const pai = no.parentNode;
      no.textContent.split(/(\s+)/).forEach((p) => {
        if (!p) return;
        if (/^\s+$/.test(p)) pai.insertBefore(document.createTextNode(" "), no);
        else { const s = document.createElement("span"); s.className = "palavra"; s.textContent = p; pai.insertBefore(s, no); }
      });
      no.remove();
    } else if (no.nodeType === 1) separarPalavras(no);
  });
  return $$(".palavra", el);
}

// Posição de cada celular do leque (d = distância do meio)
function posLeque(d) {
  const cel = $(".leque .celular");
  const pw = cel ? cel.offsetWidth : 200;
  const passo = ehCelular() ? pw * 0.62 : pw * 0.92;
  return { x: d * passo, y: Math.abs(d) * pw * 0.16, rotationY: -d * 16, rotationZ: d * 5, z: -Math.abs(d) * 90, scale: 1 - Math.abs(d) * 0.07 };
}

function abertura() {
  const palavras = separarPalavras($(".heroi__titulo"));
  const cels = $$(".leque .celular");
  const cont = { v: 0 };
  const d = reduzir ? 0.2 : 1.2;
  cels.forEach((c, i) => gsap.set(c, { ...posLeque(i - 2), zIndex: 10 - Math.abs(i - 2) }));
  gsap.timeline()
    .to(cont, { v: 100, duration: d, ease: "power2.inOut", onUpdate: () => ($("[data-contagem]").textContent = doisDig(Math.round(cont.v))) })
    .to(".loader", { opacity: 0, duration: 0.5, ease: "power2.out" })
    .set(".loader", { display: "none" })
    .add(() => document.body.classList.remove("carregando"))
    .from(".heroi__brilho", { opacity: 0, scale: 0.7, duration: 1.6, ease: "expo.out" }, "<")
    .from(".heroi .pilula", { opacity: 0, y: 14, duration: 0.6 }, "<.1")
    .from(palavras, { yPercent: 50, opacity: 0, filter: "blur(14px)", duration: 1, stagger: 0.05, ease: "expo.out", clearProps: "filter" }, "<.1")
    .from(".heroi__sub, .heroi__botoes, .nav", { opacity: 0, y: 16, duration: 0.8, stagger: 0.08, ease: "expo.out" }, "<.3")
    // Os celulares sobem empilhados e se abrem em leque
    .from(cels, { x: 0, y: 260, rotationY: 0, rotationZ: 0, z: 0, scale: 0.9, opacity: 0, duration: 1.4, ease: "expo.out", stagger: { each: 0.08, from: "center" } }, "<.1");
}

/* ------------------------------------------------------------------ */
/* 7. Efeitos de rolagem e mouse                                       */
/* ------------------------------------------------------------------ */
function efeitos() {
  // Leque: inclina com o mouse e se abre mais ao rolar
  if (temMouse) {
    const ry = gsap.quickTo(".leque", "rotationY", { duration: 1.2, ease: "power3" });
    const rx = gsap.quickTo(".leque", "rotationX", { duration: 1.2, ease: "power3" });
    $(".heroi").addEventListener("pointermove", (e) => { ry((e.clientX / innerWidth - 0.5) * 10); rx((0.5 - e.clientY / innerHeight) * 6); });
  }
  gsap.to(".leque", { y: -60, scale: 1.08, ease: "none", scrollTrigger: { trigger: ".heroi", start: "top top", end: "bottom top", scrub: true } });

  // Feed: letreiro gigante corre atrás do celular e acelera com a rolagem
  $$("[data-letreiro]").forEach((linha) => {
    const dir = +linha.dataset.letreiro;
    const tw = gsap.fromTo(linha, { xPercent: dir > 0 ? 0 : -50 }, { xPercent: dir > 0 ? -50 : 0, duration: 28, ease: "none", repeat: -1 });
    ScrollTrigger.create({ trigger: ".feed", start: "top bottom", end: "bottom top",
      onUpdate: (st) => gsap.to(tw, { timeScale: 1 + Math.min(6, Math.abs(st.getVelocity()) / 300), duration: 0.2, overwrite: true, onComplete: () => gsap.to(tw, { timeScale: 1, duration: 1 }) }) });
  });
  gsap.fromTo(".celular--feed", { rotation: -10, y: 80 }, { rotation: 6, y: -60, ease: "none", scrollTrigger: { trigger: ".feed", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.from(".feed__notas li", { opacity: 0, scale: 0.6, stagger: 0.12, duration: 0.8, ease: "back.out(2)", scrollTrigger: { trigger: ".feed", start: "top 60%" } });

  // Títulos das seções: palavras entram desfocadas
  // (o título da aba de fotografia fica de fora: escondido, o GSAP o tira do lugar para medir e embaralha os espaços)
  $$(".titulo-secao, .palco__titulo").filter((el) => !el.closest(".aba-fotos")).forEach((el) =>
    gsap.from(separarPalavras(el), { yPercent: 60, opacity: 0, filter: "blur(12px)", duration: 1, stagger: 0.06, ease: "expo.out", clearProps: "filter",
      scrollTrigger: { trigger: el, start: "top 88%" } }));
  gsap.from(".contato__grande", { filter: "blur(20px)", opacity: 0, y: 50, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: ".contato__grande", start: "top 85%" } });

  // Serviços e mural
  gsap.from(".servico", { y: 70, opacity: 0, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".servicos__grade", start: "top 85%" } });
  gsap.from(".coluna", { y: -160, opacity: 0, stagger: { each: 0.05, from: "center" }, duration: 1.4, ease: "elastic.out(1, .6)", scrollTrigger: { trigger: ".mural", start: "top 80%" } });

  // Relógio da linha do tempo (serviço de edição)
  const tc = $("[data-timecode]");
  if (tc) {
    const t0 = performance.now();
    gsap.ticker.add(() => {
      const s = ((performance.now() - t0) / 1000) % 7, f = Math.floor((s % 1) * 30);
      tc.textContent = `00:00:${doisDig(Math.floor(s))}:${doisDig(f)}`;
    });
  }

  // Menu: destaca a seção visível
  const links = $$(".nav__links a:not([data-abrir-fotos])");
  links.forEach((a) => {
    const sec = $(a.getAttribute("href"));
    if (!sec) return;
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
/* 8. Títulos que se ajustam à largura da tela                         */
/* ------------------------------------------------------------------ */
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
configurarFixacao();
iniciarFotos();
abertura();
efeitos();
carregarVideosFeed();
caber();
document.fonts?.ready.then(() => { caber(); ScrollTrigger.refresh(); });

let eraDesktop = ehDesktop(), larguraAntes = innerWidth;
addEventListener("resize", () => {
  if (ehDesktop() !== eraDesktop) return location.reload();
  if (innerWidth === larguraAntes && ehCelular()) return; // barra do navegador do celular muda só a altura
  larguraAntes = innerWidth;
  caber();
  medirPalco();
  gsap.set("[data-celular]", { scale: car.escala });
  posicionar(true);
  $$(".leque .celular").forEach((c, i) => gsap.set(c, posLeque(i - 2)));
});
