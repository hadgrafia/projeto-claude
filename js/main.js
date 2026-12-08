import { PROFILE, VIDEOS, ROLE_LABELS, SERVICES } from "./data.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger);

const isDesktop = () => matchMedia("(min-width: 981px) and (hover: hover)").matches;
const isSmall = () => matchMedia("(max-width: 820px)").matches;
const canHover = matchMedia("(hover: hover)").matches;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pad = (n) => String(n).padStart(2, "0");
const thumbSrc = (id) => `assets/thumbs/${id}.jpg`;

/* ------------------------------------------------------------------ */
/* 1. Content                                                          */
/* ------------------------------------------------------------------ */
function fillProfile() {
  $$("[data-name]").forEach((el) => (el.textContent = PROFILE.name));
  $("[data-year]").textContent = new Date().getFullYear();
  $("[data-bio]").innerHTML = PROFILE.bio.map((p) => `<p>${p}</p>`).join("");
  $("[data-tools]").innerHTML = PROFILE.tools.map((t) => `<li>${t}</li>`).join("");
  $("[data-stats]").innerHTML = PROFILE.stats
    .map((s) => `<div class="stat"><b data-to="${s.value}" data-suffix="${s.suffix}">0${s.suffix}</b><span>${s.label}</span></div>`)
    .join("");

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
  $$("[data-wa-label]").forEach((el) => (el.textContent = PROFILE.whatsappLabel || ""));
  $$("[data-wa-link]").forEach((el) => {
    if (PROFILE.whatsapp) el.href = `https://wa.me/${PROFILE.whatsapp}?text=${encodeURIComponent("Oi, Giovanna! Vi seu portfólio e quero conversar sobre um projeto.")}`;
    else if (el.classList.contains("contact__big")) el.href = `mailto:${PROFILE.email}`;
    else el.remove();
  });
  $$("[data-insta-link]").forEach((el) => (PROFILE.instagram ? (el.href = PROFILE.instagram) : el.remove()));
}

/* ------------------------------------------------------------------ */
/* 2. Smooth scroll                                                    */
/* ------------------------------------------------------------------ */
let lenis = null;
function initSmoothScroll() {
  if (!reduceMotion && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const target = a.getAttribute("href");
      e.preventDefault();
      scrollToTarget(target === "#top" ? 0 : target);
    })
  );
  const nav = $(".nav");
  addEventListener("scroll", () => nav.classList.toggle("is-scrolled", scrollY > innerHeight * 0.6), { passive: true });
}
const scrollToTarget = (t, duration = 1.4) =>
  lenis ? lenis.scrollTo(t, { duration }) : (typeof t === "number" ? scrollTo({ top: t, behavior: "smooth" }) : $(t).scrollIntoView({ behavior: "smooth" }));

/* ------------------------------------------------------------------ */
/* 3. Cursor + magnetic buttons                                        */
/* ------------------------------------------------------------------ */
function initCursor() {
  if (!canHover) return;
  const cursor = $(".cursor");
  const label = $(".cursor__label");
  const xTo = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
  const yTo = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });
  addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); });
  document.addEventListener("pointerover", (e) => {
    const lab = e.target.closest("[data-cursor]");
    const hov = e.target.closest("a, button, .filter, .thumb, label, .icon");
    cursor.classList.toggle("is-label", !!lab && !hov);
    cursor.classList.toggle("is-hover", !!hov);
    label.textContent = lab ? lab.dataset.cursor : "";
    gsap.to(cursor, { opacity: 1, duration: 0.2 });
  });
  document.addEventListener("pointerout", (e) => { if (!e.relatedTarget) gsap.to(cursor, { opacity: 0, duration: 0.2 }); });

  $$("[data-magnetic]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4, ease: "power3" });
    });
    el.addEventListener("pointerleave", () => gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, .4)" }));
  });
}

function initTimecode() {
  const el = $("[data-timecode]");
  const start = performance.now();
  const loop = () => {
    const f = Math.floor((performance.now() - start) / (1000 / 24));
    el.textContent = `${pad(Math.floor(f / 86400))}:${pad(Math.floor(f / 1440) % 60)}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`;
    requestAnimationFrame(loop);
  };
  loop();
}

