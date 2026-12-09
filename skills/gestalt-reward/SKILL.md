---
name: gestalt-reward
description: Stage 2 of Gestalt-RL v4.8. Run Profile-, Platform-UX- & Category-Aware Craft Scoring (`editorial-showcase` | `product-ui` | `system-polish`, including `presentation-deck` & `brand-guidelines` 10D manifolds), Multi-Critic Ensemble Jury (`--blind --scope --anchor-category` -> `--critics` with v4.8 visceral/UX/domain-craft/boredom-risk gating & Fake-Swiss corner-stamp slop penalties), and **Inline Human Branching Checkpoints** (`--checkpoint` -> inline image preview in chat + `ask_question` -> `--record-choice` updating both `studio-feedback.json` and local `~/.config/gestalt/taste-profile.json`).
---

# Gestalt Reward (v4.8 — Adaptive Platform-UX Craft, Visceral Ensemble Jury, Inline Human Branching & Local Taste Evolution)

Evaluates Epoch `t` variants across profile-calibrated deterministic craft, a **Human-Anchor Auto-Weighted Ensemble Jury**, and an **inline human branching checkpoint** so the human steers direction directly in chat and incrementally evolves their local taste profile.

## Axis 1: Profile-Aware 10D Pixel + DOM Topology + Motion Craft (`--score`)

```bash
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --score .gestalt/<slug>/epoch-<t>/renders \
  --dom .gestalt/<slug>/epoch-<t>/dom-audit.json \
  [--motion .gestalt/<slug>/epoch-<t>/motion-audit.json] \
  [--slop-gate .gestalt/<slug>/epoch-<t>/slop-gate.json | --marks .gestalt/<slug>/epoch-<t>/vision-marks.json] \
  [--scope .gestalt/<slug>/rl-config.json] \
  [--profile editorial-showcase|product-ui|system-polish] \
  [--ref-dna .gestalt/<slug>/ref-dna.json] \
  [--manifold editorial-landing|full-bleed-poster|app-workspace|mobile-showcase|hardware-instrument|presentation-deck|brand-guidelines] \
  --out .gestalt/<slug>/epoch-<t>/score.json

node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --squint .gestalt/<slug>/epoch-<t>/renders \
  --out .gestalt/<slug>/epoch-<t>/renders/squint.png
```
- **Category-Aware 10D Manifold (`manifoldUsed`)**: Automatically selects the matching Human-Pro manifold (`editorial-landing`, `full-bleed-poster`, `app-workspace`, `mobile-showcase`, `hardware-instrument`, `presentation-deck`, `brand-guidelines`) from runtime DOM `detectedTopology`, `scopeBudget.category`, or explicit `--manifold` / `--category`.
- **Profile-Aware Craft Composite (`rCraftComposite`)**:
  - `editorial-showcase`: `0.65 * R_pixel + 0.35 * R_dom` (full 10D richness & 6-topology `Tail-Escape`)
  - `product-ui`: `0.25 * R_pixel + 0.75 * R_dom` (pixel guardrail only — never penalizes calm light/dark achromatic dashboards for lacking poster entropy; penalizes loud poster saturation/clutter)
  - `system-polish`: `0.20 * R_pixel + 0.80 * R_dom` (family alignment + maximum DOM/a11y craft)
  - These formulas use pixel and DOM scores. With DOM and motion, multiply the listed composite by 0.80 and add 0.20 times the motion score. With motion alone, the weights are 0.70 pixel and 0.30 motion. With neither audit the composite is the pixel score.
- **Local Taste Affinity**: Automatically reads `~/.config/gestalt/taste-profile.json` and computes `tasteAffinity` and bounded `tastePriorBonus` (`±4.0` once `>= 2` human choices exist for that `evalProfile`).
- **Anti-Goodhart Neon/Chroma Calibration**: `--score` automatically runs Layer 1 deterministic slop-block detection (rainbow multi-hue chip bars, neon-on-dark splits, raw RGB primary overload, repeated PPT top/bottom color-bar sandwiches, and disconnected blank voids `>= 12%` height) inside the same `<canvas>` pass, applying `slopBlockPenalty` and removing unearned `chroma`/`escape` points so rainbow neon blocks can never reward-hack `R_pixel`, while sparing disciplined 1-accent editorial plates and clean photography.
- **Focus-Ring & `:focus-visible` DOM QA (`focusRingAudit`)**: `--audit-dom` samples up to 12 interactive controls per page under both pointer clicks and keyboard `Tab` navigation, penalizing `contrastA11y` / `layoutIntegrity` on `pointer-focus-ring-leak` (pointer click leaving a visible browser outline on non-text controls like `<svg tabindex="0">` or `[role="slider"]`), `focus-ring-collision` (focus outline intersecting `<text>`/sibling tick labels like `0%`/`100%` or clipping inside `overflow: hidden`), and `missing-keyboard-focus-cue` (stripped focus with zero blurred-vs-`:focus-visible` delta).
- **Reload / Loading & Skeleton DOM QA (`loadingAudit`)**: On live HTTP/HTTPS URLs (or pages invoking `fetch`/`XHR`), `--audit-dom` runs a CDP `Page.reload` + `Fetch.enable` throttled-API pass with a `PerformanceObserver({ type: 'layout-shift', buffered: true })`, penalizing `layoutIntegrity` / `copyDiscipline` / `contrastA11y` on `loading-blank-flash` (empty viewport or bare `"Loading..."` text), `loading-skeleton-mismatch` (diverging card/panel count or `> 18%` / `>= 60px` main height jump), `loading-layout-shift` (`CLS > 0.10`), and `loading-premature-error-flash` (`"Offline"` / `"0 configured"` / `"No items found"` / error copy flashing during initial load and disappearing once settled). Static zero-fetch HTML pages report `{ tested: false, reason: 'no-api-requests', passed: true }` cleanly with zero slowdown.

