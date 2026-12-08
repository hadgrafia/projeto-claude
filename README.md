# Hadgrafia — Portfólio de Giovanna Hadama

Site em uma página, só em preto, branco e cinzas, inspirado em três referências: abertura com cartões em movimento
(vídeos e blocos claros), faixa branca com as plataformas, vitrine clara com um celular e stories que se abrem dos lados,
celular escuro tocando os vídeos verticais como stories, vídeos 16:9, mural de fotos pendurado em um quadro branco
(molduras vazias até as fotos chegarem), contato e player com o vídeo no formato exato.
As fontes ficam em `assets/fontes` (não dependem de internet).

## Ver o resultado
Abra o arquivo **`portfolio.html`** no navegador. Ele é um arquivo único, com tudo embutido
(estilo, código, capas e fotos), e é gerado de novo a cada atualização.
Para os vídeos carregarem, é preciso estar conectado à internet.

## Como editar
Tudo o que você precisa mudar está em **`js/data.js`**:
- `PROFILE`: nome, bio, e-mail, Instagram, Behance, WhatsApp e ferramentas.
- `VIDEOS`: cada vídeo (código do Reel, formato, título, ano, **capa**, **funções**, **categorias** e **observações**).
  Para trocar a capa, coloque em `capa` o segundo do vídeo que deve virar capa (ex.: `capa: 12.5`).
  `cats` define em quais filtros o vídeo pertence (lista em `CATEGORIAS_VIDEO`).
  `softwares` (opcional) aparece na ficha técnica do player.
- `SERVICES`: os três pilares de serviço da página inicial.
- `FOTOS`: fotos do mural "Fotografia" (arquivos em `assets/fotos/`), com título, bio, categoria, função, série e câmera.
- `ANTES_DEPOIS`: pares de fotos (original e editada) para o comparador.

Depois de editar, gere o site de novo:
```
npm install      # só na primeira vez
npm run build    # gera dist/app.js e portfolio.html
```

## Estrutura
- `index.html`: estrutura da página (versão para publicar, usa `dist/app.js`)
- `portfolio.html`: arquivo único para visualizar (gerado automaticamente, não edite)
- `css/style.css`: identidade visual
- `js/main.js`: cartões da abertura, faixa, vitrine, stories, vídeos 16:9, mural de fotos, player e animações
- `ferramentas/build.mjs`: gerador do site e do `portfolio.html`
- `assets/videos/`: vídeos originais comprimidos (tocam no formato exato), `abertura.mp4` (showreel) e `feed.mp4` (trechos curtos)
- `assets/capas/`: capas tiradas do próprio vídeo e imagens de apoio (geradas pelo `npm run build`, precisa do ffmpeg)
- `assets/thumbs/`: capas originais do Instagram
