# Video Editor Portfolio

Interactive site: dark cinematic look with cinema red, a 3D hero (Three.js), smooth scrolling (Lenis),
GSAP animations, and a **3D stack of cards** where the Instagram Reels play right on the page.

## How to edit
Everything you need to change is in **`js/data.js`**:
- `PROFILE`: name, tagline, bio, email, Instagram, WhatsApp, tools and numbers.
- `VIDEOS`: each video (Reel code, title, client, year, **roles** and **notes**).
  Available roles: `edicao`, `iluminacao`, `estudio`, `color`, `motion`, `captacao`, `roteiro`, `audio`, `direcao`.
  The filters above the stack are generated automatically from the roles used.
- `SERVICES`: the "O que eu faço" list.

## Run locally
```
python3 -m http.server 8000
```
and open http://localhost:8000

## Structure
- `index.html`: page structure
- `css/style.css`: visual identity
- `js/main.js`: interactions (stack, scroll, cursor, animations)
- `js/hero3d.js`: 3D scene in the hero
- `vendor/`: libraries (Three.js, GSAP, Lenis) bundled, with no CDN dependency
