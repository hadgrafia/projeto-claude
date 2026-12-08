# Portfólio Audiovisual — Giovanna Hadama

Site interativo em preto e vermelho cinema: título gigante com brilho, carrossel de vídeos em arco
(verticais em 9:16, horizontais em 16:9), bolhas de vidro em 3D, rolagem suave e animações.
Os Reels do Instagram tocam direto no site.

## Ver o resultado
Abra o arquivo **`portfolio.html`** no navegador. Ele é um arquivo único, com tudo embutido
(estilo, código, foto e capas dos vídeos), e é gerado de novo a cada atualização.
Para os vídeos e as fontes carregarem, é preciso estar conectado à internet.

## Como editar
Tudo o que você precisa mudar está em **`js/data.js`**:
- `PROFILE`: nome, bio, e-mail, Instagram, WhatsApp, ferramentas e números.
- `VIDEOS`: cada vídeo (código do Reel, formato, título, cliente, ano, **funções** e **observações**).
  Funções disponíveis: `edicao`, `iluminacao`, `estudio`, `color`, `motion`, `captacao`, `roteiro`, `audio`, `direcao`.
  Os filtros do carrossel são criados automaticamente a partir das funções usadas.
- `SERVICES`: a lista "O que eu faço".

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
- `js/bolhas.js`: bolhas de vidro em 3D (Three.js)
- `ferramentas/build.mjs`: gerador do site e do `portfolio.html`
- `assets/`: foto recortada (`giovanna.webp`) e capas dos vídeos (`thumbs/`)