/* ------------------------------------------------------------------ */
/* 4. COVER: red type + blurred portrait + video icons                 */
/* ------------------------------------------------------------------ */
// Positions in % of the cover (x, y): scattered like desktop icons
const ICON_POS_DESK = [
  [66, 12], [76, 8], [86, 13], [94, 7], [71, 27], [82, 25], [92, 29],
  [67, 45], [77, 41], [88, 46], [95, 57], [72, 62], [84, 63], [93, 76],
];
const ICON_POS_MOB = [
  [3, 46], [24, 44], [45, 47], [6, 58], [27, 57], [48, 60], [3, 70],
  [25, 69], [46, 72], [70, 75], [6, 83], [27, 82], [48, 85], [72, 87],
];

function buildIcons() {
  const wrap = $(".hero__icons");
  const pos = isSmall() ? ICON_POS_MOB : ICON_POS_DESK;
  VIDEOS.forEach((v, i) => {
    const el = document.createElement("button");
    el.className = `icon${v.format === "h" ? " icon--h" : ""}`;
    el.style.left = `${pos[i % pos.length][0]}%`;
    el.style.top = `${pos[i % pos.length][1]}%`;
    el.setAttribute("aria-label", `Assistir: ${v.title}`);
    el.innerHTML = `<img class="icon__img" src="${thumbSrc(v.id)}" alt="" draggable="false" /><span class="icon__label">${v.short || v.title}</span>`;
    wrap.appendChild(el);

    // Drag (like on a desktop) — a click without dragging opens the video
    let sx = 0, sy = 0, ox = 0, oy = 0, moved = false, down = false;
    el.addEventListener("pointerdown", (e) => {
      down = true; moved = false; sx = e.clientX; sy = e.clientY;
      ox = gsap.getProperty(el, "x"); oy = gsap.getProperty(el, "y");
      el.setPointerCapture(e.pointerId);
      gsap.to(el, { scale: 1.15, zIndex: 10, duration: 0.25 });
    });
    el.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (moved) gsap.set(el, { x: ox + dx, y: oy + dy, rotation: gsap.utils.clamp(-12, 12, (e.movementX || 0) * 1.5) });
    });
    el.addEventListener("pointerup", () => {
      down = false;
      gsap.to(el, { scale: 1, rotation: 0, duration: 0.6, ease: "elastic.out(1, .5)" });
      if (!moved) openVideo(v.id);
    });
  });
}

function openVideo(id) {
  if (!stack.list.some((x) => x.id === id)) $$(".filter")[0]?.click();
  const j = stack.list.findIndex((x) => x.id === id);
  if (stack.trigger) goTo(j);
  else { setIndex(j); scrollToTarget("#trabalhos"); }
}

// "Focus": the cursor's position decides what is in focus (portrait or type)
function initFocus() {
  const hero = $(".hero");
  const type = $(".hero__type");
  const photo = $(".hero__photo");
  const state = { f: 0 }; // 0 = type in focus · 1 = portrait in focus
  const apply = () => {
    type.style.setProperty("--type-blur", `${(1.2 + state.f * 5).toFixed(2)}px`);
    photo.style.setProperty("--photo-blur", `${(3 - state.f * 3).toFixed(2)}px`);
  };
  apply();
  if (!canHover) return;
  const xT = gsap.quickTo(type, "x", { duration: 1, ease: "power3" });
  const yT = gsap.quickTo(type, "y", { duration: 1, ease: "power3" });
  const xP = gsap.quickTo(photo, "x", { duration: 1.2, ease: "power3" });
  const xI = gsap.quickTo(".hero__icons", "x", { duration: 1.4, ease: "power3" });
  const yI = gsap.quickTo(".hero__icons", "y", { duration: 1.4, ease: "power3" });
  hero.addEventListener("pointermove", (e) => {
    const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
    xT(nx * -30); yT(ny * -16); xP(nx * 24); xI(nx * -14); yI(ny * -10);
    const r = photo.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.35;
    const d = Math.hypot((e.clientX - cx) / (r.width * 0.6), (e.clientY - cy) / (r.height * 0.45));
    gsap.to(state, { f: gsap.utils.clamp(0, 1, 1.3 - d), duration: 0.6, ease: "power2.out", onUpdate: apply, overwrite: true });
  });
  hero.addEventListener("pointerleave", () => gsap.to(state, { f: 0, duration: 0.8, onUpdate: apply, overwrite: true }));
}

