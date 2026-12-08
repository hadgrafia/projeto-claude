import { PROFILE, VIDEOS, ROLE_LABELS, SERVICES } from "./data.js";
import { initHero3D } from "./hero3d.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger);

const isDesktop = () => matchMedia("(min-width: 981px) and (hover: hover)").matches;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pad = (n) => String(n).padStart(2, "0");

/* ------------------------------------------------------------------ */
/* 1. Fill in content                                                  */
/* ------------------------------------------------------------------ */
function fillProfile() {
  document.title = `${PROFILE.name} — ${PROFILE.role}`;
  const initials = PROFILE.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  $$("[data-name-short]").forEach((el) => (el.textContent = initials));
  $$("[data-name]").forEach((el) => (el.textContent = PROFILE.name));
  $$("[data-role]").forEach((el) => (el.textContent = PROFILE.role));
  $$("[data-city]").forEach((el) => (el.textContent = PROFILE.city));
  $("[data-tagline]").textContent = PROFILE.tagline;
  $("[data-year]").textContent = new Date().getFullYear();

  $("[data-bio]").innerHTML = PROFILE.bio.map((p) => `<p>${p}</p>`).join("");
  $("[data-tools]").innerHTML = PROFILE.tools.map((t) => `<li>${t}</li>`).join("");
  $("[data-stats]").innerHTML = PROFILE.stats
    .map((s) => `<div class="stat"><b data-to="${s.value}" data-suffix="${s.suffix}">0${s.suffix}</b><span>${s.label}</span></div>`)
    .join("");

  // Big "about" sentence, word by word (scroll reveal)
  const big = `Eu não só edito. Eu monto a luz, preparo o estúdio e entrego o vídeo pronto para prender a atenção do primeiro ao último frame.`;
  const redWords = new Set(["luz,", "estúdio", "atenção"]);
  $("[data-reveal-text]").innerHTML = big
    .split(" ")
    .map((w) => `<span class="w${redWords.has(w) ? " red" : ""}">${w}</span>`)
    .join(" ");

  $("[data-services]").innerHTML = SERVICES.map(
    (s, i) => `<li class="service"><span>${pad(i + 1)}</span><h4>${s.title}</h4><p>${s.text}</p></li>`
  ).join("");

  $$("[data-email]").forEach((el) => (el.textContent = PROFILE.email));
  $$("[data-email-link]").forEach((el) => (el.href = `mailto:${PROFILE.email}`));
  $$("[data-insta-link]").forEach((el) => (el.href = PROFILE.instagram));
  $$("[data-wa-link]").forEach((el) => {
    if (PROFILE.whatsapp) el.href = `https://wa.me/${PROFILE.whatsapp}`;
    else el.remove();
  });
}

/* ------------------------------------------------------------------ */
/* 2. Smooth scroll (Lenis) + GSAP                                     */
/* ------------------------------------------------------------------ */
let lenis = null;
function initSmoothScroll() {
  if (reduceMotion || !window.Lenis) return;
  lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const target = a.getAttribute("href");
      if (target.length < 2 && target !== "#") return;
      e.preventDefault();
      lenis.scrollTo(target === "#top" ? 0 : target, { duration: 1.4 });
    })
  );
}
const scrollToY = (y, immediate = false) =>
  lenis ? lenis.scrollTo(y, { duration: immediate ? 0 : 1.1, immediate }) : scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });

/* ------------------------------------------------------------------ */
/* 3. Cursor + magnetic buttons                                        */
/* ------------------------------------------------------------------ */
function initCursor() {
  const cursor = $(".cursor");
  const label = $(".cursor__label");
  if (!matchMedia("(hover: hover)").matches) return;
  const xTo = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
  const yTo = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });
  addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); });

  document.addEventListener("pointerover", (e) => {
    const lab = e.target.closest("[data-cursor]");
    const hov = e.target.closest("a, button, .filter, .thumb, label");
    cursor.classList.toggle("is-label", !!lab && !hov);
    cursor.classList.toggle("is-hover", !!hov);
    label.textContent = lab ? lab.dataset.cursor : "";
  });
  // Hide over the iframe (the cursor can't follow inside it)
  document.addEventListener("pointerout", (e) => { if (!e.relatedTarget) gsap.to(cursor, { opacity: 0, duration: .2 }); });
  document.addEventListener("pointerover", () => gsap.to(cursor, { opacity: 1, duration: .2 }));

  $$("[data-magnetic]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4, ease: "power3" });
    });
    el.addEventListener("pointerleave", () => gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, .4)" }));
  });
}

