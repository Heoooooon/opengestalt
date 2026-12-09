---
name: gestalt-rollout
description: Stage 1 of Gestalt-RL v4.8. Execute the Profile-, Platform-UX- & Taste-Aware `Art Director Tournament -> Universal Builder Swarm` rollout — diverging across 6 spatial topologies for `editorial-showcase` or functional UI axes (`uiArchitecture`, `density`, `themeTone`) + `aestheticFamily` for `product-ui`, auto-injecting `:root` tokens and `numericRules` from `--taste-canvas <dir>/index.html`, conditioning on local `~/.config/gestalt/taste-profile.json`, synthesizing foreground alpha cutouts via `--cutout`, and building/auditing HTML, React (`.jsx`/`.tsx`), Decks, Brand Systems, Full-Page Websites, Live URLs, and Motion UI.
---

# Gestalt Rollout (v4.8 — Adaptive Platform-UX Divergence, Taste Canvas Auto-Injection, Cutout Layering & Universal Swarm)

Generates Epoch `t` specs (`epoch-<t>/specs/`) and executable variants (`epoch-<t>/variants/` or live `--urls`) across **distinct spatial topologies** and **universal web/UI formats**.

## Phase A — Topology-Diverse Art Director Tournament (`epoch-<t>/specs/<id>.spec.json`)

