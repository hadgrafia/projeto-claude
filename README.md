# Video Editor Portfolio

Interactive site in the "Audiovisual Portfólio" identity: off-white background, condensed red type, depth of field (blur),
cover with a cutout portrait and the video covers as draggable "icons", smooth scrolling (Lenis),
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
- `assets/`: cutout photo (`giovanna.webp`) and video covers (`thumbs/`)
- `vendor/`: libraries (GSAP, Lenis) bundled, with no CDN dependency
