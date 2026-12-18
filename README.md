# IS 201 Campus Surveillance Simulator

Panic! at the Data Breach · IS 201 Computer Ethics · Technology and Society Ethics Simulator.

**View the website:** [notnoobdude.github.io/is201-campus-surveillance](https://notnoobdude.github.io/is201-campus-surveillance/)

Plain HTML, CSS and JavaScript. No build step, no dependencies; every path is relative so it works from a GitHub Pages `/repo-name/` subpath.

| File | Purpose |
|---|---|
| `index.html` | Home: group, members, scenario overview, embedded video |
| `simulator.html` | Decisions, 8 indicators, generated explanations, rules firing, simulated feed |
| `model.html` | Calculation, variables, indicators, rules register, interactions, assumptions, hypothetical values |
| `references.html` | References, AI use declaration, contributions table |
| `js/data.js` | **Single source of truth**: variables, indicators, rules, interactions, presets. Edit values here. |
| `js/engine.js` | Scoring engine (baseline 50 + effects, capped 0–100) |
| `js/feed.js` | Simulated (fake) event feed |
| `js/sim.js`, `js/model-page.js`, `js/pages.js` | Page scripts (all content generated from `data.js`) |
| `js/doc-text.js` | Verbatim excerpts from the group draft doc |
| `js/config.js` | `YOUTUBE_VIDEO_ID` for the Home page video |

Values with `hyp: true` in `js/data.js` are hypothetical (the doc gives only a direction) and are labelled in the UI.

## Installation

There is nothing to install or build. You only need a modern web browser (Chrome, Firefox, Edge or Safari). Git and a local web server are optional.

### 1. Get the files

Clone the repository:

```bash
git clone https://github.com/notnoobdude/is201-campus-surveillance.git
cd is201-campus-surveillance
```

Or download it as a ZIP from GitHub (**Code** > **Download ZIP**) and unzip it.

### 2. Run it locally

**Option A: open the file directly.** Double-click `index.html` to open it in your browser. All scripts load with relative paths, so the simulator works without a server.

**Option B: use a local server (recommended).** From the project folder, run one of these:

```bash
# Python 3
python3 -m http.server 8000

# or Node.js
npx serve .
```

Then open http://localhost:8000 (or the address `serve` prints). The embedded YouTube video plays more reliably from a server than from a `file://` page.

### 3. Deploy to GitHub Pages (optional)

1. Push the files to a public GitHub repository.
2. In the repository, go to **Settings** > **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose `main` and `/ (root)`, then **Save**.
4. After a minute or two the site is live at `https://<username>.github.io/<repository>/`.

### Changing the video

Set `YOUTUBE_VIDEO_ID` in `js/config.js` to the part of the YouTube link after `v=`.

## Simulator additions

- **Compare mode** on `simulator.html`: Pin as A, then change decisions as B. Side-by-side scores, signed deltas, differing variables, and the rules/interactions whose effects differ. Swap, Load A, and Clear pin.
- **Indicator trace**: click or keyboard-activate a score to see every rule and interaction that fired, with baseline, sum, cap and final score. Escape closes. Matching rows in the rules table are highlighted.
- **Presets**: Neutral, Recommended (30-day retention; on-premises storage with face matching on edge devices), Privacy first (same package with 15-day retention as a stricter contrast), and Widest reach. Each has a one-line rationale.
