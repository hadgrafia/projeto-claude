// Gera o site e o arquivo único de visualização.
//   1) dist/app.js      → código do site empacotado (usado pelo index.html / GitHub Pages)
//   2) portfolio.html   → arquivo ÚNICO com tudo embutido (CSS, fontes, código e capas),
//                         para abrir direto no navegador e ver o resultado de cada atualização.
// Uso: npm run build
import { build } from "esbuild";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const ler = (p, cod = "utf8") => readFileSync(join(raiz, p), cod);
const dataURI = (p, tipo) => `data:${tipo};base64,${ler(p, null).toString("base64")}`;

// 1) Empacota o JavaScript (GSAP e Lenis entram no mesmo arquivo)
await build({
  entryPoints: [join(raiz, "js/main.js")],
  outfile: join(raiz, "dist/app.js"),
  bundle: true, minify: true, format: "iife", target: "es2020",
  legalComments: "none", logLevel: "warning",
});

// 2) Monta o arquivo único
const capas = Object.fromEntries(
  readdirSync(join(raiz, "assets/thumbs"))
    .filter((f) => f.endsWith(".jpg"))
    .map((f) => [f.replace(/\.jpg$/, ""), dataURI(`assets/thumbs/${f}`, "image/jpeg")])
);
const seguro = (js) => js.replace(/<\/script/gi, "<\\/script");

let html = ler("index.html");
// As fontes locais (assets/fontes) entram no CSS em base64 para o arquivo único funcionar sem internet
const css = ler("css/style.css").replace(/url\("\.\.\/(assets\/fontes\/[^"]+\.woff2)"\)/g, (_, p) => `url("${dataURI(p, "font/woff2")}")`);
html = html.replace(/<link rel="stylesheet" href="css\/style\.css" \/>/, () => `<style>\n${css}\n</style>`);
html = html.replace(/<script src="dist\/app\.js"><\/script>/, () =>
  `<script>window.CAPAS=${JSON.stringify(capas)};</script>\n<script>${seguro(ler("dist/app.js"))}</script>`);

writeFileSync(join(raiz, "portfolio.html"), html);
const kb = (p) => Math.round(readFileSync(join(raiz, p)).length / 1024);
console.log(`Pronto: dist/app.js (${kb("dist/app.js")} KB) e portfolio.html (${kb("portfolio.html")} KB)`);
