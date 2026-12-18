# JUNGLE — Studio Yann Do (Clone)

A faithful front-end clone of [https://www.yanndo.com/](https://www.yanndo.com/), built with **Vanilla HTML, CSS, JavaScript**, the **Web Animations API**, and the **Web Audio API** (zero external JS libraries), with all original fonts, SVG artwork, and project media stored locally.

## Features

- **Intro Loading Screen:**
  - Expanding dotted conveyor belt (`#ibelt`) synchronized with content loading.
  - Sequential letter-by-letter drop physics for `JUNGLE`, floating dotted slab (`#islab`), `Yann Do`, and `STUDIO` (with `T` tipping against `S` and `O` rolling into the gap between `n` and `D`).
  - Conveyor exit transition on desktop (`> 760px`) and split-trapdoor drop on mobile (`<= 760px`), plus click-to-skip.
- **Two-Belt Conveyor Homepage (`WORK`):**
  - Upper thumbnail queue behind `#gate` that tips and drops projects onto the lower conveyor belt with squash-and-stretch physics.
  - Click any thumbnail on the upper belt to trigger the overhead wire claw (`clawPick`) and drop it onto the lower belt.
  - Hover over cards on the lower belt to reveal the `Fig.` caption badge and slow down the belt.
  - Multi-select category filters (`ALL` + 11 categories) with animated claw removal/insertion.
  - Speed control via mouse wheel, horizontal drag, or `ArrowUp` / `ArrowDown` / `ArrowRight`.
- **Controls (`+` Menu) & Theme:**
  - Live `Europe/Zurich` studio clock with `Open` / `Closed` status indicator.
  - Quick `Call` and `Mail` actions, `Sound on/off` (8-bit Web Audio synthesis), and `Day` / `Night` theme toggle (`#F5F3EE` / `#2E2E36` in light mode; `#121116` / `#E0DCCF` in dark mode).
- **`INFO` View:**
  - Split-flap animated headers for `01 STUDIO` (with clickable capabilities), `02 PROCESS`, `03 TEAM` (animated SVG avatars), `04 CLIENTS` (alphabetical A–Z index), and `05 CONTACT`.
  - Interactive thermal receipt printer in `05 CONTACT` — drag the printed ticket upward to tear it off and copy `info@yanndo.com` to your clipboard.
- **Mobile Chute View (`<= 760px`):**
  - Vertical trapdoor showcase with tap/swipe navigation and bottom tab bar.

## Project Structure

```text
.
├── index.html          # Main document (intro, stage, navigation, mobile chute/sheet)
├── styles.css          # Theme tokens, intro, conveyor machine, INFO, and mobile styles
├── app.js              # Intro choreography, physics simulation, claws, INFO & printer logic
├── content.json        # Studio copy, hours, contact info, categories, and 31 projects
├── fonts/
│   ├── fonts.css
│   ├── OriginalSans-Three-Web.woff2
│   └── StyreneB-Regular-Web.woff2
├── intro/
│   ├── JUNGLE.svg
│   ├── STUDIO.svg
│   └── YANNDO.svg
├── team/
│   ├── bastien.svg
│   ├── clara.svg
│   ├── pierre.svg
│   └── yann.svg
└── work/               # 32 local project images and videos (.webp, .png, .jpg, .mp4)
```

## Running Locally

Start a local static server inside `yanndo/` (or from the parent workspace):

```bash
python -m http.server 8765
```

- If started inside `yanndo/`, open [http://localhost:8765/](http://localhost:8765/)
- If started from the parent folder, open [http://localhost:8765/yanndo/](http://localhost:8765/yanndo/)

> **Note:** Opening `index.html` directly via `file://` is also supported via inline fallback data and SVG strings in `app.js`.
