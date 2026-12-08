// Gera o site e o arquivo único de visualização.
//   1) assets/capas/    → capas tiradas do próprio vídeo (para os vídeos com "capa" no data.js)
//   2) dist/app.js      → código do site empacotado (usado pelo index.html / GitHub Pages)
//   3) portfolio.html   → arquivo ÚNICO com CSS, fontes, código, capas e fotos embutidos,
//                         para abrir direto no navegador. Os vídeos são carregados pela internet,
//                         a partir do repositório público no GitHub.
// Uso: npm run build   (precisa do ffmpeg instalado para gerar as capas)
import { build } from "esbuild";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname, extname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const ler = (p, cod = "utf8") => readFileSync(join(raiz, p), cod);
const dataURI = (p, tipo) => `data:${tipo};base64,${ler(p, null).toString("base64")}`;
const { VIDEOS, FOTOS, ANTES_DEPOIS } = await import(pathToFileURL(join(raiz, "js/data.js")).href);

// Endereço público dos vídeos, usado só pelo portfolio.html (o site usa a pasta assets/videos)
const VIDEO_BASE = "https://cdn.jsdelivr.net/gh/hadgrafia/projeto-claude@ccr-74c95606-tty300/";

// 1) Capas escolhidas: tira o quadro do segundo indicado em "capa"
mkdirSync(join(raiz, "assets/capas"), { recursive: true });
for (const v of VIDEOS) {
  if (v.capa == null) continue;
  const video = join(raiz, `assets/videos/${v.id}.mp4`);
  if (!existsSync(video)) { console.warn(`Aviso: falta assets/videos/${v.id}.mp4 para gerar a capa`); continue; }
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(v.capa), "-i", video, "-frames:v", "1",
    "-vf", "scale='if(gt(iw,ih),960,640)':-2", "-q:v", "4", join(raiz, `assets/capas/${v.id}.jpg`)]);
}

// 2) Empacota o JavaScript (GSAP, Lenis e Three.js entram no mesmo arquivo)
await build({
  entryPoints: [join(raiz, "js/main.js")],
  outfile: join(raiz, "dist/app.js"),
  bundle: true, minify: true, format: "iife", target: "es2020",
  legalComments: "none", logLevel: "warning",
});

// 3) Monta o arquivo único
const capas = Object.fromEntries(VIDEOS.map((v) => {
  const p = v.capa != null && existsSync(join(raiz, `assets/capas/${v.id}.jpg`)) ? `assets/capas/${v.id}.jpg` : `assets/thumbs/${v.id}.jpg`;
  return [v.id, dataURI(p, "image/jpeg")];
}));
// Imagens de apoio: abertura, vídeo do feed, antes/depois de cor e visor de fotografia
for (const nome of ["abertura", "feed", "cor", "foto"])
  if (existsSync(join(raiz, `assets/capas/${nome}.jpg`))) capas[nome] = dataURI(`assets/capas/${nome}.jpg`, "image/jpeg");
const tipos = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
// Fotos da galeria e dos pares de antes/depois
const arquivosFoto = [...new Set([...FOTOS.map((f) => f.arquivo), ...ANTES_DEPOIS.flatMap((p) => [p.antes, p.depois])])];
const fotos = Object.fromEntries(arquivosFoto.filter((a) => existsSync(join(raiz, `assets/fotos/${a}`)))
  .map((a) => [a, dataURI(`assets/fotos/${a}`, tipos[extname(a).toLowerCase()] || "image/jpeg")]));
const seguro = (js) => js.replace(/<\/script/gi, "<\\/script");

let html = ler("index.html");
// As fontes locais entram no CSS em base64 para o arquivo único funcionar sem baixar nada
const css = ler("css/style.css").replace(/url\("\.\.\/(assets\/fontes\/[^"]+\.woff2)"\)/g, (_, p) => `url("${dataURI(p, "font/woff2")}")`);
html = html.replace(/<link rel="stylesheet" href="css\/style\.css" \/>/, () => `<style>\n${css}\n</style>`);
html = html.replace(/<script src="dist\/app\.js"><\/script>/, () =>
  `<script>window.CAPAS=${JSON.stringify(capas)};window.FOTOS_EMB=${JSON.stringify(fotos)};window.VIDEO_BASE=${JSON.stringify(VIDEO_BASE)};</script>\n<script>${seguro(ler("dist/app.js"))}</script>`);

writeFileSync(join(raiz, "portfolio.html"), html);
const kb = (p) => Math.round(readFileSync(join(raiz, p)).length / 1024);
console.log(`Pronto: dist/app.js (${kb("dist/app.js")} KB) e portfolio.html (${kb("portfolio.html")} KB)`);
