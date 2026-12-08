// Gera o modelo.html: um arquivo único (CSS, JS e fontes embutidos) para abrir o
// site direto no navegador, sem servidor. Rode depois de "npm run build".
import { readFileSync, writeFileSync } from "node:fs";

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
// As fotografias também vêm do repositório, pela mesma CDN
const FOTOS = "https://cdn.jsdelivr.net/gh/hadgrafia/projeto-claude@ccr-74c95606-tty300/app-react/public/fotos/";

// JavaScript embutido
html = html.replace(/<script type="module"[^>]*src="([^"]+)"><\/script>/, (_, src) => {
  const js = ler(src).toString().replaceAll("/videos/abertura.mp4", VIDEO).replaceAll('"/fotos/"', JSON.stringify(FOTOS)).replaceAll("`/fotos/`", JSON.stringify(FOTOS)).replaceAll("</script", "<\\/script");
  return `<script type="module">${js}</script>`;
});

html = html.replace(/<link rel="icon"[^>]*>\s*/, "");
writeFileSync(new URL("../modelo.html", import.meta.url), html);
console.log(`Pronto: modelo.html (${Math.round(html.length / 1024)} KB)`);