## Axis 1.5: Vision-Based Neon Slop-Block Marking & Hard Gate (`--slop-gate`)

Combines deterministic Layer 1 pixel/region localization with Layer 2 multimodal vision-critic marks across **5 standardized neon slop-block categories**:
- `NEON` (`#FF0080` magenta): oversaturated RGB primary overload, rainbow multi-hue chip bars (`>= 3` saturated competing blocks in a strip), neon-on-dark YouTube-thumb splits, chroma-score-hacking blocks.
- `AI-SLOP` (`#FF2424` red): low-info abstract AI clipart, vague stock metaphors, or giant dead slabs occupying large canvas regions.
- `TEMPLATE` (`#FFB400` amber): repeated top-bar / light-body / bottom-bar PPT/cardnews color-bar sandwich across sibling slides, or forced single-metric score-hack patches.
- `CLASH` (`#BE00FF` purple): sticker/screenshot slicing across artwork, text-graphic collisions, cramped unreadable micro-crops, abrupt texture mismatch.
- `DEAD-SPACE` (`#00D7FF` cyan): large disconnected horizontal/vertical blank voids (`>= 12%` canvas height) breaking hierarchy/flow.

**Mandatory 3-Step Slop-Block Gate Loop:**
1. **Layer 1 Auto Scan**: Run deterministic pixel/region detection and inspect the auto audit sheet:
   ```bash
   node skills/gestalt-send/scripts/gestalt-rl.mjs \
     --slop-gate .gestalt/<slug>/epoch-<t>/renders \
     --profile <evalProfile> \
     --out .gestalt/<slug>/epoch-<t>/slop-gate-auto.json \
     --out-sheet .gestalt/<slug>/epoch-<t>/slop-marking-sheet-auto.png
   ```
2. **Layer 2 Vision-Critic Marking & Hard Gate**: Inspect the renders + auto sheet visually, write `vision-marks.json` marking semantic slop (`AI-SLOP`, `CLASH`, `TEMPLATE` score-hacks, `NEON`, `DEAD-SPACE`) with normalized `0..1` or pixel `[x0, y0, x1, y1]` boxes, then merge & enforce with `--strict`:
   ```bash
   node skills/gestalt-send/scripts/gestalt-rl.mjs \
     --slop-gate .gestalt/<slug>/epoch-<t>/renders \
     --marks .gestalt/<slug>/epoch-<t>/vision-marks.json \
     --profile <evalProfile> \
     --out .gestalt/<slug>/epoch-<t>/slop-gate.json \
     --out-sheet .gestalt/<slug>/epoch-<t>/slop-marking-sheet.png \
     --strict
   ```
   ```json
   {
     "title": "SLOP BLOCK AUDIT",
     "rootCauses": ["Chasing chroma drove raw RGB blocks", "Repeated PPT color-bar shells"],
     "marks": [
       {
         "image": "07.png",
         "id": "7A",
         "category": "NEON",
         "severity": "critical",
         "box": [0.0, 0.56, 1.0, 0.63],
         "note": "5-port rainbow chip bar"
       }
     ]
   }
   ```
3. **Redesign Until Clean**: Loop back to Stage 1 (`gestalt-rollout`) to redesign every marked block until `--slop-gate --strict` exits `0` with `0` critical slop blocks. Pass `--slop-gate slop-gate.json` into `--score` and `--advantage` so unresolved critical slop blocks penalize reward and veto `converged`.

## Axis 2: Blind Human-Anchored Ensemble Jury (`--blind --jury` -> Critics -> `--unblind`)

Anonymously shuffle real **Human-Pro** anchor PNGs alongside Epoch `t` candidates (and attach `<id>__motion_strip.png` when evaluating motion choreography):

