# Portfólio Audiovisual — Giovanna Hadama

Site interativo em preto, branco e cinzas: painéis de vidro escuro, título em sans com destaque em serifa itálica, carrossel de vídeos em arco
(verticais em 9:16, horizontais em 16:9), rolagem suave e animações. As fontes ficam em `assets/fontes` (não dependem de internet).
Os Reels do Instagram tocam direto no site.

## Ver o resultado
Abra o arquivo **`portfolio.html`** no navegador. Ele é um arquivo único, com tudo embutido
(estilo, código e capas dos vídeos), e é gerado de novo a cada atualização.
Para os vídeos e as fontes carregarem, é preciso estar conectado à internet.

## Como editar
Tudo o que você precisa mudar está em **`js/data.js`**:
- `PROFILE`: nome, bio, e-mail, Instagram, Behance, WhatsApp, ferramentas e números.
- `VIDEOS`: cada vídeo (código do Reel, formato, título, ano, **capa**, **funções** e **observações**).
  Para trocar a capa, coloque em `capa` o segundo do vídeo que deve virar capa (ex.: `capa: 12.5`).
  Funções disponíveis: `edicao`, `iluminacao`, `estudio`, `color`, `motion`, `captacao`, `roteiro`, `audio`, `direcao`.
  Os filtros do carrossel são criados automaticamente a partir das funções usadas.
- `SERVICES`: a lista "O que eu faço" (a edição aparece em destaque).
- `FOTOS`: fotos da seção "Fotografia" (arquivos em `assets/fotos/`, com título e bio).

Depois de editar, gere o site de novo:
```
npm install      # só na primeira vez
npm run build    # gera dist/app.js e portfolio.html
```

## Estrutura
- `index.html`: estrutura da página (versão para publicar, usa `dist/app.js`)
- `portfolio.html`: arquivo único para visualizar (gerado automaticamente, não edite)
- `css/style.css`: identidade visual
- `js/main.js`: interações (carrossel, rolagem, cursor, animações)
- `ferramentas/build.mjs`: gerador do site e do `portfolio.html`
- `assets/videos/`: vídeos originais comprimidos (tocam no formato exato)
- `assets/capas/`: capas tiradas do próprio vídeo (geradas pelo `npm run build`, precisa do ffmpeg)
- `assets/thumbs/`: capas originais do Instagram
