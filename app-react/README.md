# app-react — componentes React (shadcn + Tailwind + TypeScript)

Subprojeto separado do portfólio estático (que continua na raiz do repositório, sem alterações).
Aqui ficam os componentes React no padrão shadcn.

## Como rodar
```bash
cd app-react
npm install
npm run dev      # servidor de desenvolvimento
npm run build    # checa os tipos (tsc) e gera a pasta dist/
npm run modelo   # gera o modelo.html: arquivo único para abrir direto no navegador
```

## Estrutura
- `components.json`: configuração do shadcn (atalhos `@/components`, `@/components/ui`, `@/lib/utils`)
- `src/components/ui/`: componentes de interface (ex.: `daytake-photo-landing.tsx`)
- `src/components/demos/`: páginas de demonstração de cada componente
- `src/lib/utils.ts`: função `cn()` do shadcn
- `src/index.css`: Tailwind CSS v4 e variáveis de tema
- `public/videos/abertura.mp4`: vídeo usado na demonstração

## Por que `src/components/ui`
O shadcn instala todo componente novo (`npx shadcn add ...`) no atalho `ui` do `components.json`,
que aponta para `src/components/ui`. Manter os componentes nessa pasta faz os imports
`@/components/ui/...` funcionarem igual em qualquer componente copiado do shadcn ou do 21st.dev,
e separa os blocos de interface reutilizáveis das páginas.

## Como a estrutura foi criada
1. `npm create vite@latest app-react -- --template react-ts` (React + TypeScript)
2. `npm install tailwindcss @tailwindcss/vite` e `@import "tailwindcss"` em `src/index.css`
3. Atalho `@` → `src/` no `vite.config.ts` e no `tsconfig`
4. Estrutura do shadcn (`components.json`, `src/lib/utils.ts`, `clsx`, `tailwind-merge`).
   Normalmente isso é feito com `npx shadcn@latest init`; aqui foi feito à mão porque a rede
   deste ambiente bloqueia o site do shadcn. Em outra máquina, o `init` gera o mesmo resultado.
5. Dependências do componente: `gsap` (3.13 ou mais novo, que já traz o DrawSVGPlugin e o
   MotionPathPlugin), `@gsap/react`, `lucide-react` e `@fontsource-variable/manrope`.