```bash
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --blind .gestalt/<slug>/epoch-<t>/renders \
  --out .gestalt/<slug>/epoch-<t>/blind-turing \
  [--scope .gestalt/<slug>/rl-config.json] \
  [--rubric .gestalt/<slug>/eval-rubric.json] \
  --anchors <human-ref-1.png> <human-ref-2.png> \  # or --anchor-category presentation-deck|brand-guidelines --anchor-count 3
# Blind critic rubric MUST penalize:
#   1) 2nd-order Fake-Swiss corner-stamp slop (+15..25 slopScore): repetitive 01/04 or 1/10 fraction counters, 01 / MARK slash indices, and decorative uppercase mono stamps (EDITION 01, SEOUL, DISPLAY GLYPH) in every corner.
#   2) 2.5-order Signal-Inversion Lo-Fi slop (+15..25 slopScore): unmotivated 1-bit dithering, decorative ASCII/Unicode block banners, full-screen grain/CRT scanline overlays, and cosmetic "Ink & Paper" light/dark rebranding used to hide low-craft blemishes or project retro reassurance.
#   3) Focus-Ring QA defects: jarring pointer-triggered browser outlines cutting across custom controls (e.g. `<svg tabindex="0">` dials/sliders intersecting `0%`/`100%` tick labels), focus rings clipped by `overflow: hidden`, or keyboard focus stripped (`outline: none`) with no clean `:focus-visible` cue.
#   4) Loading / Skeleton / Reload QA defects: blank/white screen flashes or bare unstyled "Loading..." text during initial fetches, mismatched skeleton card/column counts or shapes jumping into the loaded layout (`CLS > 0.10` or height jump `> 18%`), premature "Offline"/"0 configured"/"No items found"/error flashes before initial requests settle, polarity-mismatched skeletons, or shimmer animations ignoring `prefers-reduced-motion`.
#   * Domain Justification Exemption (Strip Test): Do NOT penalize pixel/dither/ASCII/ink tropes when they are an intrinsic, localized visualization of the subject's data or medium (e.g. hardware RNG/SHA-256 bitmaps, real CLI/protocol output, actual print/e-ink specimens) AND the underlying typography, grid, and hierarchy still stand on their own if the effect is stripped away.
  --jury morph/morph-kimik3,claude-opus-4-6 \
  --prefix T --seed epoch-<t>
```
Dispatch blind batches (`<= 3–4 PNGs/batch` sequentially per critic; parallelizable across distinct provider families) and unblind each critic into its own file:
```bash
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --unblind .gestalt/<slug>/epoch-<t>/blind-turing/blind-map.json \
  --batches <kimi-b1.json> <kimi-b2.json> \
  --critic-model morph/morph-kimik3 \
  --out .gestalt/<slug>/epoch-<t>/critic-kimi.json
```

Each critic returns one evaluation per blind image, including anchors, across its batches. Use the blind filename as `source` and a JSON boolean for `floor_pass`. In **v4.8 Adaptive Visceral + Platform UX mode** (when `--blind --scope rl-config.json` injects `adaptiveRubric.criticPromptBlock` into `jury-dispatch.json`), critics MUST judge with **real human-designer first-glance taste + platform UI/UX fidelity** (NEVER punishing deliberate tactile depth, Liquid Glass chrome, bold brand color, or cockpit gauges as "slop", and actively penalizing `boredom_risk` on sterile/empty/flat minimalist screens):

