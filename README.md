# IS 201 Campus Surveillance Simulator

Panic! at the Data Breach · IS 201 Computer Ethics · Technology and Society Ethics Simulator.

Plain HTML, CSS and JavaScript. No build step, no dependencies; every path is relative so it works from a GitHub Pages `/repo-name/` subpath.

| File | Purpose |
|---|---|
| `index.html` | Home: group, members, scenario overview, video slot |
| `simulator.html` | Decisions, 8 indicators, generated explanations, rules firing, simulated feed |
| `model.html` | Calculation, variables, indicators, rules register, interactions, assumptions, hypothetical values |
| `references.html` | References, AI use declaration, contributions table |
| `js/data.js` | **Single source of truth**: variables, indicators, rules, interactions, presets. Edit values here. |
| `js/engine.js` | Scoring engine (baseline 50 + effects, capped 0–100) |
| `js/feed.js` | Simulated (fake) event feed |
| `js/sim.js`, `js/model-page.js`, `js/pages.js` | Page scripts (all content generated from `data.js`) |
| `js/doc-text.js` | Verbatim excerpts from the group draft doc |
| `js/config.js` | `YOUTUBE_VIDEO_ID` for the Home page video |

Values with `hyp: true` in `js/data.js` are hypothetical (the doc gives only a direction) and are labelled in the UI. Search the pages for `TODO for group` to find content the group still has to write.

Run locally: `python3 -m http.server` in this folder.

## Simulator additions

- **Compare mode** on `simulator.html`: Pin as A, then change decisions as B. Side-by-side scores, signed deltas, differing variables, and the rules/interactions whose effects differ. Swap, Load A, and Clear pin.
- **Indicator trace**: click or keyboard-activate a score to see every rule and interaction that fired, with baseline, sum, cap and final score. Escape closes. Matching rows in the rules table are highlighted.
- **Presets**: Neutral, the doc's recommended setup (on-premises and edge), Privacy first, and Widest reach. Each has a one-line rationale. Privacy first and the two recommended hosting variants include judgement calls for the group to confirm.
