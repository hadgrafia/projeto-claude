// Hero 3D: a tunnel of vertical "frames" (9:16) floating around a red light.
// The camera follows the mouse and moves forward through the frames on scroll.
import * as THREE from "three";

export function initHero3D(canvas) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    canvas.remove();
    return { setScroll() {} };
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x070707, 6, 26);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 8);

  const RED = new THREE.Color(0xe5131c);
  const group = new THREE.Group();
  scene.add(group);

  // Frames
  const frameGeo = new THREE.PlaneGeometry(0.9, 1.6);
  const edgeGeo = new THREE.EdgesGeometry(frameGeo);
  const frames = [];
  const COUNT = 42;
  for (let i = 0; i < COUNT; i++) {
    const angle = (i / COUNT) * Math.PI * 2 * 3.2;
    const radius = 2.6 + Math.random() * 2.2;
    const z = -i * 0.55 + 4;
    const tint = Math.random();
    const mat = new THREE.MeshBasicMaterial({
      color: tint > 0.82 ? RED.clone().multiplyScalar(0.55) : new THREE.Color(0x151515),
      transparent: true, opacity: 0.9, side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(frameGeo, mat);
    const edges = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({
      color: tint > 0.55 ? RED : 0x4a4a4a, transparent: true, opacity: tint > 0.55 ? 0.9 : 0.5
    }));
    mesh.add(edges);
    mesh.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.65, z);
    mesh.rotation.set((Math.random() - .5) * .5, (Math.random() - .5) * .9, (Math.random() - .5) * .4);
    mesh.userData = { spin: (Math.random() - .5) * 0.004, bob: Math.random() * Math.PI * 2, baseY: mesh.position.y };
    group.add(mesh);
    frames.push(mesh);
  }

  // Central red light (glow sprite)
  const glowTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, "rgba(255,240,235,1)");
    grd.addColorStop(0.08, "rgba(255,80,80,.95)");
    grd.addColorStop(0.35, "rgba(229,19,28,.35)");
    grd.addColorStop(1, "rgba(229,19,28,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  })();
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.set(7, 7, 1);
  glow.position.set(0, 0, -6);
  scene.add(glow);

  // Dust particles
  const P = 700;
  const pos = new Float32Array(P * 3);
  for (let i = 0; i < P; i++) {
    pos[i * 3] = (Math.random() - .5) * 18;
    pos[i * 3 + 1] = (Math.random() - .5) * 12;
    pos[i * 3 + 2] = -Math.random() * 26 + 6;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffb3b3, size: 0.02, transparent: true, opacity: 0.6 }));
  scene.add(dust);

  // Interaction
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener("pointermove", (e) => {
    mouse.tx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  let scroll = 0; // 0..1 hero progress
  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);
  resize();

  const clock = new THREE.Clock();
  function tick() {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = clock.getElapsedTime();
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;

    camera.position.x = mouse.x * 0.9;
    camera.position.y = -mouse.y * 0.6;
    camera.position.z = 8 - scroll * 9;
    camera.lookAt(0, 0, camera.position.z - 10);

    group.rotation.z = reduce ? 0 : t * 0.03;
    for (const f of frames) {
      f.rotation.y += reduce ? 0 : f.userData.spin;
      f.position.y = f.userData.baseY + Math.sin(t * 0.6 + f.userData.bob) * 0.08;
    }
    dust.rotation.z = t * 0.01;
    const pulse = 1 + Math.sin(t * 1.4) * 0.06;
    glow.scale.set(7 * pulse, 7 * pulse, 1);
    renderer.render(scene, camera);
  }
  tick();

  return { setScroll(p) { scroll = p; } };
}