```json
{
  "evaluations": [
    {
      "source": "T01.png",
      "floor_pass": true,
      "visceral_score": 91,
      "ux_framework_score": 88,
      "domain_craft_score": 90,
      "rubric_score": 90,
      "slop_reading": 12,
      "boredom_risk": 8,
      "verdict": "Immediate tactile delight + authentic iOS Liquid Glass floating dock."
    }
  ]
}
```
With complete v4.8 sub-scores (`visceral_score`, `ux_framework_score`, `boredom_risk`, and optional `domain_craft_score`), `--advantage` computes `rCritic = 0.30*visceral + 0.25*ux_framework + 0.15*domain_craft + 0.10*rubric + 0.20*(100 - max(calSlop, 0.85*boredom_risk))` (or `0.35 / 0.25 / 0.20 / 0.20` when `domain_craft_score` is omitted), applies profile-aware adaptive reward weights from `human-pro-anchor.json` (preserving `system-polish`'s `tail: 0.05` weight), and requires `visceralScore >= 84`, `uxFrameworkScore >= 82`, and `boredomRisk <= 22` (`ANCHOR.convergence`) before convergence. When `adaptiveRubric` is active and critics omit required v4.8 fields, `--advantage` records `legacyCriticFallback: true` and sets `v48GatePass: false` so convergence cannot silently bypass v4.8 safeguards. Non-adaptive legacy runs remain 100% backward-compatible.

## Axis 3: Human-Anchor Auto-Trust Weighting, Inline Human Branching & Local Taste Evolution

```bash
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --advantage .gestalt/<slug>/epoch-<t>/score.json \
  --critics .gestalt/<slug>/epoch-<t>/critic-kimi.json [.gestalt/<slug>/epoch-<t>/critic-claude.json ...] \
  --dom .gestalt/<slug>/epoch-<t>/dom-audit.json \
  [--motion .gestalt/<slug>/epoch-<t>/motion-audit.json] \
  [--slop-gate .gestalt/<slug>/epoch-<t>/slop-gate.json] \
  [--scope .gestalt/<slug>/rl-config.json] \
  [--profile editorial-showcase|product-ui|system-polish] \
  [--feedback .gestalt/<slug>/studio-feedback.json] \
  --variants .gestalt/<slug>/epoch-<t>/variants \
  --renders .gestalt/<slug>/epoch-<t>/renders \
  --out .gestalt/<slug>/epoch-<t>/eval \
  --history .gestalt/<slug>/rl-history.json \
  --epoch <t>
```
- **Automatic Judge Trust Weighting (`juryWeights`)**: Evaluates each critic on the hidden **same-profile** `humanAnchors[]` (`humanRecallRate`, `humanAvgSlop`, candidate-vs-human separation, `slopShift`), assigning high weight to sharp judges (and `rawTrust = 1.65` to `human-designer`) while down-weighting slop-blind judges.
- **Disagreement & Mask Consensus**: Computes per-candidate `interCriticStd`, merges overlapping `+A`/`-A` bounding boxes (`IoU >= 0.38`), and extracts live computed CSS `organTokens` from HTML, `.jsx`/`.tsx` React components, or live URLs.

## Axis 4: Mandatory Inline Human Branching Checkpoint (`--checkpoint` -> Inline Preview + `ask_question` -> `--record-choice`)

**Never auto-ship an Epoch 0 AI-chosen winner on subjective redesigns without a human branch checkpoint** (unless the user explicitly requested unattended autopilot):

1. **Build the labeled inline comparison sheet & `ask_question` payload**:
   ```bash
   node skills/gestalt-send/scripts/gestalt-rl.mjs \
     --checkpoint .gestalt/<slug>/epoch-<t> \
     --profile <evalProfile>
   ```
   Generates `.gestalt/<slug>/epoch-<t>/checkpoint/checkpoint-sheet.png` and `checkpoint.json` (`inlineMarkdown`, `askQuestionPayload`, `recordChoiceTemplate`). When candidates come from multiple execution methods (`specs/*.json` or `spec-report.json`), `--checkpoint` surfaces each candidate's `approach` tag and `tradeoff` on the checkpoint and adds a **Hybridize approaches** option so the human judges *both the output and whether the underlying method scales* before committing.
2. **Display previews inline in chat AND ask the user**:
   - Output `checkpoint.json`'s `inlineMarkdown` (embedding `checkpoint-sheet.png` and/or individual renders directly in chat via absolute-path Markdown images `![A: id](/abs/path/render.png)` — in T3 Code these render inline right above the question).
   - Call **`ask_question`** (in T3 Code or any harness with an interactive ask tool; otherwise ask with a concise A/B/C/D/Hybridize/Mix/Reject prompt) using `askQuestionPayload.options` so the user can pick a winner/approach, hybridize two approaches, mix palette/layout, or reject all and re-diverge.
3. **Record the human choice & evolve `~/.config/gestalt/taste-profile.json`**:
   ```bash
   node skills/gestalt-send/scripts/gestalt-rl.mjs \
     --record-choice \
     --run .gestalt/<slug> \
     --epoch <t> \
     [--pick <chosen-id>] \
     [--reject <rejected-ids>] \
     [--pick-approach <a1,a2>] [--reject-approach <a3>] [--hybrid-approach <a1,a2>] \
     [--mix-palette <id>] [--mix-topology <id>] \
     [--tags-like hairline-minimal,tabular-nums] \
     [--tags-dislike fake-hardware-dials,pastel-saas-cards,unmotivated-dithering,ascii-decoration] \
     [--note "<concise human feedback>"] \
     --profile <evalProfile> \
     --domain <domain>
   ```
   Writes `.gestalt/<slug>/studio-feedback.json` (immediately steering `--advantage --feedback` and Epoch `t+1` `--validate-spec --feedback`) AND incrementally updates the user's persistent local `~/.config/gestalt/taste-profile.json` (10D liked/rejected EMA centroids, preferred/avoided topologies & quadrants, liked/banned traits).
   Use the candidate IDs displayed in the checkpoint. For a mix, supply the palette and layout donor IDs. For a full rejection, pass every displayed ID to `--reject`. Retries count once. When using a custom checkpoint output directory, the generated `recordChoiceTemplate` includes its `--checkpoint-file`.
