![OpenGestalt — 12 Autonomous Multi-Domain Visual Worlds](docs/assets/hero-banner.png)

# OpenGestalt (v4.10 — SwiftUI Bridge, App Icon QA, Proactive Portfolio Whitespace & One-Command Epoch Eval)

> Maintained at [`Heoooooon/opengestalt`](https://github.com/Heoooooon/opengestalt) — continued under the MIT License from [`minpeter/opengestalt`](https://github.com/minpeter/opengestalt) (`3391b1a`).

**Closed-loop Reinforcement Learning (RL) design harness for coding agents — across HTML, React (`.jsx`/`.tsx`), SwiftUI native iOS apps, Presentation Decks, Brand Guidelines, Full-Page Websites, Live URLs, and Motion UI.**  
Zero npm dependencies. Builds on v4.8 Adaptive Platform-UX Rubrics (`--auto-rubric`), Context-Aware Evaluation Profiles (`editorial-showcase` | `product-ui` | `system-polish`), Executable Taste Canvas (`--steal-dna --canvas-out`), Inline Human Branching Checkpoints (`--checkpoint` + `--record-choice`), and Multi-Critic Ensemble Jury with **native iOS & multi-app production workflow tools (v4.9–v4.10)**:
- **`--eval-epoch`** *(v4.10)* — One-command Epoch evaluation runner orchestrating `--check-code` → `--render` → `--audit-dom` → `--slop-gate` → `--score` → `--portfolio-guard` → `--checkpoint` into a unified `epoch-report.json`.
- **`--audit-icon`** *(v4.10)* — Pure-Node iOS App Icon QA auditing App Store resolution/opaque-alpha rules, iOS continuous squircle corner clipping (`|u|^4.6 + |v|^4.6 <= 1`), `60px`/`40px`/`29px` scale legibility, iOS 18+ Tinted monochrome luminance separation, wallpaper rim contrast, optional `--portfolio` 4.3 collision check, and a `900×356` visual contact sheet PNG (`--out-sheet`).
- **`--portfolio-map` & `--auto-rubric --portfolio`** *(v4.10)* — Proactively scans an existing shipped app portfolio BEFORE Epoch 0 to map dark/light polarity skew and 12-sector hue occupancy, injecting open color corridors and avoid-cluster guardrails directly into Stage 0 `eval-rubric.json` & `rl-config.json`.
- **`--export-swiftui`** *(v4.9)* — Extracts `:root` CSS tokens / Taste Canvas / JSON `organTokens` into compilable Swift 5.9 / iOS 17 SwiftUI design tokens (with WCAG contrast audit + optional `--forgekit` `ForgeTheme` / `ForgeStylePack` adapters).
- **`--compare-native`** *(v4.9)* — Pure-Node visual fidelity comparator between an approved HTML prototype render PNG and a real iOS Simulator / device capture PNG (polarity check, chroma-weighted OKLab palette distance, 64-bit dHash, Sobel edge-grid Pearson correlation, safe-area cropping, regional luminance drift, and optional 3-panel diff heatmap PNG).
- **`--portfolio-guard`** *(v4.9)* — Cross-app visual differentiation guard (App Store Guideline 4.3 & 4th-order mode-collapse protection) scanning shipped icons or screenshots for dHash / OKLab palette / edge-grid layout collisions.

> Most "anti-slop" design prompts fail because they trade **1st-Order AI Slop** (purple dark-mode SaaS cards) for **2nd-Order AI Slop** (warm cream paper + `Instrument Serif` + vermilion + fake receipts or Fake-Swiss corner-stamp telemetry), **3rd-Order AI Slop** (clean Swiss-grid `Header → Title → Box → 01/02/03 → Footer` wireframes), **4th-Order AI Slop** (RL mode collapse into a single critic-favored aesthetic or repetitive 2-column split across projects), or **"Busy AF" Scope Bloat** (`Contra D6.3` over-design & broken mobile reflow).  
> **OpenGestalt v4.7** replaces single-shot prompt vibes with a measurable closed-loop RL engine that climbs empirically toward real **Human-Pro** design distributions across radically distinct visual worlds, decks, brand systems, and spatial topologies (`Tail-Escape 91/100` across all 12 gallery worlds above).

---

## Why OpenGestalt? (The 4 Orders of AI Slop + Scope Bloat)

When we audited rendered designs across real **Human-Pro** sites (`Apple`, `Stripe`, `Teenage Engineering`, `Figma`, `The Pudding`, `Works in Progress`, `It's Nice That`, `Linear`, `Variant Gestalt`) plus curated `Deck.Gallery`, `BrandGuidelines.net`, and `Branding Style Guides` corpora vs. default LLM outputs and prompt-engineered "editorial" harnesses, we found five distinct failure attractors:

| Failure Mode | Visual Signature | Empirical Tell | How OpenGestalt v4.7 Defeats It |
|---|---|---|---|
| **1st-Order Slop** | Purple/indigo SaaS gradients, rounded cards, glowing orbs, emoji bullets | Low dynamic range, repetitive rounded card geometry | `--check-code` `slop1-*` rules + 10D Slop-1 attractor penalty |
| **2nd-Order Slop** | Warm cream paper + `Instrument Serif` + vermilion + fake CSS receipts/stamps, OR **Fake-Swiss corner-stamp clutter** (`01/04`, `01 / MARK`, `EDITION 01 / SEOUL` mono telemetry stamped in every corner) | Collapsed Hue Entropy (`~0.78 bits` vs. Human-Pro `1.38 bits`), overcrowded boxes (`flatBgRatio 0.55`), repetitive corner fraction/slash labels | 4 mandatory media channels + `slop2-*` rules + v4.6 `--audit-dom` corner-stamp detectors (`fraction-index-slop`, `numbered-slash-index-slop`, `mono-corner-stamp-slop`) & blind jury penalties |
| **2.5-Order Frontier Slop (Signal Inversion)** | **Unmotivated Lo-Fi / Retro Camouflage** — full-canvas 1-bit dithering, decorative ASCII/braille/block banners, full-viewport grain/CRT scanline overlays, cosmetic `"Ink & Paper"` light/dark rebranding | Masks low-craft blemishes under lo-fi noise and signals retro reassurance, while bypassing naive `160x160` monochrome/minimalist pixel bonuses | Causal `mediumJustification` check in `--validate-spec` + `--check-code` `slop2b-*` reflex rules (with domain-justified `gestalt-override`) + `--audit-dom` full-viewport noise/ASCII probes + 1:1 native-res `microOscillationIndex` pixel guard + Strip-Test blind jury exemption for genuinely justified domains (e.g. hardware RNG/hash visualization, CLI, e-ink) |
| **3rd-Order Slop** | Clean Swiss wireframe (`Header-Rule → Title → Center Box → 01/02/03 List → Footer-Rule`) + monospace English eyebrow chrome (`IN THIS ISSUE`, `PLATE 01`) | Curves nicely in isolation, immediately caught when placed next to real human work | `--check-code` `slop3-*` wireframe detector + **Human-Anchored Blind Turing Lineup (`--blind --anchors` / `--anchor-category`)** |
| **4th-Order Slop** | **RL Mode Collapse** — repeating one critic-favored winning aesthetic (e.g., Risograph halftone overprint) across every new project | High critic reward per-project, zero cross-project stylistic diversity | Blank Epoch 0 slate + **`winner-dna.json` 10D vector cooldown** + 9-lineage `--ref-sources --roulette` + `playbook.json` (`<= 5` behavioral insights, zero raw CSS) |
| **Scope Bloat & Fragile DOM** | "Busy AF" kitchen-sink sections, AI copy clichés, clipped `390x844` mobile layouts, `< 44px` tap targets, dense word-wall slides | Fails `Contra D6.3 Restraint` & mobile/slide usability despite decent desktop screenshot | Epoch 0 `scopeBudget` lock + Phase A `--validate-spec` + `--render --multi-view` + `--audit-dom` (including 16:9 slide audit & `R_dom` hard floor) |

---

## Architecture (v4.7): Profiles, Deck/Brand Calibration, Executable Taste Canvas & Ensemble Jury

OpenGestalt v4.7 combines five zero-dependency engineering pillars so agents absorb real human visual craft, break template gravity, and verify any modern web, deck, brand, or motion artifact:

1. **Context-Aware Evaluation Profiles & Inline Human Branching (`evalProfile` · `--checkpoint` · `--record-choice`)**:
   - Adapts scoring, divergence axes, and Turing anchors to the task: `editorial-showcase` (`0.65 R_pixel + 0.35 R_dom`, 6 spatial topologies), `product-ui` (`0.25 R_pixel + 0.75 R_dom`, calm pixel guardrail without chromatic entropy mandates, anti-skeuomorphism guard, functional `uiArchitecture` / `density` / `themeTone` divergence), and `system-polish` (`0.20 R_pixel + 0.80 R_dom` family cohesion).
   - `--checkpoint` generates labeled comparison sheets + `ask_question` payloads inline in chat after Epoch 0, and `--record-choice` evolves the user's persistent local `~/.config/gestalt/taste-profile.json` (optionally exportable via fail-closed privacy-audited `--prepare-contribution`).
2. **Deck & Brand Calibration, 9-Lineage Reference Roulette & Anti-Corner-Stamp Slop (v4.6)**:
   - Calibrates `presentation-deck` and `brand-guidelines` 10D Human-Pro manifolds (`brandAccentAxis` protecting stark mono + 1 vivid accent and whisper-minimal plates), adds `--ref-sources --roulette <N>` across 9 design lineages (`Deck.Gallery`, `BrandGuidelines.net`, `Branding Style Guides`, etc.) with `--blind --anchor-category`, audits 16:9 presentation slides individually (`<= 45` words/slide), and flags 2nd-order Fake-Swiss corner-stamp slop (`fraction-index-slop`, `numbered-slash-index-slop`, `mono-corner-stamp-slop`).
3. **Precision Visual/Video `--steal-dna`, Executable Taste Canvas & Stage 1 Auto-Injection (v4.7)**:
   - `--steal-dna <image|video|html|tsx|url> --canvas-out <dir>` extracts deterministic 10-cluster sRGB k-means area-share palettes (`sharePct`), labeled pixel measurement grids (`grid.png`, inspectable via `--pick-color` & `--crop-image`), URL rest/hover state diffs (`hoverDiffs[]`), `ffmpeg` video timing with **adaptive dark-UI cut detection** (active-pixel RGB delta + 64-bin active color histogram L1 so 65%+ black HUD videos detect real cuts without false positives on dark-canvas pans/flashes), 3–6 ultra-compressed numeric rules (`<= 130` chars, no hardcoded coordinates), and a copyright-isolated Shadow DOM **Taste Canvas** (`index.html` + `.gitignore` ignoring `source.*`).
   - `--check-canvas` enforces the header/token/width/reduced-motion/copyright gate fail-closed and captures 2x `?solo=<id>` piece shots.
   - Stage 1 `--validate-spec --taste-canvas <dir>/index.html` (or standalone `--taste-canvas <dir>/index.html --format prompt`) automatically strips viewer chrome (`--canvas*`) and injects `:root` design tokens + `numericRules` directly into `spec-report.json` (`tasteCanvas` & `builderHandoff[]`).
4. **Topology-Diverse `Art Director Tournament -> Universal Builder Swarm` & Multi-Critic Ensemble Jury (`gestalt-rollout` · `gestalt-reward`)**:
   - **Phase A & B**: Validates non-coding JSON specs via `--validate-spec --select-top <N> --require-wildcard`, synthesizes photography/cutouts via `--gen-assets` / `--gen-image --cutout` (API-key providers, or a logged-in Grok Build CLI `image_gen` via `grok-cli` when no API key exists) / `--cutout --trim --deshadow`, and renders/audits `.html`, `.jsx`/`.tsx` (zero-dependency compilation), `--full-page`, `--urls`, and `--audit-motion` (`R_motion` + filmstrips).
   - **Ensemble Jury (`--blind --jury` -> `--unblind` -> `--advantage --critics`)**: Shuffles hidden Human-Pro anchors across $K$ heterogeneous vision models, computes empirical `slopShift` and **Auto-Trust Weight $w_k$** per judge, tracks `interCriticStd`, merges overlapping `+A`/`-A` spatial boxes by IoU, and extracts live DOM `organTokens`.
5. **3-Speed Continual Learning Loop (`--distill`)** *(inspired by Variant Gestalt + Contra FDB + Truffle Continual Harness)*:
   - **Speed 1 (Within-Run)**: GRPO advantage (`A(x) = R(x) - mean(R)`) + Style Dropper `+A` `organTokens` DNA transfer (`Epoch 0 -> T`).
   - **Speed 2 (Cross-Run Playbook & Cooldown)**: `.gestalt/playbook.json` (merged with `~/.config/gestalt/playbook.json`) retains **at most `<= 5` high-`ΔR` behavioral insights per domain** with automatic **Stale Rule GC**, paired with `.gestalt/*/winner-dna.json` **10D vector cooldowns**.
   - **Speed 3 (Weight Distillation)**: `.gestalt/trajectories.jsonl` exports deduplicated `(rejected -> chosen, ΔR, generalizedLesson)` **DPO / FIPO** preference trajectories.

![OpenGestalt Closed-Loop RL & Blind Turing Architecture](docs/assets/rl-architecture.png)

---

## Verified Experimental Results

![Before to After Slop Descent — Two Empirical Proofs](docs/assets/slop-descent-showcase.png)

### Run 1 — Editorial Cover Evolution (`Old v2 → Epoch 0 → Epoch 1 → Epoch 2 Turing`)

| Stage | Best Slop ↓ (Contra 0–100) | Best Rubric ↑ | Tail-Escape ↑ | Blind Kimi K3 Turing Verdict |
|---|---:|---:|---:|---|
| Old v2 (2nd-Order Cream Slop) | ~48 | — | 62.1 (FAIL) | AI Slop Collapse (`HueEnt 0.78`) |
| RL Epoch 0 (12 variants, 4 channels) | 18 | 87 | 87.1 (PASS) | `Converged = false` (rainbow mesh caught at Slop 48!) |
| RL Epoch 1 (8 variants, GRPO update) | 11 | 94 | 94.2 (PASS) | `Converged = true` (caught 5px tangency & 3rd-order wireframe) |
| **RL Epoch 2 (v3.1 Anti-Wireframe)** | **6** | **94** | **91.9 (PASS)** | **2 / 6 Blindly Judged `HUMAN ✓` (Turing Gap `+3.5 pt` vs. Real Human Avg `2.5`)** |

### Run 3 — v4.3 Full 4-Epoch Closed-Loop Proof, Reference DNA, Wildcard & Studio RLHF

| Experiment | Upgrade Verified | Quantitative Evidence |
|---|---|---|
| **Exp 1 · Editorial Craft & Deshadowed Cutouts** | `--cutout --trim --deshadow` (edge decontamination + floor cast-shadow & foot-lip removal), `--audit-dom` Webfont/Orphan/Equal-Grid probes, blank-frame render retry | **Epoch 0 → 1 → 2 → 3 Blind Jury**: Mean `R 75.8 → 80.2 → 80.7 → 82.4 (+6.6)`, Best `R 81.7 → 83.9 → 85.2 → 88.6 (+6.9)`, Avg `Slop 51.0 → 33.1 (-17.9)`, `Tail-Escape 89.6 → 97.4`, `R_dom = 100/100` across all 4 topologies (`gpt-6.2-astra` independently hit `Slop 14 / Rubric 92`, Turing Gap `+3.3` on `c1_vessel_interleave`; 3-critic strict consensus `Slop 24.2` / `26.2`) |
| **Exp 2 · Reference DNA Stealer** | `--steal-dna <url|html|image>` + `--score --ref-dna` (`inspire` sweet-spot vs `avoid` distance guard) | 3-for-3 exact DNA alignment without cloning: `teenage-eng` `dist=1.788` (`sweet-spot`), `linear` `dist=1.663` (`sweet-spot`), `gestalt-stream` `dist=3.121` (`sweet-spot`), `avoid` mode accurately flags `avoid-too-close` vs `avoid-pass` |
| **Exp 3 · Wildcard Director & Batch Assets** | `--validate-spec --select-top 4 --require-wildcard` + `--gen-assets --cutout-trim` | Guarantees 1 boundary-breaking wildcard slot (`TopoDiv = 100%`), flags safe `editorial-split` pseudo-wildcards, deduplicates cached vs pending cutouts, and lifts `pairwiseDiversity10D` (`5.105 → 5.154`) |
| **Exp 4 · Zero-Dep Gestalt Studio + RLHF Loop** | `--studio <runDir> [--port 4173 \| --export-only]` + `--advantage --feedback` & `--validate-spec --feedback` | Live interactive gallery canvas (Epoch tabs, **Compare Epochs** diff view, Desktop / Live Iframe / Mobile 390px / Squint / Credit Wall, **Copy Mix Prompt**) + `POST /api/feedback` → `studio-feedback.json` steering `+6` winner boost / `-8` prune penalty & auto `next-epoch-mix.json` |

### Run 2 — Cold-Start New Topic (`Issue #07: AI Hardware & PCB`)

| Direction | Epoch 0 (Blind Turing) | Surgical RL Fix | Epoch 1 (Blind Turing) |
|---|---|---|---|
| **Dir B (Risograph Overprint)** | `FLOOR FAIL`, Slop **43**, Rubric **63** (`R = 0`) | Switched dark green×orange multiply mud to luminous fluorescent mint (`#56E4A5`) × vermilion (`#FA3A0C`) (`7.2:1` overprint contrast) | **`FLOOR PASS`, Slop `9` (-34), Rubric `92` (+29), `HUMAN ✓`** |
| **Dir A (Real PCB Photo)** | `PASS`, Slop **21**, Rubric **79** | Moved headline off busy PCB components into quiet lower matte desk zone | **`PASS`, Slop `12` (-9), Rubric `88` (+9), `0 Slop Masks`** |
| **Dir C (Project 7999 Tower)** | `PASS`, Slop **24**, Rubric **80** | Added 3-layer isometric contact/cast studio shadow + removed letter cutout trick | **`PASS`, Rubric `84` (+4), `rPixel = 85.2` (#1)** |

---

## Installation & Quick Start

**Requirements:** Node.js 20+ and a local Chromium-based browser (Chrome or Edge). **Zero `npm install` needed.**

### Option 1 — Install via `skills` CLI
```bash
npx skills add Heoooooon/opengestalt
```

### Option 2 — Cross-Harness Bootstrap (Claude Code / Codex / Gemini / Agents / T3 Code)
```bash
git clone https://github.com/Heoooooon/opengestalt.git

# Preview what will be linked without modifying disk:
node opengestalt/skills/gestalt-send/scripts/gestalt-rl.mjs --install-skills --dry-run

# Link skills into detected Agents, Claude, Codex and Gemini homes.
# Claude and Codex profiles may have an underscore followed by letters, digits or hyphens.
# Existing real directories are preserved unless --force is passed.
node opengestalt/skills/gestalt-send/scripts/gestalt-rl.mjs --install-skills

# Optionally also install Human-Pro Turing anchors globally into ~/.config/gestalt/anchors:
node opengestalt/skills/gestalt-send/scripts/gestalt-rl.mjs --install-skills --anchors-dir path/to/human-pro
```

### Optional Global Config (`~/.config/gestalt/`)
- **`image-providers.json`**: Register custom OpenAI-compatible `/v1/images/generations` routers (`https://` or trusted loopback/private `http://`; `baseUrl` with or without trailing `/v1` is normalized automatically; userinfo/query URLs rejected) with `models[]` fallback, `supportsTransparentBg[]`, and `mode: "prepend" | "strict"` allowlist (presence-only during `--probe-env`; runtime credentials resolved in-memory from `envVars` or `~/.pi/agent/models.json` / `auth.json` with secret redaction, fail-closed on malformed JSON). Project `.gestalt/image-providers.json` can only select approved router IDs/models or tighten to `strict` — it cannot redirect credentials to untrusted origins.
- **`anchors/`**: Global Human-Pro PNG references automatically discovered by `--probe-env` from any fresh workspace.
- **`taste-profile.json`**: Persistent per-user design taste memory (`evalProfile`-scoped 10D liked/rejected EMA centroids, preferred/avoided topologies & quadrants, `likedTraits[]`/`bannedTraits[]`, and domain→profile defaults) evolved incrementally by `--record-choice` and optionally exportable via `--prepare-contribution` (`community/taste-presets/`).
- **`playbook.json` & `defaults.json`**: Cross-workspace merged playbook (seeded automatically on first local `--distill`) and default role-specialized LLM routing (`directors`, `wildcardDirector`, `buildersByTopology`, `jury`, `polisher`).

### CLI Reference (`skills/gestalt-send/scripts/gestalt-rl.mjs`)

```bash
# 0. Full Machine Capability Discovery (renderer smoke test, custom image routers + 4-tier generators [presence-only, 0 leaked secrets],
#    CJK/webfont reachability, media tools, Turing anchors, winner-dna.json 10D vectors, taste-profile.json, and merged playbook.json)
node skills/gestalt-send/scripts/gestalt-rl.mjs --probe-env --cwd . --out .gestalt/<slug>/env-probe.json

# 0b. Curated Reference Roulette (v4.6) & Precision Image/Video/URL Taste Canvas Extraction + Gate (v4.7)
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --ref-sources --category presentation-deck --roulette 4 --cwd .

node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --steal-dna <image|video|html|tsx|url> \
  --out .gestalt/<slug>/ref-dna.json \
  --canvas-out .gestalt/<slug>/taste-canvas [--fps 10]

node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --check-canvas .gestalt/<slug>/taste-canvas/index.html \
  --out .gestalt/<slug>/taste-shots

# Optional precision pixel tools & standalone Stage 1 builder prompt export:
node skills/gestalt-send/scripts/gestalt-rl.mjs --pick-color .gestalt/<slug>/taste-canvas/source.png 120,80 420,240
node skills/gestalt-send/scripts/gestalt-rl.mjs --crop-image .gestalt/<slug>/taste-canvas/source.png 100,60,240,160 --out .gestalt/<slug>/crop.png --zoom 4
node skills/gestalt-send/scripts/gestalt-rl.mjs --taste-canvas .gestalt/<slug>/taste-canvas/index.html --format prompt

# 1. Phase A Art Director Spec Gate (zero HTML/CSS, topology/UI-axis diversity, wildcard slot, optional --taste-canvas :root + numericRules auto-injection)
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --validate-spec .gestalt/<slug>/epoch-0/specs \
  --scope .gestalt/<slug>/rl-config.json \
  --profile editorial-showcase \
  [--taste-canvas .gestalt/<slug>/taste-canvas/index.html] \
  --select-top 4 --require-wildcard \
  --out .gestalt/<slug>/epoch-0/spec-report.json

# 1b. Zero-Dependency Foreground Alpha Cutout (rembg CLI -> Chrome Canvas adaptive matte + trim + floor-shadow removal)
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --cutout .gestalt/<slug>/epoch-0/variants/assets/raw_subject.jpg \
  --out .gestalt/<slug>/epoch-0/variants/assets/subject_cutout.png \
  --mode auto --tolerance 34 --feather 2 --trim --deshadow

# 2. Static Code & Scope Gate (catches 1st–3rd order slop + scopeBudget violations)
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --check-code .gestalt/<slug>/epoch-0/variants/*.html \
  --scope .gestalt/<slug>/rl-config.json

# 3. Multi-Viewport Headless Render (1440x900 desktop + 390x844 mobile reflow)
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --render .gestalt/<slug>/epoch-0/variants \
  --out .gestalt/<slug>/epoch-0/renders \
  --multi-view

# 4. Deterministic Multi-View DOM Audit (WCAG contrast, 390x844 overflow, >= 44px touch targets, D6.3 restraint, copy anti-slop)
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --audit-dom .gestalt/<slug>/epoch-0/variants \
  --out .gestalt/<slug>/epoch-0/dom-audit.json \
  --scope .gestalt/<slug>/rl-config.json

# 5. Deterministic Craft Score (0.65 * R_pixel + 0.35 * R_dom + 10D cooldown distance + Tail-Escape) & 180px Squint Strip
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --score .gestalt/<slug>/epoch-0/renders \
  --dom .gestalt/<slug>/epoch-0/dom-audit.json \
  --out .gestalt/<slug>/epoch-0/score.json

node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --squint .gestalt/<slug>/epoch-0/renders \
  --out .gestalt/<slug>/epoch-0/renders/squint.png

# 6. Human-Anchored Blind Turing Lineup (shuffles candidates + real Human-Pro PNGs anonymously)
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --blind .gestalt/<slug>/epoch-0/renders \
  --out .gestalt/<slug>/epoch-0/blind-turing \
  --anchors path/to/human-ref-1.png path/to/human-ref-2.png \
  --prefix T --seed epoch-0

# 7. Unblind Critic Batches & Separate Human Anchors
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --unblind .gestalt/<slug>/epoch-0/blind-turing/blind-map.json \
  --batches .gestalt/<slug>/epoch-0/critic-batch-1.json .gestalt/<slug>/epoch-0/critic-batch-2.json \
  --out .gestalt/<slug>/epoch-0/critic.json

# 8. Anchor-Calibrated Reward R(x), GRPO Advantage A(x), Style Dropper organTokens & Credit Wall
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --advantage .gestalt/<slug>/epoch-0/score.json \
  --critic .gestalt/<slug>/epoch-0/critic.json \
  --dom .gestalt/<slug>/epoch-0/dom-audit.json \
  --variants .gestalt/<slug>/epoch-0/variants \
  --renders .gestalt/<slug>/epoch-0/renders \
  --out .gestalt/<slug>/epoch-0/eval \
  --history .gestalt/<slug>/rl-history.json \
  --epoch 0

# 8b. Inline Human Branching Checkpoint (generates labeled checkpoint-sheet.png + ask_question payload) & Local Taste Evolution
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --checkpoint .gestalt/<slug>/epoch-0 --profile product-ui

node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --record-choice --run .gestalt/<slug> --epoch 0 --pick <winner-id> \
  --tags-like hairline-minimal,tabular-nums --tags-dislike fake-hardware-dials \
  --profile product-ui --domain telemetry-dashboard

# 8c. Local Interactive Gestalt Studio (Epoch Compare, Live Iframe, Squint, Credit Wall & studio-feedback.json RLHF loop)
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --studio .gestalt/<slug> --port 4173 [--export-only --out .gestalt/<slug>/studio.html]

# 9. Continual Learning Distillation & Opt-In Privacy-Audited Upstream Contribution
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --distill .gestalt/<slug> \
  --playbook .gestalt/playbook.json \
  --trajectories .gestalt/trajectories.jsonl \
  --domain <domain>

node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --prepare-contribution --profile product-ui --domain telemetry-dashboard \
  --out .gestalt/<slug>/contribution [--apply-to-repo /path/to/opengestalt]

# 10. SwiftUI Token Export & Native Simulator Fidelity Verification (v4.9 — zero Chrome, pure Node.js)
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --export-swiftui .gestalt/<slug>/epoch-0/variants/winner.html \
  --name AppDesign [--forgekit] --out Sources/Design/AppDesignTokens.swift

node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --compare-native \
  --prototype .gestalt/<slug>/epoch-0/renders/winner.png \
  --native screenshots/simulator-home.png \
  --diff-out .gestalt/<slug>/native-diff.png \
  --out .gestalt/<slug>/native-compare.json --strict

# 11. Portfolio-Wide Visual Differentiation Guard, Proactive Whitespace Map, App Icon QA & One-Command Epoch Eval (v4.9–v4.10)
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --portfolio-map ./apps --kind both --out .gestalt/<slug>/portfolio-map.json

node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --auto-rubric --prompt "<app brief>" --platform ios-liquid-glass \
  --portfolio ./apps --exclude <current-app-slug> \
  --merge-scope .gestalt/<slug>/rl-config.json --out .gestalt/<slug>/eval-rubric.json

node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --eval-epoch .gestalt/<slug>/epoch-0 --size 390x844 --strict

node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --audit-icon Sources/Assets.xcassets/AppIcon.appiconset/Icon-1024.png \
  --portfolio ./apps --exclude <current-app-slug> \
  --out-sheet .gestalt/<slug>/icon-audit-sheet.png --strict

node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --portfolio-guard \
  --candidate .gestalt/<slug>/epoch-0/renders \
  --portfolio ./apps \
  --exclude <current-app-slug> \
  --out .gestalt/<slug>/portfolio-guard.json --strict
```

---

## Included Skills (`skills/`)

| Skill | Role (v4.7) |
|---|---|
| `gestalt-init` | Runs `--probe-env` (renderer smoke test, custom image routers + 4-tier generators with zero secret leakage, fonts, media tools, Turing anchors, `winner-dna.json` 10D cooldowns, local `taste-profile.json`, and merged `playbook.json`), runs `--ref-sources --roulette` and precision `--steal-dna --canvas-out` / `--check-canvas`, selects `evalProfile`, configures role routing & Ensemble Jury, locks `scopeBudget`, and writes `rl-config.json`. |
| `gestalt-rollout` | Executes the Profile- & Taste-Aware `Art Director Tournament -> Universal Builder Swarm` rollout: gates non-coding JSON specs with topology or functional UI-axis diversity (`--validate-spec --profile --select-top --require-wildcard`), auto-injects Taste Canvas `:root` tokens + `numericRules` via `--taste-canvas`, synthesizes photography & deshadowed cutouts (`--gen-assets`, `--cutout --trim --deshadow`), builds HTML/React `.tsx`/Deck/Brand/Full-Page/Motion artifacts, and runs `--check-code`, `--render --multi-view`, `--audit-dom` (including 16:9 slide audit & Fake-Swiss corner-stamp slop detection), and `--audit-motion`. |
| `gestalt-reward` | Runs Profile- & Category-Aware Evaluation: scores each artifact against its matching Human-Pro manifold (`editorial-landing`, `full-bleed-poster`, `app-workspace`, `mobile-showcase`, `hardware-instrument`, `presentation-deck`, `brand-guidelines`) with local taste affinity, runs `--blind --anchor-category --jury` + `--unblind` + `--advantage --critics` (Human-Anchor Auto-Trust Weighting + IoU mask fusion + live DOM `organTokens`), and pauses for an **Inline Human Branching Checkpoint** (`--checkpoint` -> inline previews + `ask_question` -> `--record-choice`). |
| `gestalt-update` | Evaluates quantitative convergence (`floorPass && domFloorPass`, `Best R >= 85`, calibrated `Slop <= 15`, topology-fused `Tail-Escape >= 75`, plus human checkpoint approval), constructs Epoch `t+1` policy updates, or ships polished deliverables, persists `winner-dna.json`, runs `--distill`, and offers opt-in privacy-audited upstream taste contribution (`--prepare-contribution`). |
| `gestalt-send` | Master end-to-end Gestalt-RL v4.7 closed-loop orchestrator. |

---

## 한국어 요약 (Korean Overview)

**OpenGestalt v4.7**은 AI 디자인이 빠지는 **1~4차 슬롭(보라색 SaaS · 크림+세리프 모노컬처 · 페이크 스위스 코너 스탬프 · 스위스 와이어프레임 · 단일 스타일/2컬럼 스플릿 붕괴)**과 **과잉 설계(`scopeBudget` / `Contra D6.3` 위반) · 모바일 붕괴 · 정적 단일 화면 한계**를 모두 해결하는 **무의존성(Zero-Dependency) 멀티포맷 폐루프 RL 디자인 하네스**입니다.

- **컨텍스트별 평가 프로필 & 인라인 인간 분기 체크포인트 (`evalProfile` · `--checkpoint` · `--record-choice`):** 작업 성격에 맞춰 `editorial-showcase`, `product-ui`(차분한 대시보드 보호 및 기능 축 발산), `system-polish` 프로필을 분리하고, Epoch 0 직후 채팅 인라인 미리보기 + `ask_question`으로 사용자의 방향 선택을 받아 로컬 `~/.config/gestalt/taste-profile.json`을 지속 진화시킵니다(선택적 프라이버시 감사 후 `--prepare-contribution`으로 커뮤니티 프리셋 기여 가능).
- **프레젠테이션 덱·브랜드 가이드 캘리브레이션 & 코너 스탬프 슬롭 차단 (v4.6):** `presentation-deck` / `brand-guidelines` 10D Human-Pro 매니폴드(`brandAccentAxis`), 9-계보 `--ref-sources --roulette`, 16:9 슬라이드별 DOM 감사, 2차 Fake-Swiss 코너 스탬프 슬롭(`01/04`, `01 / MARK`, 코너 모노 태그 남발) 자동 탐지를 지원합니다.
- **정밀 시각/영상 `--steal-dna`, 실행 가능한 Taste Canvas & Stage 1 자동 주입 (v4.7):** 이미지·영상(`ffmpeg` + 어두운 UI 적응형 컷 탐지)·URL(rest/hover 차분)에서 면적 비중 팔레트(`sharePct`), 픽셀 좌표 격자(`grid.png`, `--pick-color`, `--crop-image`), 초압축 수치 규칙, 저작권 격리 Shadow DOM Taste Canvas(`--canvas-out`, `--check-canvas`)를 추출하고, Stage 1 `--validate-spec --taste-canvas <dir>/index.html`로 `:root` 토큰과 `numericRules`를 빌더 핸드오프에 자동 주입합니다.
- **유니버설 포맷 · 투명 컷아웃 · 다중 심사위원 앙상블(`--critics`) · 3속도 지속 학습(`--distill`):** `.html`, `.jsx`/`.tsx`, `--full-page`, `--urls`, `--audit-motion`, `--cutout --trim --deshadow`를 지원하며, 인간 프로 앵커 기반 자동 신뢰도 가중치($w_k$) 앙상블 심사와 `playbook.json` · `trajectories.jsonl` 증류까지 폐루프로 완결합니다.

---

## License

[MIT](LICENSE) © 2026 minpeter, © 2026 Heoooooon

The reference images in `evals/` are third-party work kept for evaluation only and are not covered by the MIT license; see [`evals/gestalt-live-2026-12/README.md`](evals/gestalt-live-2026-12/README.md#rights).