/* ------------------------------------------------------------------ */
/* 5. Preloader (rack focus) + cover intro                             */
/* ------------------------------------------------------------------ */
function splitChars(el) {
  const text = el.textContent;
  el.innerHTML = [...text].map((c) => `<span class="char">${c}</span>`).join("");
  return $$(".char", el);
}

function intro() {
  const chars = $$("[data-split]").flatMap(splitChars);
  const counter = { v: 0 };
  const d = reduceMotion ? 0.2 : 1.5;
  gsap.timeline()
    .to(counter, { v: 100, duration: d, ease: "power2.inOut", onUpdate: () => ($("[data-count]").textContent = pad(Math.round(counter.v))) })
    .to(".loader__count", { filter: "blur(0px)", duration: d, ease: "power2.inOut" }, 0)
    .to(".loader", { yPercent: -100, duration: 0.9, ease: "expo.inOut" })
    .add(() => document.body.classList.remove("is-loading"))
    .from(chars, { yPercent: 110, duration: 1, stagger: 0.025, ease: "expo.out" }, "-=.4")
    .from(".hero__photo", { y: 120, opacity: 0, duration: 1.6, ease: "expo.out" }, "<.1")
    .from(".icon", { scale: 0, opacity: 0, duration: 0.6, stagger: { each: 0.05, from: "random" }, ease: "back.out(2)" }, "-=1.1")
    .from(".hero__meta, .hero__hint, .nav", { opacity: 0, y: 14, duration: 0.6, stagger: 0.08 }, "-=.6")
    .add(() => {
      // icons "breathing" gently
      if (!reduceMotion) $$(".icon__img").forEach((im, i) =>
        gsap.to(im, { y: -4 - (i % 3) * 2, duration: 1.8 + (i % 4) * 0.3, yoyo: true, repeat: -1, ease: "sine.inOut", delay: i * 0.1 }));
    });
}

/* ------------------------------------------------------------------ */
/* 6. Video stack                                                      */
/* ------------------------------------------------------------------ */
const stack = { all: VIDEOS.map((v, i) => ({ ...v, n: i + 1 })), list: [], idx: 0, cards: new Map(), trigger: null, autoTimer: null, AUTO_MS: 30000 };
const embedURL = (id) => `https://www.instagram.com/reel/${id}/embed/`;

function buildStack() {
  const wrap = $(".stack__cards");
  stack.all.forEach((v) => {
    const card = document.createElement("article");
    card.className = v.format === "h" ? "card card--h" : "card";
    card.innerHTML = `
      <div class="card__poster">
        ${v.format === "h" ? `<img class="card__bg" src="${thumbSrc(v.id)}" alt="" loading="lazy" />` : ""}
        <img src="${thumbSrc(v.id)}" alt="Capa: ${v.title}" loading="lazy" />
        <div class="card__play">▶</div>
        <div class="card__label">${pad(v.n)} · ${v.short || v.title}</div>
      </div>`;
    card.addEventListener("click", () => {
      const i = stack.list.findIndex((x) => x.id === v.id);
      if (i !== -1 && i !== stack.idx) goTo(i);
    });
    wrap.appendChild(card);
    stack.cards.set(v.id, card);
  });

  const used = [...new Set(stack.all.flatMap((v) => v.roles))];
  const filters = $(".filters");
  filters.innerHTML = `<button class="filter is-active" data-filter="all">Todos</button>` +
    used.map((r) => `<button class="filter" data-filter="${r}">${ROLE_LABELS[r] || r}</button>`).join("");
  filters.addEventListener("click", (e) => {
    const b = e.target.closest(".filter");
    if (!b) return;
    $$(".filter", filters).forEach((x) => x.classList.toggle("is-active", x === b));
    applyFilter(b.dataset.filter);
  });

  const thumbs = $(".thumbs");
  thumbs.innerHTML = stack.all
    .map((v) => `<button class="thumb" role="tab" data-id="${v.id}" aria-label="${v.title}"><img src="${thumbSrc(v.id)}" alt="" loading="lazy" /><span>${pad(v.n)}</span></button>`)
    .join("");
  thumbs.addEventListener("click", (e) => {
    const b = e.target.closest(".thumb");
    if (!b) return;
    const i = stack.list.findIndex((x) => x.id === b.dataset.id);
    if (i !== -1) goTo(i);
  });

  $("[data-prev]").addEventListener("click", () => goTo(stack.idx - 1));
  $("[data-next]").addEventListener("click", () => goTo(stack.idx + 1));
  addEventListener("keydown", (e) => {
    const r = $("#trabalhos").getBoundingClientRect();
    if (r.top > innerHeight * 0.5 || r.bottom < innerHeight * 0.5) return;
    if (["ArrowDown", "ArrowRight"].includes(e.key)) { e.preventDefault(); goTo(stack.idx + 1); }
    if (["ArrowUp", "ArrowLeft"].includes(e.key)) { e.preventDefault(); goTo(stack.idx - 1); }
  });

  let sx = 0, sy = 0, dragging = false;
  $(".stack").addEventListener("pointerdown", (e) => { dragging = true; sx = e.clientX; sy = e.clientY; });
  addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(d) > 50) goTo(stack.idx + (d < 0 ? 1 : -1));
  });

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

