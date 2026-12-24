# ANIMEVERSE

A luminous, character-first showcase of eight iconic anime heroines and the worlds they inhabit.
Built with React, TypeScript, Three.js (React Three Fiber), Framer Motion and Vite — no backend, no database.

Open **http://127.0.0.1:5173/** after starting the dev server.

---

## The experience

- **Intro veil** — a brief serif wordmark reveal that lifts away (skipped on repeat visits and for reduced-motion users).
- **Hero** — editorial light stage with a large `ANIMEVERSE` title, the tagline “Enter a universe of unforgettable characters.”, a live 3D character rendered with React Three Fiber, and a compact glass “Now featuring” panel that cycles through the roster. Pointer movement adds gentle parallax; a pause control and segmented tabs let you drive the rotation yourself.
- **Collection** — eight pastel editorial cards (4 / 3 / 2 / 1 columns) with real character artwork, synopsis tagline, traits, palette chips and per-card accent theming. Cards tilt toward the cursor with a spotlight sweep.
- **Character world** — a full-screen, palette-specific overlay for each heroine: large artwork with a soft reflection, gentle floating motes, story, spirit, traits, inner-constellation bars, quick facts, palette and a “Next world” shortcut. Switch worlds with the arrow buttons or `←` / `→`, leave with `Esc` or the back button; browser back/forward works too. Deep links such as `#world/marin` open the world directly.
- **Manifesto + footer** — the design philosophy behind the showcase, plus fast links into every world.
- **Responsive** — tuned for 1440×900, 1280×800, 1024×768, tablet and phones down to 320px wide.
- **Accessibility** — semantic landmarks, labelled controls, visible focus rings, keyboard-driven world navigation with a focus trap, and a full `prefers-reduced-motion` path (no intro, static hero scene, no looping animations).

## Roster

| # | Character | Anime | Palette |
|---|-----------|-------|---------|
| 01 | Marin Kitagawa | My Dress-Up Darling | Sakura pink + peach |
| 02 | Yor Forger | Spy × Family | Rose + gold |
| 03 | Rem | Re:Zero − Starting Life in Another World | Snow blue + lavender |
| 04 | Mai Sakurajima | Rascal Does Not Dream of Bunny Girl Senpai | Twilight violet + lilac |
| 05 | Zero Two | Darling in the Franxx | Crimson + sakura |
| 06 | Asuna Yuuki | Sword Art Online | Rose quartz + sky |
| 07 | Mitsuri Kanroji | Demon Slayer: Kimetsu no Yaiba | Blossom pink + matcha |
| 08 | Rias Gremory | High School DxD | Scarlet + wine |

## Tech stack

- [React 18](https://react.dev/) + [TypeScript 5](https://www.typescriptlang.org/)
- [Vite 6](https://vite.dev/)
- [Three.js](https://threejs.org/) via [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber) — hero stage (custom GLSL aura, floor shadow, halo rings, mirror reflection, crossfading character planes, motes)
- [Framer Motion 11](https://www.framer.com/motion/) — intro, reveals, world transitions, reduced-motion support
- [lucide-react](https://lucide.dev/) — interface icons
- Plain CSS with custom properties, split per surface in `src/styles/`

## Getting started

```bash
npm install
npm run dev       # http://127.0.0.1:5173
npm run build     # tsc --noEmit && vite build → dist/
npm run preview   # preview the production build
```

## Project structure

```
ANIMEVERSE/
├─ index.html
├─ public/
│  ├─ favicon.svg
│  ├─ fonts/                    # self-hosted Cormorant Garamond, Manrope, Shippori Mincho (subset)
│  └─ assets/characters/        # final transparent 1000×1500 WebP portraits (8)
├─ scripts/
│  └─ process-characters.py     # trims/aligns source cut-outs into the final WebP set (optional)
└─ src/
   ├─ App.tsx                   # intro state, hash routing, scroll lock, overlay composition
   ├─ data/characters.ts        # roster: bios, traits, attributes, facts, palettes, symbols
   ├─ lib/utils.ts              # scroll helper, media queries, seeded PRNG
   ├─ components/
   │  ├─ Intro.tsx / LogoMark.tsx
   │  ├─ Navbar.tsx / Hero.tsx / HeroScene.tsx
   │  ├─ Marquee.tsx / Collection.tsx / CharacterCard.tsx
   │  ├─ CharacterWorld.tsx
   │  └─ Manifesto.tsx / Footer.tsx
   └─ styles/                   # base, hero, collection, world, sections
```

## Routing

The site uses lightweight history/hash routing instead of a router dependency:

- Opening a world pushes `#world/<id>` onto history (`pushState`).
- Switching worlds with arrows replaces the current entry (`replaceState`), so one Back returns to the page.
- Closing with `Esc` / the back button calls `history.back()` when the world was opened in-app, or strips the hash when landing on a deep link.
- Unknown hashes (e.g. `#world/unknown`) are ignored safely.

## Artwork & credits

This is a **fan-made, non-commercial tribute**. All characters, names, artwork, anime titles and related marks belong to their respective creators, studios, licensors and publishers. No affiliation or endorsement is implied.

- Character portraits were collected from public fan-wiki / official promotional sources (Fandom wikis for each series), then trimmed, bottom-aligned onto a transparent 1000×1500 canvas and exported as WebP for this concept. If you are a rights holder and would like an asset removed, please open an issue or contact the author.
- Fonts: **Cormorant Garamond** (Christian Thalmann), **Manrope** (Mikhail Sharanda), **Shippori Mincho** (FONTDASU) — all distributed under the SIL Open Font License and self-hosted in `public/fonts/`.
- Built as a design and front-end engineering showcase; no commercial use intended.

## Notes

- The hero canvas preloads all eight textures via `THREE.TextureLoader`, and the scene pauses rendering while the character world or intro overlay is open.
- `prefers-reduced-motion: reduce` collapses animation durations and freezes the hero idle motion.
- Production build: code-split assets are emitted to `dist/`; all character art lives under `public/assets/characters/`.