/* ------------------------------------------------------------------ */
/* 4. Timecode in the header (scroll = timeline)                       */
/* ------------------------------------------------------------------ */
function initTimecode() {
  const el = $("[data-timecode]");
  const start = performance.now();
  const loop = () => {
    const f = Math.floor((performance.now() - start) / (1000 / 24));
    const ff = f % 24, s = Math.floor(f / 24) % 60, m = Math.floor(f / 1440) % 60, h = Math.floor(f / 86400);
    el.textContent = `${pad(h)}:${pad(m)}:${pad(s)}:${pad(ff)}`;
    requestAnimationFrame(loop);
  };
  loop();
}

/* ------------------------------------------------------------------ */
/* 5. Preloader + hero intro                                           */
/* ------------------------------------------------------------------ */
function splitChars(el) {
  const text = el.textContent;
  el.innerHTML = [...text].map((c) => (c === " " ? " " : `<span class="char">${c}</span>`)).join("");
  return $$(".char", el);
}

function intro() {
  const chars = $$("[data-split]").flatMap(splitChars);
  const counter = { v: 0 };
  const tl = gsap.timeline();
  tl.to(counter, {
    v: 100, duration: reduceMotion ? 0.2 : 1.6, ease: "power2.inOut",
    onUpdate: () => { $("[data-count]").textContent = pad(Math.round(counter.v)); },
  })
    .to(".loader__bar i", { width: "100%", duration: reduceMotion ? 0.2 : 1.6, ease: "power2.inOut" }, 0)
    .to(".loader", { yPercent: -100, duration: 0.9, ease: "expo.inOut" })
    .add(() => document.body.classList.remove("is-loading"))
    .from(chars, { yPercent: 110, rotateX: -80, opacity: 0, stagger: 0.03, duration: 1, ease: "expo.out" }, "-=.35")
    .from(".hero__meta, .hero__bottom > *, .nav", { y: 20, opacity: 0, stagger: 0.08, duration: 0.8, ease: "power3.out" }, "-=.7");
}

/* ------------------------------------------------------------------ */
/* 6. Video stack (main piece)                                         */
/* ------------------------------------------------------------------ */
const stack = {
  all: VIDEOS.map((v, i) => ({ ...v, n: i + 1 })),
  list: [],
  idx: 0,
  cards: new Map(),
  trigger: null,
  autoTimer: null,
  AUTO_MS: 30000,
};

function embedURL(id) {
  return `https://www.instagram.com/reel/${id}/embed/`;
}

function buildStack() {
  const wrap = $(".stack__cards");
  wrap.innerHTML = "";
  stack.all.forEach((v) => {
    const card = document.createElement("article");
    card.className = v.format === "h" ? "card card--h" : "card";
    card.innerHTML = `
      <div class="card__poster">
        <div class="card__num">${pad(v.n)}</div>
        <div class="card__play">▶</div>
        <div class="card__ptitle">${v.title}<small>${v.client} · ${v.year}</small></div>
      </div>
      <span class="card__tag">${pad(v.n)} · carregando</span>`;
    card.addEventListener("click", () => {
      const i = stack.list.findIndex((x) => x.id === v.id);
      if (i !== -1 && i !== stack.idx) goTo(i);
    });
    wrap.appendChild(card);
    stack.cards.set(v.id, card);
  });

  // Filters
  const used = [...new Set(stack.all.flatMap((v) => v.roles))];
  const filters = $(".filters");
  filters.innerHTML =
    `<button class="filter is-active" data-filter="all">Todos</button>` +
    used.map((r) => `<button class="filter" data-filter="${r}">${ROLE_LABELS[r] || r}</button>`).join("");
  filters.addEventListener("click", (e) => {
    const b = e.target.closest(".filter");
    if (!b) return;
    $$(".filter", filters).forEach((x) => x.classList.toggle("is-active", x === b));
    applyFilter(b.dataset.filter);
  });

  // Number buttons
  const thumbs = $(".thumbs");
  thumbs.innerHTML = stack.all.map((v) => `<button class="thumb" role="tab" data-id="${v.id}">${pad(v.n)}</button>`).join("");
  thumbs.addEventListener("click", (e) => {
    const b = e.target.closest(".thumb");
    if (!b) return;
    const i = stack.list.findIndex((x) => x.id === b.dataset.id);
    if (i !== -1) goTo(i);
  });

  $("[data-prev]").addEventListener("click", () => goTo(stack.idx - 1));
  $("[data-next]").addEventListener("click", () => goTo(stack.idx + 1));

  // Keyboard (when the section is on screen)
  addEventListener("keydown", (e) => {
    const r = $("#trabalhos").getBoundingClientRect();
    if (r.top > innerHeight * 0.5 || r.bottom < innerHeight * 0.5) return;
    if (["ArrowDown", "ArrowRight"].includes(e.key)) { e.preventDefault(); goTo(stack.idx + 1); }
    if (["ArrowUp", "ArrowLeft"].includes(e.key)) { e.preventDefault(); goTo(stack.idx - 1); }
  });

  // Swipe/drag over the cards (outside the active video's iframe)
  let startX = 0, startY = 0, dragging = false;
  const st = $(".stack");
  st.addEventListener("pointerdown", (e) => { dragging = true; startX = e.clientX; startY = e.clientY; });
  addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(d) > 50) goTo(stack.idx + (d < 0 ? 1 : -1));
  });

  // Auto mode
  $("[data-auto]").addEventListener("change", (e) => {
    clearInterval(stack.autoTimer);
    if (e.target.checked) stack.autoTimer = setInterval(() => goTo((stack.idx + 1) % stack.list.length), stack.AUTO_MS);
  });

  applyFilter("all");
}