function layout(instant = false) {
  const live = new Set();
  stack.all.forEach((v) => {
    const card = stack.cards.get(v.id);
    const i = stack.list.findIndex((x) => x.id === v.id);
    let p;
    if (i === -1) {
      p = { opacity: 0, y: 0, z: -600, scale: 0.6, rotateX: 0, rotateZ: 0, filter: "blur(10px)", zIndex: 0, pointerEvents: "none" };
    } else {
      const d = i - stack.idx;
      if (d < 0) p = { y: "115%", z: 120, rotateX: -28, rotateZ: d % 2 ? -6 : 6, scale: 1.05, opacity: 0, filter: "blur(8px)", zIndex: 100 + d, pointerEvents: "none" };
      else if (d === 0) p = { y: 0, z: 0, rotateX: 0, rotateZ: 0, scale: 1, opacity: 1, filter: "blur(0px)", zIndex: 100, pointerEvents: "auto" };
      else {
        const k = Math.min(d, 5);
        // depth of field: cards further back are more out of focus
        p = { y: -k * 20, z: -k * 80, rotateX: 6 + k * 2, rotateZ: 0, scale: 1 - k * 0.04, opacity: d > 4 ? 0 : 1 - k * 0.1,
          filter: `blur(${k * 1.6}px)`, zIndex: 100 - d, pointerEvents: d > 4 ? "none" : "auto" };
      }
      if (d === 0 || d === 1) live.add(v.id);
    }
    gsap.to(card, { ...p, duration: instant ? 0 : 1.05, ease: "expo.out", overwrite: true });
    card.classList.toggle("is-active", i !== -1 && i === stack.idx);
  });

  stack.all.forEach((v) => {
    const card = stack.cards.get(v.id);
    const media = $(".card__media", card);
    if (live.has(v.id) && !media) {
      const f = document.createElement("iframe");
      f.src = embedURL(v.id);
      f.title = `Vídeo: ${v.title}`;
      f.loading = "lazy";
      f.allow = "autoplay; encrypted-media; picture-in-picture; clipboard-write";
      f.setAttribute("allowfullscreen", "");
      f.setAttribute("scrolling", "no");
      f.addEventListener("load", () => card.classList.add("is-loaded"));
      const m = document.createElement("div");
      m.className = "card__media";
      m.appendChild(f);
      card.appendChild(m);
    } else if (!live.has(v.id) && media) {
      card.classList.remove("is-loaded");
      setTimeout(() => { if (!card.classList.contains("is-loaded")) media.remove(); }, 400);
    }
  });

  const pr = stack.list.length > 1 ? (stack.idx / (stack.list.length - 1)) * 100 : 100;
  $("[data-progress]").style.height = `${pr}%`;
  $(".progress").style.setProperty("--p", `${pr}%`);
  const cur = stack.list[stack.idx];
  $$(".thumb").forEach((t) => t.classList.toggle("is-active", !!cur && t.dataset.id === cur.id));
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
    .to(els, { opacity: 0, filter: "blur(8px)", y: -10, duration: 0.25, stagger: 0.03, ease: "power2.in" })
    .add(fill)
    .fromTo(els, { y: 18, opacity: 0, filter: "blur(10px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.6, stagger: 0.05, ease: "expo.out" });
}

function setIndex(i) {
  i = Math.max(0, Math.min(stack.list.length - 1, i));
  if (i === stack.idx) return;
  stack.idx = i;
  layout();
  renderNotes();
}

function setupScrollPin() {
  if (stack.trigger) { stack.trigger.kill(); stack.trigger = null; }
  if (!isDesktop() || stack.list.length < 2) return;
  stack.trigger = ScrollTrigger.create({
    trigger: "#trabalhos", start: "top top",
    end: () => `+=${innerHeight * 0.6 * (stack.list.length - 1)}`,
    pin: true, anticipatePin: 1,
    onUpdate: (self) => setIndex(Math.round(self.progress * (stack.list.length - 1))),
  });
  ScrollTrigger.refresh();
}

function goTo(i) {
  i = Math.max(0, Math.min(stack.list.length - 1, i));
  if (stack.trigger) {
    const t = stack.trigger;
    scrollToTarget(t.start + (t.end - t.start) * (stack.list.length > 1 ? i / (stack.list.length - 1) : 0) + 1, 1.1);
  } else setIndex(i);
}

/* ------------------------------------------------------------------ */
/* 7. Scroll                                                           */
/* ------------------------------------------------------------------ */
function initScrollFX() {
  // Cover: on scroll the type rises and loses focus; the portrait comes forward; the icons scatter
  const st = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  gsap.to(".hero__type", { yPercent: -25, filter: "blur(10px)", ease: "none", scrollTrigger: st });
  gsap.to(".hero__photo img", { scale: 1.12, yPercent: 6, ease: "none", scrollTrigger: st });
  $$(".icon").forEach((el, i) =>
    gsap.to(el, { yPercent: -(80 + (i % 5) * 60), xPercent: ((i % 3) - 1) * 60, autoAlpha: 0, ease: "none", scrollTrigger: st }));

  // Titles: from blurred to sharp (rack focus)
  $$("[data-blur-in]").forEach((el) =>
    gsap.from(el, { filter: "blur(24px)", opacity: 0, y: 40, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%" } }));

  gsap.to(".about__big .w", { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".about__big", start: "top 80%", end: "bottom 50%", scrub: true } });
  gsap.fromTo(".about__photo img", { filter: "blur(14px)", scale: 1.1 }, { filter: "blur(0px)", scale: 1, ease: "none", scrollTrigger: { trigger: ".about__photo", start: "top 90%", end: "top 30%", scrub: true } });

  $$("[data-to]").forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, { v: +el.dataset.to, duration: 1.8, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%" },
      onUpdate: () => (el.textContent = Math.round(o.v) + el.dataset.suffix) });
  });

  gsap.from(".service", { x: -60, opacity: 0, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".services__list", start: "top 80%" } });

  const track = $(".process__track");
  if (isDesktop()) {
    gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: "none",
      scrollTrigger: { trigger: ".process", start: "top top", end: () => `+=${track.scrollWidth - innerWidth}`, scrub: 1, pin: true, invalidateOnRefresh: true } });
  } else {
    Object.assign(track.style, { width: "auto", overflowX: "auto", scrollSnapType: "x mandatory" });
  }

  gsap.from(".contact__row", { yPercent: 100, filter: "blur(16px)", stagger: 0.12, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".contact", start: "top 70%" } });

  if (canHover) {
    const rx = gsap.quickTo(".stack__cards", "rotationX", { duration: 0.8, ease: "power3" });
    const ry = gsap.quickTo(".stack__cards", "rotationY", { duration: 0.8, ease: "power3" });
    const st2 = $(".stack");
    $("#trabalhos").addEventListener("pointermove", (e) => {
      const r = st2.getBoundingClientRect();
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
buildIcons();
initFocus();
buildStack();
initScrollFX();
intro();

let wasDesktop = isDesktop();
addEventListener("resize", () => { if (isDesktop() !== wasDesktop) location.reload(); });
