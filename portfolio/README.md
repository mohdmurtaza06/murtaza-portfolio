# Mohammed Murtaza — Portfolio

React 19 + Vite + TypeScript. A cinematic investigation-themed portfolio: an opening rooftop scene rendered in a custom WebGL shader, a surveillance-style identification sequence, an interactive case board, and seven mission divisions with full research and project dossiers.

Runtime dependencies: `react` and `react-dom` only. No animation or 3D libraries — the scene, scroll choreography, masks, magnetic buttons and cursor are hand-built to keep the bundle small.

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```
Node 20+. No environment variables.

## Deploy to Vercel
Push to GitHub → vercel.com → Add New → Project → import the repo. Vite is detected automatically (build `npm run build`, output `dist`). Or `npx vercel --prod`.

## Edit content
All facts live in `src/data.ts`.
- **CV:** add the PDF to `public/` (e.g. `public/Mohammed-Murtaza-CV.pdf`) and set `profile.resumeUrl`. The Personnel File then embeds it and every CV button becomes a download. Until then they request the CV by email.
- **RD-03 publication link:** add it to the paper's `links` and remove `pending` once available.
- **Project links:** add `links` for SentinelX and PastureIQ when public.

## Structure
```
src/
  data.ts                 every fact on the site (verified research metadata)
  router.ts               hash routes for dossiers: #/research/<id>, #/operations/<id>
  scene/shader.ts         WebGL city: skyline, bridge + traffic, searchlight + insignia, rain, wet roof, figure
  scene/CityScene.tsx     10-frame opening choreography, scroll/mouse camera, adaptive quality, static fallback
  components/
    Hero                  opening scene, surveillance feed, identification scan, identity reveal, skip
    Board                 interactive case board (files open sections or dossiers)
    Nav                   desktop nav + insignia command panel (replay opening / identity / mission index)
    Identity, Research, Operations, Dossier, Sections (Field, Arsenal, Achievements, Personnel, Transmission)
    Motion, Cursor, Emblem, Visuals, Icons
```

## Assets
- `public/img/figure-seated.webp`: the seated silhouette, cut out of the reference image you supplied (transparent, 35 KB). The earlier standing silhouette, `figure.webp`, is kept as an alternative.
- Tech Stack glyphs are monochrome text marks rather than brand logos. Real logos can be swapped in through `STACK` in `Hero.tsx` if you add SVGs.

## Behaviour
- The intro plays fully once per session (later visits start at the searchlight); **Skip intro**, Esc or Enter jump to the end.
- The insignia in the navigation opens the command panel: return to the opening scene, open the personnel file, request or download the résumé, or jump to any section.
- Dossier URLs are shareable and survive refresh; Back and Esc close them.
- Phones, low-memory/low-core devices and reduced-motion users get a single high-quality still frame of the scene. Force a mode with `?scene=cinematic` or `?scene=static`.
- Reduced motion disables all choreography; content is fully readable without animation.
