// Gera o modelo.html: um arquivo único (CSS, JS e fontes embutidos) para abrir o
// site direto no navegador, sem servidor. Rode depois de "npm run build".
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dist = new URL("../dist/", import.meta.url);
const ler = (caminho) => readFileSync(new URL(caminho.replace(/^\//, ""), dist));
let html = ler("index.html").toString();

// CSS embutido, com as fontes em base64
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, href) => {
  const css = ler(href).toString().replace(/url\((\/assets\/[^)]+\.woff2)\)/g,
    (_, fonte) => `url(data:font/woff2;base64,${ler(fonte).toString("base64")})`);
  return `<style>${css}</style>`;
});

// O vídeo não cabe no arquivo único: passa a vir do repositório no GitHub (via jsDelivr)
const VIDEO = "https://cdn.jsdelivr.net/gh/hadgrafia/projeto-claude@ccr-74c95606-tty300/assets/videos/abertura.mp4";

// JavaScript embutido
html = html.replace(/<script type="module"[^>]*src="([^"]+)"><\/script>/, (_, src) => {
  const js = ler(src).toString().replaceAll("/videos/abertura.mp4", VIDEO).replaceAll("</script", "<\\/script");
  return `<script type="module">${js}</script>`;
});

// Vídeos dos trabalhos: MODELO_VIDEO_BASE aponta para onde estão hospedados (ex.: o domínio público do R2).
const BASE_VIDEOS = process.env.MODELO_VIDEO_BASE;
if (BASE_VIDEOS) html = html.replace(/(["'`])\/videos\/trabalhos\/\1/g, JSON.stringify(BASE_VIDEOS.replace(/\/?$/, "/")));

// Capas e prévias são leves: vão embutidas, para a lista de trabalhos aparecer completa mesmo sem servidor.
const PASTA = process.env.MODELO_VIDEOS_DIR;
if (PASTA && existsSync(PASTA)) {
  const tipos = { jpg: "image/jpeg", mp4: "video/mp4" };
  const mapa = {};
  for (const id of readdirSync(PASTA)) {
    for (const nome of readdirSync(join(PASTA, id))) {
      if (!/-(capa\.jpg|previa\.mp4)$/.test(nome)) continue;
      mapa[`${id}/${nome}`] = `data:${tipos[nome.split(".").pop()]};base64,${readFileSync(join(PASTA, id, nome)).toString("base64")}`;
    }
  }
  html = html.replace("<script type=\"module\">", `<script>globalThis.__arquivosEmbutidos=${JSON.stringify(mapa)}</script>\n<script type="module">`);
  console.log(`Capas e prévias embutidas: ${Object.keys(mapa).length}`);
}

html = html.replace(/<link rel="icon"[^>]*>\s*/, "");
writeFileSync(new URL("../modelo.html", import.meta.url), html);
console.log(`Pronto: modelo.html (${Math.round(html.length / 1024)} KB)`);
