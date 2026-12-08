// Cena 3D do herói: o showreel em preto e branco no fundo e uma forma de vidro líquido
// na frente, que refrata o vídeo, segue o mouse e se desloca com a rolagem.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export function iniciarGL(canvas, video) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  } catch (e) {
    return null; // sem WebGL: o vídeo comum continua aparecendo
  }
  const pequeno = () => innerWidth <= 760;
  renderer.setPixelRatio(Math.min(devicePixelRatio, pequeno() ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.z = 6;
  const pmrem = new THREE.PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // Fundo: o vídeo convertido para preto e branco com contraste
  const textura = new THREE.VideoTexture(video);
  textura.colorSpace = THREE.SRGBColorSpace;
  const uFundo = { uTex: { value: textura }, uEscala: { value: new THREE.Vector2(1, 1) }, uBrilho: { value: 0.0 } };
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: uFundo, toneMapped: false, depthWrite: false,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform sampler2D uTex; uniform vec2 uEscala; uniform float uBrilho; varying vec2 vUv;
      void main(){
        vec2 uv = (vUv - 0.5) * uEscala + 0.5;
        vec3 c = texture2D(uTex, uv).rgb;
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        l = clamp((l - 0.5) * 1.2 + 0.5, 0.0, 1.0);
        gl_FragColor = vec4(vec3(l * uBrilho), 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  fundo.position.z = -3;
  cena.add(fundo);

  // Vidro líquido: esfera que ondula no vertex shader
  const uT = { value: 0 };
  const vidro = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, transmission: 1, thickness: 1.4, roughness: 0.03, ior: 1.5,
    metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.2,
  });
  vidro.onBeforeCompile = (sh) => {
    sh.uniforms.uT = uT;
    sh.vertexShader = "uniform float uT;\n" + sh.vertexShader.replace("#include <begin_vertex>", `
      vec3 transformed = vec3(position);
      float onda = sin(position.x * 2.1 + uT * 0.9) * sin(position.y * 2.5 + uT * 1.1) * sin(position.z * 1.9 + uT * 0.7);
      transformed += normal * onda * 0.22;`);
  };
  const grupo = new THREE.Group();
  const bolha = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 40), vidro);
  const satelite = new THREE.Mesh(new THREE.SphereGeometry(0.26, 48, 48), vidro);
  grupo.add(bolha, satelite);
  cena.add(grupo);

  // Tamanho do plano de fundo para cobrir a tela (como object-fit: cover)
  function medir() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const dist = camera.position.z - fundo.position.z;
    const altura = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const largura = altura * camera.aspect;
    fundo.scale.set(largura * 1.04, altura * 1.04, 1);
    const aspPlano = largura / altura, aspVideo = (video.videoWidth || 16) / (video.videoHeight || 9);
    uFundo.uEscala.value.set(aspPlano > aspVideo ? 1 : aspPlano / aspVideo, aspPlano > aspVideo ? aspVideo / aspPlano : 1);
  }
  medir();
  addEventListener("resize", medir);
  video.addEventListener("loadedmetadata", medir);

  // Mouse e rolagem
  const alvo = { x: 0, y: 0 }, atual = { x: 0, y: 0 };
  let rolagem = 0, ativo = true, visivel = true;
  addEventListener("pointermove", (e) => { alvo.x = e.clientX / innerWidth - 0.5; alvo.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  new IntersectionObserver(([e]) => (visivel = e.isIntersecting)).observe(canvas);

  const relogio = new THREE.Clock();
  function quadro() {
    requestAnimationFrame(quadro);
    if (!ativo || !visivel) return;
    const t = relogio.getElapsedTime();
    uT.value = t;
    atual.x += (alvo.x - atual.x) * 0.05;
    atual.y += (alvo.y - atual.y) * 0.05;
    const celular = pequeno();
    const base = celular ? { x: 0.35, y: 1.15, s: 0.62 } : { x: 1.55, y: 0.25, s: 1 };
    grupo.position.set(base.x + atual.x * 0.6, base.y - atual.y * 0.4 + rolagem * 2.2, 0);
    grupo.scale.setScalar(base.s * (1 - rolagem * 0.25));
    bolha.rotation.set(t * 0.12 + atual.y * 0.8 + rolagem * 1.5, t * 0.18 + atual.x * 1.2, 0);
    satelite.position.set(Math.cos(t * 0.6) * 1.75, Math.sin(t * 0.8) * 0.6, Math.sin(t * 0.6) * 1.2);
    renderer.render(cena, camera);
  }
  quadro();

  return {
    rolagem: (p) => (rolagem = p),
    pausar: (sim) => (ativo = !sim),
    acender: (v) => (uFundo.uBrilho.value = v),
    get brilho() { return uFundo.uBrilho.value; },
    uFundo,
  };
}