1. Condition one or more distinct Art Director models on `abstractGoal`, `evalProfile`, `scopeBudget`, Stage 0 **Curated Reference Research & Executable Taste Canvas** (`--ref-sources --roulette <N>`, `ref-dna.json` `numericRules[]` + `:root` `--taste-*` tokens, and verified `taste-canvas/index.html` pieces when present, plus `antiClaudeSlopGrammar[]`), `activePlaybookInsights[]` (`<= 5`), local `tasteProfile` (`likedTraits[]` / `bannedTraits[]`), `cooldownStyles[]`, and `winnerDnaVectors[]` (plus human checkpoint picks/notes, `+A` `organTokens`, and `-A` `slopMasks`/`domIssues`/`motionIssues` when `t >= 1`).
2. Emit pure creative vision JSON (`directorModel`, `id`, `channel` `CH-1..CH-4`, **`approach`** (`"slug"` or `{ id, label, method, hypothesis, tradeoff }`, required whenever Stage 0 declared `approachExploration` so Epoch 0 explores genuinely different ways of building in parallel!), **`topology`**, optional **`uiArchitecture` / `density` / `themeTone`** for `product-ui`, optional **`layerDepthPlan`** `{ background, midground, foreground }`, `worldview`, `typographySystem`, `colorTokens`, `whitespaceTargetPct`, `copyDeck`, `assetManifest`, `responsivePlan`) with **ZERO HTML/CSS/JSX code**.
   - **Divergence Strategy by Execution Method, `evalProfile`, & `adaptiveRubric.creativeFreedom` (Anti-Method & Anti-Aesthetic Lock-In)**:
     - **Method-First Divergence (Epoch 0)**: When `rl-config.json` defines `approachExploration` (or multiple fundamentally different ways to build exist), assign each Epoch 0 slot a **distinct `approach`** so builders produce real end-to-end comparative proofs of competing methods rather than surface variations of one stack. `--validate-spec --select-top <N>` prioritizes unique `approach` coverage first and fails closed when `--min-approaches <N>` (or `approachExploration.minDistinctApproaches`) is violated.
     - **Never collapse all directors into ONE flat Swiss/beige/monochrome style!** Assign distinct `aestheticFamily` slots from `adaptiveRubric.selectedAestheticFamilies[]` (`liquid-glass-atmosphere`, `tactile-object-delight`, `vivid-chromatic-statement`, `immersive-instrument-hud`, `iconic-editorial-art`, `authentic-native-workspace`) alongside platform UX compliance (`adaptiveRubric.uxContract[]`).
     - **`editorial-showcase`**: Diverge across the 6 canonical spatial topologies (`typo-object-interleave`, `full-bleed-poster`, `multi-device-showcase`, `dense-app-workspace`, `hardware-instrument`, max-1 `editorial-split`).
     - **`product-ui`**: Diverge across **`uiArchitecture`**, **`density`**, **`themeTone`**, AND **`aestheticFamily`**. Neutral desktop workspaces (fintech, healthcare, CRM, document editors) keep `allowTactileDepth=false` and `allowRichInstrumentation=false`, preserving the strict anti-skeuomorphism guard (never inject gratuitous fake hardware screws/dials, poster gimmicks, or unmotivated dithering/ASCII/grain/"Ink & Paper" retro skins; when a lo-fi/pixel/ASCII medium is genuinely intrinsic to the subject's data or physical medium, declare a causal **`mediumJustification`** in the spec and keep its scope localized). When `adaptiveRubric.creativeFreedom.allowTactileDepth` or `allowRichInstrumentation` is `true` (e.g., tactile mobile utilities, DAW/audio plugins, telemetry/instrument consoles), sculptural dials, translucent Liquid Glass floating chrome, bold intentional color fields, and multi-gauge consoles are **encouraged**.
     - **`system-polish`**: Match existing family tokens (`--ref-dna`) while focusing on layout alignment, hierarchy clarity, and responsive polish.
3. Validate and tournament-select top specs (automatically incorporating `~/.config/gestalt/taste-profile.json`, `evalProfile`, and optional `--taste-canvas` auto-injection of `:root` tokens + `numericRules` into `spec-report.json` `tasteCanvas` & `builderHandoff[]`):
   ```bash
   # Optional: emit ready-to-paste :root + numericRules prompt block directly for Phase A/B agents:
   node skills/gestalt-send/scripts/gestalt-rl.mjs \
     --taste-canvas .gestalt/<slug>/taste-canvas/index.html \
     --format prompt

   node skills/gestalt-send/scripts/gestalt-rl.mjs \
     --validate-spec .gestalt/<slug>/epoch-<t>/specs \
     --scope .gestalt/<slug>/rl-config.json \
     --profile <evalProfile> \
     [--taste-canvas .gestalt/<slug>/taste-canvas/index.html] \
     --select-top 4 \
     [--min-approaches <N>] \
     --require-wildcard \
     [--feedback .gestalt/<slug>/studio-feedback.json] \
     --out .gestalt/<slug>/epoch-<t>/spec-report.json
   # Batch plan or synthesize required raster & cutout assets from selected specs:
   node skills/gestalt-send/scripts/gestalt-rl.mjs \
     --gen-assets .gestalt/<slug>/epoch-<t>/spec-report.json \
     --out .gestalt/<slug>/epoch-<t>/variants/assets --cutout-trim [--dry-run]
   ```
   When `--taste-canvas <dir>/index.html` (or `rl-config.json` `tasteCanvas`) is supplied, `--validate-spec` parses the verified Taste Canvas, strips viewer chrome variables (`--canvas*`), and embeds `tasteCanvas` (`rootTokens`, `rootCssBlock`, `numericRules`, `feels`, `swaps`, `avoid`, `builderPromptBlock`) plus per-selected-spec `builderHandoff[]` entries directly into `spec-report.json`. Pass each selected spec's `tasteBuilderPromptBlock` straight into Phase B Builders.

## Phase B — Bespoke Assets, Alpha Cutouts (`--cutout`) & Universal Builder Swarm

1. **Synthesize Bespoke `CH-1` / `CH-2` Photography & Foreground Alpha Cutouts First**:
   - Use Tier 1 native `GenerateImage` / MCP tools or `--gen-image [--cutout]` (with no API key, `--provider auto` falls back to a logged-in Grok Build CLI via `grok-cli`; `--gen-assets` uses the same fallback, roughly 15–40 s per image):
     ```bash
     node skills/gestalt-send/scripts/gestalt-rl.mjs \
       --gen-image \
       --prompt "<sculptural ceramic object or photorealistic subject>" \
       --out .gestalt/<slug>/epoch-<t>/variants/assets/ch2_cutout.png \
       --provider auto --size 1536x1024 --cutout
     ```
   - Convert any studio raster photo (from Tier 1 `GenerateImage` or local assets) into a crisp transparent foreground PNG (`rembg` CLI -> built-in Chrome Canvas adaptive matte fallback):
     ```bash
     node skills/gestalt-send/scripts/gestalt-rl.mjs \
       --cutout .gestalt/<slug>/epoch-<t>/variants/assets/raw_subject.jpg \
       --out .gestalt/<slug>/epoch-<t>/variants/assets/subject_cutout.png \
       --mode auto --tolerance 34 --feather 2 --trim --deshadow
     ```
   - Mark cutout elements with `data-gestalt-cutout="true"` (and device panels with `data-gestalt-frame="true"` where helpful) so `--audit-dom` verifies real foreground/headline depth interleaving and guards `390x844` mobile legibility (`<= 50%` h1 overlap).
2. **Build Variants in the Target Format (`variants/` or Live `--urls`)**:
   - **HTML (`.html`, `.htm`)**, **React / TypeScript (`.jsx`, `.tsx`)**, **Full-Page Websites (`--full-page`, `--urls`)**, and **Motion & Interactive UI (`--audit-motion`)** (`data-motion-trigger`, `transform`/`opacity` only, `@media (prefers-reduced-motion: reduce)`).
   - **Frontend Web Focus-Ring / `:focus-visible` Hygiene**:
     - Never let pointer clicks or drags trigger jarring browser focus outlines on custom interactive controls — especially focusable `<svg role="slider" tabIndex={0}>` dials/charts or custom `[role="slider"]` / `[role="switch"]` containers. Put `outline-none` / `outline: none` on the `<svg>` bounding box itself and scope the keyboard `:focus-visible` (e.g. `group-focus-visible:` / `svg:focus-visible .thumb-ring`) indicator cleanly to the interactive thumb/knob/surface.
     - Ensure keyboard `:focus-visible` rings never overlap or cut through tick labels (`0%`, `100%`), captions, or clip against `overflow: hidden` containers.
     - Never strip keyboard focus (`outline: none` / `outline-none`) without providing a clean, accessible `:focus-visible` indicator.
   - **Frontend Web Reload / Loading & Skeleton QA Hygiene**:
     - Match the exact loaded grid, column structure, card/panel count, shapes (e.g. circular dial placeholder for a rotary dial), and approximate heights during cold load / `F5` reload so real browser `CLS <= 0.10` and primary container height never jumps `> 18%`.
     - Mirror the loaded surface polarity, subtle border radii, and shell framing rather than flashing stark contrasting boxes.
     - Never return `null`, an empty fragment `<>...</>`, bare unstyled `"Loading..."` text, or premature empty/offline/error states (`"Offline"`, `"0 configured"`, `"No items found"`) while initial API requests are still pending.
     - Guard every custom shimmer/skeleton `@keyframes` animation with `@media (prefers-reduced-motion: reduce)`.

## Mandatory Post-Rollout Gates

```bash
node skills/gestalt-send/scripts/gestalt-rl.mjs --check-code .gestalt/<slug>/epoch-<t>/variants --scope .gestalt/<slug>/rl-config.json --profile <evalProfile>
node skills/gestalt-send/scripts/gestalt-rl.mjs --render .gestalt/<slug>/epoch-<t>/variants --out .gestalt/<slug>/epoch-<t>/renders --multi-view [--full-page] [--urls ...]
node skills/gestalt-send/scripts/gestalt-rl.mjs --audit-dom .gestalt/<slug>/epoch-<t>/variants --out .gestalt/<slug>/epoch-<t>/dom-audit.json --scope .gestalt/<slug>/rl-config.json [--category presentation-deck|brand-guidelines] [--urls ...]
# Note: --check-code enforces focus-ring hygiene (`focusable-svg-outline`, `outline-none-without-focus-visible`) and loading/skeleton hygiene (`loading-blank-return`, `skeleton-layout-mismatch`, `skeleton-missing-reduced-motion`).
# Note: --audit-dom also runs a live headless-Chrome Focus-Ring QA pass (`focusRingAudit`: `pointer-focus-ring-leak`, `focus-ring-collision`, `missing-keyboard-focus-cue`) and a throttled-API Reload / Loading & Skeleton QA pass on live/fetching pages (`loadingAudit`: `loading-blank-flash`, `loading-skeleton-mismatch`, `loading-layout-shift`, `loading-premature-error-flash`), plus flags 2nd-order Fake-Swiss corner-stamp slop (fraction-index-slop like 01/04, numbered-slash-index-slop like 01 / MARK, and mono-corner-stamp-slop > 4) and 2.5-order signal-inversion lo-fi camouflage (full-viewport noise/scanline/dither overlays and oversized decorative ASCII blocks; localize or mark domain-justified elements with data-gestalt-domain-medium="true").
# Mandatory Vision-Based Neon Slop-Block Gate (auto Layer 1 scan -> vision-critic --marks -> redesign marked blocks until --strict passes with 0 critical blocks):
node skills/gestalt-send/scripts/gestalt-rl.mjs --slop-gate .gestalt/<slug>/epoch-<t>/renders --profile <evalProfile> --out .gestalt/<slug>/epoch-<t>/slop-gate.json --out-sheet .gestalt/<slug>/epoch-<t>/slop-marking-sheet.png [--marks .gestalt/<slug>/epoch-<t>/vision-marks.json] [--strict]
# When motion or interactive UI is in scope:
node skills/gestalt-send/scripts/gestalt-rl.mjs --audit-motion .gestalt/<slug>/epoch-<t>/variants --out .gestalt/<slug>/epoch-<t>/motion-audit.json [--duration-ms 1200] [--urls ...]
```