function applyFilter(role) {
  stack.list = role === "all" ? stack.all : stack.all.filter((v) => v.roles.includes(role));
  stack.idx = 0;
  $$(".thumb").forEach((t) => t.classList.toggle("is-hidden", !stack.list.some((v) => v.id === t.dataset.id)));
  $("[data-total]").textContent = pad(stack.list.length);
  setupScrollPin();
  layout(true);
  renderNotes(true);
}

// Card positions in 3D space relative to the active video
function layout(instant = false) {
  const activeIds = new Set();
  stack.all.forEach((v) => {
    const card = stack.cards.get(v.id);
    const i = stack.list.findIndex((x) => x.id === v.id);
    let props;
    if (i === -1) {
      props = { opacity: 0, y: 0, z: -600, scale: 0.6, rotateX: 0, filter: "brightness(.3)", zIndex: 0, pointerEvents: "none" };
    } else {
      const d = i - stack.idx;
      if (d < 0) {
        // already watched: drops out toward the camera
        props = { y: "115%", z: 120, rotateX: -28, rotateZ: d % 2 ? -6 : 6, scale: 1.05, opacity: 0, filter: "brightness(1)", zIndex: 100 + d, pointerEvents: "none" };
      } else if (d === 0) {
        props = { y: 0, z: 0, rotateX: 0, rotateZ: 0, scale: 1, opacity: 1, filter: "brightness(1)", zIndex: 100, pointerEvents: "auto" };
      } else {
        const k = Math.min(d, 5);
        props = {
          y: -k * 20, z: -k * 80, rotateX: 6 + k * 2, rotateZ: 0, scale: 1 - k * 0.04,
          opacity: d > 4 ? 0 : 1 - k * 0.12, filter: `brightness(${1 - k * 0.16})`, zIndex: 100 - d, pointerEvents: d > 4 ? "none" : "auto",
        };
      }
      if (d === 0 || d === 1) activeIds.add(v.id);
    }
    gsap.to(card, { ...props, duration: instant ? 0 : 1.05, ease: "expo.out", overwrite: true });
    card.classList.toggle("is-active", i !== -1 && i === stack.idx);
  });

  // Load the active video's iframe (and pre-load the next); remove the others = stops the audio
  stack.all.forEach((v) => {
    const card = stack.cards.get(v.id);
    const frame = $(".card__media", card);
    if (activeIds.has(v.id) && !frame) {
      const f = document.createElement("iframe");
      f.src = embedURL(v.id);
      f.title = `Vídeo: ${v.title}`;
      f.loading = "lazy";
      f.allow = "autoplay; encrypted-media; picture-in-picture; clipboard-write";
      f.setAttribute("allowfullscreen", "");
      f.setAttribute("scrolling", "no");
      f.addEventListener("load", () => card.classList.add("is-loaded"));
      const media = document.createElement("div");
      media.className = "card__media";
      media.appendChild(f);
      card.appendChild(media);
    } else if (!activeIds.has(v.id) && frame) {
      card.classList.remove("is-loaded");
      setTimeout(() => { if (!stack.list[stack.idx] || stack.list[stack.idx].id !== v.id) frame.remove(); }, 400);
    }
  });

  // Progress and numbers
  const p = stack.list.length > 1 ? (stack.idx / (stack.list.length - 1)) * 100 : 100;
  $("[data-progress]").style.height = `${p}%`;
  $(".progress").style.setProperty("--p", `${p}%`);
  const cur = stack.list[stack.idx];
  $$(".thumb").forEach((t) => t.classList.toggle("is-active", cur && t.dataset.id === cur.id));
}

