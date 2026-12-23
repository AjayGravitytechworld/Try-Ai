# Loopsii Website Clone (HTML, CSS, JS + WebGL2)

A faithful front-end clone of [loopsii.com](https://loopsii.com/) built with **HTML5, CSS3, Vanilla ES6+ JavaScript, GLSL Shaders, Lottie, Lenis, OGL, and GSAP**.

---

## 1. Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## 2. Languages Used

| Language | Where Used | Purpose |
| :--- | :--- | :--- |
| **HTML5** | `index.html` | Semantic page structure for all 14 sections, inline geometric SVGs, feature card icons, and accessibility attributes. |
| **CSS3** | `css/main.css`, `css/app-demo.css` | Design tokens (`:root` colors, fluid `--spacing`, cubic-bezier easings), `@font-face` variable fonts (`Saans VF`, `Caveat VF`, `Geist Mono`), responsive breakpoints, grid hairlines, 3D transforms, and Sample Workspace styles. |
| **JavaScript (ES6+ Modules)** | `js/main.js`, `js/**` | Vanilla modular architecture (`EventEmitter`, `Sizes`, `Time`, `Scroll`, `Loader`, section controllers, interactive workspace, and WebGL wrappers) with zero runtime UI framework overhead. |
| **GLSL (ES 3.00 / WebGL2)** | `js/gl/*.js`, `js/modules/ClockWebGL.js`, `js/sections/Distraction.js` | Custom vertex and fragment shaders for fluid simulation, interactive grid, page-curl 3D mesh, Gaussian portrait blur, video-to-pixel/cross footer, and GPU physics simulation. |
| **JSON (Lottie)** | `public/lotties/*.json` | Vector animation data for the preloader and brand `OO` loop icon (`logo.json`, `logo-left.json`, `logo-right.json`, `logo-loop.json`). |

---

## 3. Libraries & Plugins Used

| Library | Version | Role & Used Plugins |
| :--- | :--- | :--- |
| **GSAP** (`gsap`) | `^3.15.1` | Core animation timelines, scroll-linked motion, text splitting, SVG morphing, path drawing, and orbital paths.<br>• `ScrollTrigger` — Pinning, scrubbing, reveal triggers, sticky stacking<br>• `SplitText` — Character/word/line animations & cursor weight hover<br>• `MorphSVGPlugin` — Hero geometric tile morphing & button arrow morphs<br>• `DrawSVGPlugin` — Hover connector arrows & 18 animated feature card icons<br>• `MotionPathPlugin` — Orbiting icons around the Intro loop circle<br>• `CustomEase` — Custom cubic-bezier easing curves for feature icon motion |
| **OGL** (`ogl`) | `^1.0.11` | Minimal WebGL2 abstraction (`Renderer`, `Camera`, `Transform`, `Program`, `Mesh`, `Plane`, `Triangle`, `RenderTarget`, `Texture`, `Vec2`, `Vec3`, `Vec4`, `Color`, `Quat`). |
| **Lenis** (`lenis`) | `^1.3.32` | Smooth vertical wheel/touch scrolling (`lerp: 0.1`) synchronized with `gsap.ticker` and `ScrollTrigger.update`, with `data-lenis-prevent` inside the interactive workspace. |
| **Lottie-Web** (`lottie-web`) | `^5.13.0` | Renders `/lotties/*.json` SVG animations with frame-accurate segment playback (`logo-left`, `logo-right`, `logo-loop`, `logo`). |
| **Vite** (`vite`) | `^8.4.5` | Development server with HMR and production ES module bundler. |

---

## 4. Section-by-Section Animation & Effect Guide

| # | Section / Component | Animation / Visual Effect | Tech / Library / File |
| :--- | :--- | :--- | :--- |
| **0** | **Intro Preloader** | Corner dots & hairlines assemble a center box, `000 -> 100` counter climbs, Lottie `OO` halves merge and fly into the hero/intro mark, lime sheet slides up (`power3.inOut`), and hero grid cells pop in radially. (`is-repeat` shortens on reload.) | GSAP (`SplitText`), Lottie-Web (`js/core/Loader.js`) |
| **1** | **Floating & Morphing Nav** | Slides down after loader; shrinks padding/CTA at `100px` scroll (`.is-mini`), narrows pill at `150px` (`.is-compact`), inverts colors over the dark section, and morphs into the centered Footer Card on scroll (`[data-footer-trigger]`) with hairline borders, corner dots, and legal bar. | GSAP + `ScrollTrigger` (`js/modules/Nav.js`, `js/modules/NavMorph.js`) |
| **2** | **Buttons & Weight Hover** | Multi-layer color wipe (`--progress` 0→1 across sage/sky/apricot/lime), tilted `SplitText` char wobble, and `MorphSVG` diagonal arrow exit/re-entry. Headings also interpolate variable font weight (`wght` up to `900`) near cursor. | GSAP (`SplitText`, `MorphSVGPlugin`), CSS variable fonts (`js/modules/Button.js`, `js/modules/WeightHover.js`) |
| **3** | **Global Fluid & Grid Background** | Navier-Stokes WebGL2 mouse-trail simulation (`Fluid.js`) lights up scroll-synced pink hairline grid lines (`#FF6E6E`) and bands behind specific sections. | OGL + GLSL ES 3.00 (`js/gl/Fluid.js`, `js/gl/Grid.js`, `js/sections/gridBand.js`) |
| **4** | **Hero (`11×3` Grid + Headline)** | Shuffling & morphing `11×3` SVG geometric tiles, cursor radial spotlight scaling, hairline frame clipping, and cycling headline phrases flashing brand colors via `SplitText`. | GSAP (`MorphSVGPlugin`, `SplitText`) (`js/sections/Hero.js`, `js/core/heroShapes.js`) |
| **5** | **Intro ("What is Loopsii")** | Scroll-scrubbed coral circle travels from Hero into Intro (`--reveal`) while 6 icon shapes scale in and continuously orbit along `#intro-orbit-path`. | GSAP (`ScrollTrigger`, `MotionPathPlugin`, `SplitText`) (`js/sections/Intro.js`) |
| **6** | **Dark Pinned Pain-Points** | Rounded dark frame over a two-pass GPU Gaussian-blurred portrait (`cover.webp`); giant parentheses `( ... )` expand while 11 pill tags pop in from center outward; top nav inverts to white. | OGL + GLSL blur shader, GSAP `ScrollTrigger` (`js/sections/Distraction.js`) |
| **7** | **Workspace Showcase** | Lime WebGL cell-reveal transition (`Reveal.js`) behind `"That's why Loopsii exists"` leading into the interactive Sample Workspace (`Home`, `Tasks` 5-col Kanban, `Projects` stage filters, live `Start Timer`, `+ New` menu, `Ask Loopsii` chat drawer, and `Show tour` walkthrough). | OGL + GLSL (`js/gl/Reveal.js`), GSAP (`js/sections/AppDemoSection.js`), Vanilla JS (`js/modules/AppDemo.js`) |
| **8** | **Cost Comparison ("copy-paste tax")** | 6 tool cards swap dynamically between competitor stacks (`$888+` / `$923+`) with live sum counter, hover `DrawSVG` connector arrows, rotating 6-pill `"Client project"` loop diagram, and `$120/yr` offer reveal. | GSAP (`ScrollTrigger`, `DrawSVGPlugin`, `SplitText`), Lottie-Web (`js/sections/Stack.js`) |
| **9** | **6 Sticky Stacking Cards** | Cards stack with 3D `rotateX(-8deg)` depth scaling, progressive shading, and 6 live animated widgets:<br>1. **Income Gauge**: Live SVG arc & needle drifting toward `$10,000` goal<br>2. **Chapters Board**: Animated `You` & `Client` cursors dragging cards & changing priority<br>3. **Projects Timeline**: Scrolling Gantt bars, live availability (`Free ≈ 15 hrs/mo`), checkmark completions<br>4. **Change Requests**: 3D perspective feed with `$` counter & billable pills<br>5. **Claude MCP Agent**: Typing questions, spinning tool chips, transcript quotes<br>6. **Dictation**: Live speech meter bars & filler-word (`um`/`uh`) cleanup across Mail, Slack, Claude, Notion | GSAP (`ScrollTrigger`), Custom JS/CSS (`js/sections/Highlights.js`) |
| **10** | **Stacked Project Folders** | 13+ overlapping SVG folders continuously cycle vertically and spread apart on cursor hover (`quickTo`). | GSAP (`quickTo`), Grid band (`js/sections/Folders.js`) |
| **11** | **What's Included (18 Features)** | 3D perspective card entrance (`rotationX: -65`, `z: -500`), hover description reveal (`SplitText` line swap), and 18 bespoke looping SVG icon animations (`DrawSVGPlugin` + `CustomEase`). | GSAP (`DrawSVGPlugin`, `CustomEase`, `SplitText`, `ScrollTrigger`) (`js/sections/Features.js`, `js/modules/FeatureIcon.js`) |
| **12** | **Testimonials Carousel** | Infinite draggable & wheel-scrollable virtual slider with SVG ticket-notched card clipping, photo parallax, masked line-by-line quote transitions, and `01 / 05` vertical counter strip. | Custom Virtual Slider + GSAP (`SplitText`, `MorphSVGPlugin`) (`js/modules/Testimonials.js`) |
| **13** | **Pricing (3D Paper Page-Curl)** | Real-time WebGL2 3D deformable mesh curling & flipping the Monthly (`#c4f041` `$12`) ↔ Yearly (`#bce6fa` `$10`) card with corner peek on toggle hover, specular lighting, and dynamic shadow. | OGL + GLSL ES 3.00 + GSAP (`js/gl/Paper.js`, `js/modules/Pricing.js`) |
| **14** | **Roadmap Wheel** | Scroll-driven circular arc wheel rotating `LOOP 01–04` cards along a curved dashed track with velocity-reactive gradient glow. | GSAP (`ScrollTrigger`) (`js/sections/Roadmap.js`) |
| **15** | **Counter & Physics Clock** | `333 freelancers` eased count-up + WebGL2 ping-pong FBO physics simulation of **84** colorful geometric shapes colliding inside the clock rim, swept by live hands (`11×` speed) and mouse fluid splats. | OGL + GLSL ES 3.00 FBO physics (`js/modules/Clock.js`, `js/modules/ClockWebGL.js`, `js/modules/Counter.js`) |
| **16** | **FAQ & Outro** | Exclusive accordion with layout height reservation + staggered `"Shipped weekly, shaped by you"` display wave. | GSAP (`ScrollTrigger`) (`js/sections/Faq.js`, `js/sections/Outro.js`) |
| **17** | **Footer Video-to-Cross Shader** | Reads dual-pane color + depth video (`/video/footer.mp4`) in WebGL2 and renders two seated silhouettes from `+` cross glyphs & skin-tone blocks over a dotted sky-blue canvas perturbed by mouse fluid. | OGL + GLSL ES 3.00 (`js/gl/Footer.js`) |

---

## 5. Folder Structure

```text
├── index.html                  # Full landing page HTML
├── package.json                # Dependencies (gsap, lenis, lottie-web, ogl, vite)
├── vite.config.js              # Vite configuration
├── public/
│   ├── favicon.svg
│   ├── dashboard/              # Workspace UI SVG icons
│   ├── folders/                # Folder tab SVGs (196..209)
│   ├── fonts/                  # Saans VF, Caveat VF, Geist Mono (.woff2)
│   ├── highlights/             # Widget & cursor SVGs
│   ├── images/                 # cover.webp, photo-1.webp, photo-2.webp
│   ├── lotties/                # logo.json, logo-left.json, logo-right.json, logo-loop.json
│   ├── testimonials/           # Portrait WebP images
│   └── video/                  # footer.mp4 (color + depth map video)
├── css/
│   ├── main.css                # Design system, layout, typography & section CSS
│   └── app-demo.css            # Interactive Sample Workspace styles
└── js/
    ├── main.js                 # App bootstrapper & module/section loader
    ├── core/                   # EventEmitter, Sizes, Time, Scroll, Loader, Lottie, GPU utils
    ├── gl/                     # Fluid, Grid, Reveal, Paper, Footer, World, GL
    ├── modules/                # Nav, NavMorph, Button, WeightHover, FeatureIcon, Clock, Testimonials, Pricing, Counter, Cookies, AppDemo
    └── sections/               # Hero, Intro, Distraction, AppDemoSection, Stack, Highlights, Folders, Features, Roadmap, Faq, Outro
```
