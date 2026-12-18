# Applied Imagination | GPC — Clone

A faithful, responsive 3D WebGL clone of [https://applied-imagination.gpc.consulting/](https://applied-imagination.gpc.consulting/), powered by **Next.js (App Router)**, **React**, **Three.js / `@react-three/fiber`**, custom **GLSL shaders**, and **Tailwind CSS**, with all fonts, shaders, and brand imagery stored locally.

## Features

- **3-Layer WebGL Scene (`@react-three/fiber` & Three.js):**
  - **Cloud Preloader Curtain:** White curtain reveal with fly-past WebGL clouds.
  - **Background Canvas:** Custom sky gradient shader (`#8cb8d1` → `#d0ebf7` → `#fff0a2` + horizon glow + film grain), instanced halftone clouds, 3D cloud-dissolve display typography, and CMYK-halftone mountain range.
  - **Foreground Canvas:** GPC Airliner with jetstream, `Probability` animated stacked bars, `"Design Thinking"` flying goose, interactive 3D Prompt Split notepads, and Raymond Loewy collage.
- **Interactive Modules:**
  - **Altitude HUD:** Counts up to `30,000 FT` on entry and tracks scroll elevation down to `0 FT` (vertical on desktop, bottom-centered horizontal on mobile `<= 767px`).
  - **Imagination Chart:** Scroll-drawn SVG curves (`Question asking`, `Reading`, `Writing`) with prop icons tracking the curve tips.
  - **Next-Token Probability Bar:** Hover or focus segments (`CHANGING`, `HUMAN`, `ALREADY`, `WEIRD`) to morph the 3D headline word and color.
  - **Prompt Split Exercise:** Drag the fountain pen to draw ink strokes onto the notepad canvas, drag the scissors to slice the notepad in two via GLSL shader, or click a notepad to crumple and drop it.
  - **MAYA Spectrum Slider:** Drag between `Too familiar` and `Too radical` to spawn tilted halftone product cards.
- **Responsive Design:**
  - Fluid typography and spacing across desktop (`>= 992px`), tablet (`<= 991px`), mobile landscape (`<= 767px`), and mobile portrait (`<= 479px`), plus `<= 899px` bar width scaling.

## Project Structure

```text
applied-imagination/
├── index.html
├── README.md
├── favicon-light.png
├── favicon-dark.png
├── apple-touch-icon.png
├── _next/
│   └── static/immutable/
│       ├── chunks/     # Patched CSS & Next.js / React / Three.js Turbopack bundles
│       └── media/      # 4 local .woff2 fonts (FS Kim, GT America Standard, GT America Mono)
└── brand/
    ├── resonance/      # glyph-dark.svg
    └── gpc/            # lockup-glyph.svg, pete-sena.jpg, clouds/, flight/, props/, loewy/, maya-spectrum/
```

## Running Locally

> **Important:** Asset and chunk paths in this Next.js static export are configured with the `/applied-imagination/` base prefix, so serve it from the **parent folder** (`Clone web 2`):

```bash
# Run from the parent workspace folder (d:\UPDATE\New folder\Clone web 2)
python -m http.server 8765
```

Then open [http://localhost:8765/applied-imagination/](http://localhost:8765/applied-imagination/) in your browser.