function renderNotes(instant = false) {
  const v = stack.list[stack.idx];
  if (!v) return;
  const els = $$(".notes > *");
  const fill = () => {
    $("[data-cur]").textContent = pad(stack.idx + 1);
    $("[data-title]").textContent = v.title;
    $("[data-client]").textContent = `${v.client} · ${v.year}`;
    $("[data-roles]").innerHTML = v.roles.map((r) => `<li>${ROLE_LABELS[r] || r}</li>`).join("");
    $("[data-notes]").textContent = v.notes;
    $("[data-link]").href = `https://www.instagram.com/reel/${v.id}/`;
  };
  if (instant) return fill();
  gsap.timeline()
    .to(els, { y: -16, opacity: 0, duration: 0.25, stagger: 0.03, ease: "power2.in" })
    .add(fill)
    .fromTo(els, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: "expo.out" });
}

let lastIdx = 0;
function setIndex(i) {
  i = Math.max(0, Math.min(stack.list.length - 1, i));
  if (i === stack.idx && i === lastIdx) return;
  stack.idx = i;
  lastIdx = i;
  layout();
  renderNotes();
}

// Desktop: the section is pinned and scrolling the page advances the videos.
// Mobile: no pinning (touch on the video belongs to Instagram); buttons and swipe.
function setupScrollPin() {
  if (stack.trigger) { stack.trigger.kill(); stack.trigger = null; }
  if (!isDesktop() || stack.list.length < 2) return;
  const per = 0.6; // fraction of the viewport per video
  stack.trigger = ScrollTrigger.create({
    trigger: "#trabalhos",
    start: "top top",
    end: () => `+=${innerHeight * per * (stack.list.length - 1)}`,
    pin: true,
    anticipatePin: 1,
    onUpdate: (self) => setIndex(Math.round(self.progress * (stack.list.length - 1))),
  });
  ScrollTrigger.refresh();
}

function goTo(i) {
  i = Math.max(0, Math.min(stack.list.length - 1, i));
  if (stack.trigger) {
    const t = stack.trigger;
    const y = t.start + (t.end - t.start) * (stack.list.length > 1 ? i / (stack.list.length - 1) : 0);
    scrollToY(y + 1);
  } else {
    setIndex(i);
  }
}

/* ------------------------------------------------------------------ */
/* 7. Scroll animations for the other sections                         */
/* ------------------------------------------------------------------ */
function initScrollFX(hero) {
  // Hero: the 3D camera moves forward and the title moves away
  ScrollTrigger.create({
    trigger: ".hero", start: "top top", end: "bottom top", scrub: true,
    onUpdate: (s) => hero.setScroll(s.progress),
  });
  gsap.to(".hero__title", { yPercent: 30, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // Section titles
  $$(".section-title").forEach((el) =>
    gsap.from(el, { y: 80, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%" } })
  );

  // Word-by-word "about" text
  gsap.to(".about__big .w", {
    opacity: 1, stagger: 0.1, ease: "none",
    scrollTrigger: { trigger: ".about__big", start: "top 80%", end: "bottom 45%", scrub: true },
  });

  // Counters
  $$("[data-to]").forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, {
      v: +el.dataset.to, duration: 1.8, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%" },
      onUpdate: () => (el.textContent = Math.round(o.v) + el.dataset.suffix),
    });
  });

  // Services sliding in
  gsap.from(".service", { x: -60, opacity: 0, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".services__list", start: "top 80%" } });

  // Process: horizontal scroll (desktop)
  const track = $(".process__track");
  if (isDesktop()) {
    gsap.to(track, {
      x: () => -(track.scrollWidth - innerWidth),
      ease: "none",
      scrollTrigger: { trigger: ".process", start: "top top", end: () => `+=${track.scrollWidth - innerWidth}`, scrub: 1, pin: true, invalidateOnRefresh: true },
    });
  } else {
    track.style.width = "auto";
    track.style.overflowX = "auto";
    track.style.scrollSnapType = "x mandatory";
  }

  // Contact
  gsap.from(".contact__row", { yPercent: 100, opacity: 0, stagger: 0.12, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".contact", start: "top 70%" } });

  // 3D tilt on the stack following the mouse
  const st = $(".stack");
  if (matchMedia("(hover: hover)").matches) {
    const rx = gsap.quickTo(".stack__cards", "rotationX", { duration: 0.8, ease: "power3" });
    const ry = gsap.quickTo(".stack__cards", "rotationY", { duration: 0.8, ease: "power3" });
    $("#trabalhos").addEventListener("pointermove", (e) => {
      const r = st.getBoundingClientRect();
      ry(((e.clientX - (r.left + r.width / 2)) / innerWidth) * 14);
      rx((-(e.clientY - (r.top + r.height / 2)) / innerHeight) * 8);
    });
  }
}

/* ------------------------------------------------------------------ */
fillProfile();
initSmoothScroll();
initCursor();
initTimecode();
const hero = initHero3D($(".hero__gl"));
buildStack();
initScrollFX(hero);
intro();

let wasDesktop = isDesktop();
addEventListener("resize", () => {
  if (isDesktop() !== wasDesktop) location.reload();
});
