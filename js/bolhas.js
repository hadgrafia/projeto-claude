// Bolhas de vidro em 3D (metaballs) que se juntam e se separam, como na referência.
// Reagem ao mouse e refletem o brilho vermelho do palco.
import * as THREE from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";

export function iniciarBolhas(canvas) {
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) {
    canvas.remove(); // sem WebGL: o site continua sem as bolhas
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 6);

  // Vidro: borda clara (efeito Fresnel), centro transparente, reflexo branco,
  // reflexo vermelho do palco e um toque de iridescência
  const vidro = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `
      varying vec3 vNormal; varying vec3 vVista;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vVista = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vNormal; varying vec3 vVista;
      void main() {
        vec3 n = normalize(vNormal);
        if (!gl_FrontFacing) n = -n;
        float f = 1.0 - abs(dot(n, vVista));
        float borda = pow(f, 2.4);
        float brilho = pow(max(dot(n, normalize(normalize(vec3(-0.4, 0.7, 0.6)) + vVista)), 0.0), 80.0);
        float vermelho = pow(max(dot(n, normalize(normalize(vec3(0.5, -0.6, 0.5)) + vVista)), 0.0), 24.0);
        vec3 iris = 0.5 + 0.5 * cos(6.2831 * (f * 1.4 + vec3(0.0, 0.33, 0.67)));
        vec3 cor = vec3(0.35, 0.3, 0.3) + vec3(1.0, 0.92, 0.92) * borda + iris * borda * 0.25 + vec3(1.0) * brilho * 1.4 + vec3(0.95, 0.08, 0.1) * vermelho;
        float alfa = clamp(borda * 0.8 + brilho + vermelho * 0.7 + 0.07, 0.0, 1.0);
        gl_FragColor = vec4(cor, alfa);
      }`,
  });

  const bolhas = new MarchingCubes(64, vidro, false, false, 120000);
  bolhas.isolation = 60;
  bolhas.scale.setScalar(2.1);
  cena.add(bolhas);

  const mouse = { x: 0, y: 0, ax: 0, ay: 0 };
  addEventListener("pointermove", (e) => {
    mouse.x = e.clientX / innerWidth - 0.5;
    mouse.y = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  let visivel = true;
  new IntersectionObserver(([en]) => { visivel = en.isIntersecting; }).observe(canvas);

  function ajustar() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", ajustar);
  ajustar();

  // Cada bolha: centro, raio de movimento, velocidade e força
  const config = [
    { cx: 0.50, cy: 0.52, r: 0.10, v: 0.5, f: 0.9 },
    { cx: 0.38, cy: 0.62, r: 0.08, v: 0.7, f: 0.55 },
    { cx: 0.62, cy: 0.40, r: 0.09, v: 0.6, f: 0.6 },
    { cx: 0.30, cy: 0.42, r: 0.06, v: 0.9, f: 0.35 },
    { cx: 0.68, cy: 0.64, r: 0.07, v: 0.8, f: 0.4 },
    { cx: 0.55, cy: 0.30, r: 0.05, v: 1.1, f: 0.28 },
  ];

  const relogio = new THREE.Clock();
  function quadro() {
    requestAnimationFrame(quadro);
    if (!visivel) return;
    const t = reduzir ? 0 : relogio.getElapsedTime();
    mouse.ax += (mouse.x - mouse.ax) * 0.04;
    mouse.ay += (mouse.y - mouse.ay) * 0.04;

    bolhas.reset();
    config.forEach((b, i) => {
      const x = b.cx + Math.sin(t * b.v + i) * b.r + mouse.ax * 0.12 * (i % 2 ? 1 : -1);
      const y = b.cy + Math.cos(t * b.v * 0.8 + i * 1.7) * b.r - mouse.ay * 0.1;
      const z = 0.5 + Math.sin(t * b.v * 0.6 + i) * 0.06;
      bolhas.addBall(x, y, z, b.f, 12);
    });
    bolhas.update();
    bolhas.rotation.y = mouse.ax * 0.6 + t * 0.05;
    bolhas.rotation.x = mouse.ay * 0.4;
    renderer.render(cena, camera);
  }
  quadro();
}
