---
name: gestalt-init
description: Stage 0 of Gestalt-RL v4.8. Auto-synthesize a prompt-conditioned Adaptive Rubric & Platform UI/UX Framework Contract (`--auto-rubric`: `ios-liquid-glass`, `android-material-3`, `desktop-pro-tool`, `instrument-console`, `web-editorial-launch`, `presentation-deck`, `brand-guidelines`), select Context-Aware Evaluation Profile (`editorial-showcase` | `product-ui` | `system-polish`), probe machine capabilities and persistent local `~/.config/gestalt/taste-profile.json` via `--probe-env`, run Curated Reference Roulette (`--ref-sources --roulette`) and precision image/video/URL Taste Canvas extraction (`--steal-dna --canvas-out`, `--check-canvas`), configure Cross-Family Ensemble Jury & category-matched Turing anchors, lock `scopeBudget`, and write `.gestalt/<slug>/rl-config.json`.
---

# Gestalt Init (v4.8 — Adaptive Platform-UX Rubrics, Evaluation Profiles, Reference Roulette, Executable Taste Canvas, Local Taste & `scopeBudget`)

Initialize a closed-loop **Gestalt-RL v4.8** session targeting context-appropriate **Human-Pro** manifolds (`scripts/human-pro-anchor.json`, including `presentation-deck` and `brand-guidelines`) across HTML, React (`.jsx`/`.tsx`), Full-Page Websites, Live URLs, Decks, Brand Systems, and Motion UI.

## Procedure

1. **Bootstrap & Probe Live Machine Environment (`--install-skills`, `--probe-env`, `--gen-image --cutout --dry-run`)**:
   ```bash
   # Preview cross-harness skill sync without modifying disk:
   node skills/gestalt-send/scripts/gestalt-rl.mjs --install-skills --dry-run

   # Symlink gestalt-* skills across detected harnesses (preserves existing real directories unless --force):
   node skills/gestalt-send/scripts/gestalt-rl.mjs --install-skills

   # Optionally install Human-Pro Turing anchors globally into ~/.config/gestalt/anchors:
   node skills/gestalt-send/scripts/gestalt-rl.mjs --install-skills --anchors-dir path/to/human-pro

   # Machine discovery (works across sandboxed $HOME harnesses via os.userInfo().homedir fallback):
   node skills/gestalt-send/scripts/gestalt-rl.mjs \
     --probe-env \
     --cwd . \
     --out .gestalt/my-project/env-probe.json
   ```
   The probe reports credential availability and sources from the environment, dotenv files and Pi configuration. Malformed router policies produce a diagnostic without including their contents.
   - **`renderer`**: locates Chrome / Edge / Chromium / Brave / Playwright Chromium cache and executes a 1-second 64x64 PNG smoke render.
   - **`imageGenerators` (Custom Routers + Tiers 2–4)**:
     - Reads user-owned `~/.config/gestalt/image-providers.json` to register custom **OpenAI-compatible `/v1/images/generations` routers** (`https://` or trusted loopback/private `http://`; `baseUrl` with or without `/v1` is normalized; userinfo/query URLs rejected; `models[]` fallback, `supportsTransparentBg[]`, `mode: "prepend" | "strict"`, fail-closed on malformed JSON). Optional project `.gestalt/image-providers.json` may only select approved router IDs/models or tighten to `strict` — it can never bind `baseUrl`, `piProvider`, or `envVars` to redirect machine credentials.
     - When effective `imageGenerators.mode` is not `"strict"` (and no `configError`), also harvests local image-gen skills, MCP server entries, cloud API key presence (`GEMINI_API_KEY`, `OPENAI_API_KEY`, `FAL_KEY`, `TOGETHER_API_KEY`, `BFL_API_KEY`, etc.), local CLI runtimes (`mflux`, `sd`, `comfy`, `flux`, `ComfyUI`), and **`cliLogins`**: agent CLIs whose built-in image tool runs on the user's browser login instead of an API key (currently `grok-cli` — the Grok Build CLI after `grok login`; presence-only check of `~/.grok/auth.json`, the token is never read). An available `cliLogins` entry counts as a usable generator, so do not ask the user for an API key when one is present.
   - **`typography` & `mediaTools`**: detects CJK/Latin/Mono fonts (`cjkReady`), webfont reachability, and `magick` / `ffmpeg` / `rembg` (Tier 1 cutout) / `Pillow`.
   - **`turingAnchors`**, **`cooldown` (`winner-dna.json` 10D vectors)**, **`playbook`** (project `.gestalt/playbook.json` merged over global `~/.config/gestalt/playbook.json`), **`tasteProfile`** (user's persistent local `~/.config/gestalt/taste-profile.json` — preferred `evalProfile` by domain, choice counts, liked/banned traits, preferred/avoided topologies and quadrants), and **`machineDefaults`** (`~/.config/gestalt/defaults.json`).

2. **Merge Tier 1 Agent-Native Image Generators**:
   - Inspect live runtime tools/subagents (e.g., native `GenerateImage` tool, `image-generator` subagent, active MCP image servers) and prepend them as **Tier 1** in `imageGenerators[]` unless the effective `env-probe.json` reports `imageGenerators.mode === "strict"` or `"error"`.
   - Rank strictly: Custom Strict Allowlist (when effective `mode === "strict"`) OR Tier 1 (native/active MCP + optional `--cutout`) -> Custom Routers (`prepend`) -> Tier 2 (local skills) -> Tier 3 (`gestalt-rl.mjs --gen-image [--model <id>] [--cutout]`, which tries API-key providers first and then falls back to `grok-cli` login) -> Tier 4 (local CLI runtimes).

3. **Role-Specialized LLM Routing & Cross-Family Ensemble Jury**:
   - Instead of one flat creator pool, assign distinct model families and reasoning effort tiers by stage (`roleRouting` in `rl-config.json` or `~/.config/gestalt/defaults.json`):
     - **Phase A · Art Directors** (`medium` effort for bold divergence): 3–5 distinct model families, plus a dedicated **Wildcard Director** slot from a non-overlapping family to break safe aesthetic attractors.
     - **Phase B · Specialized Builders** (`high` effort for zero-overflow DOM/TSX precision): pair **cross-family** (director ≠ builder) and match by topology (editorial/interleave vs. dense workspace/hardware SVG vs. motion).
     - **Stage 2 · Cross-Family Blind Vision Jury** (`medium`–`high` effort):
       - **Ensemble Jury Mode (`"ensemble"`, recommended when 2+ vision model families are reachable)**: Combine **2+ distinct model families (3+ preferred)** via `--advantage --critics` (avoid homogeneous same-family juries to prevent shared blind spots and self-preference bias). Each critic is weighted automatically (`juryWeights`) by empirical `humanRecallRate` and `slopShift` on hidden Human-Pro anchors (`--blind --anchors`). For new model lineups, optionally run a 1-shot **Critic Anchor Audition** against Human-Pro anchors + past slop renders and drop high-drift judges (`|slopShift| > 10` or low `rawTrust`).
       - **Single Calibrated AI Critic (`"ai"`)**: `morph/morph-kimik3` (`maxImagesPerBatch: 3`, sequential batches).
       - **Human Judge Mode (`"human"`)**: deterministic craft floor + direct human designer ranking or ratings (`rawTrust = 1.65`).
     - **Stage 3 · Surgical Polisher** (`high`–`xhigh` effort): single top coding model focused exclusively on minimal defect repair while preserving `+A` `organTokens`.

4. **Select Context-Aware Evaluation Profile (`evalProfile`), `scopeBudget` & Taste Injection**:
   - Choose `evalProfile` based on the task (checking `tasteProfile.domainProfiles` first if the user previously chose one for this domain):
     - **`editorial-showcase`**: Marketing landings, editorial features, posters, brand showcases — full 10D visual richness + 6-topology divergence (`0.65 R_pixel + 0.35 R_dom`).
     - **`product-ui`**: Dashboards, telemetry, monitoring, admin tools, SaaS apps — pixel guardrail only (no penalty on calm low-chroma light/dark UIs), DOM/usability/hierarchy dominant (`0.25 R_pixel + 0.75 R_dom`), functional UI divergence (`uiArchitecture` / `density` / `themeTone`), anti-skeuomorphism guard, and **product-UI Turing anchors** (never pit hardware/poster anchors like `teenage-eng.png` against a SaaS dashboard).
     - **`system-polish`**: Aligning or upgrading an existing product family — `--ref-dna` cohesion + `0.20 R_pixel + 0.80 R_dom` craft polish without forced topology churn.
   - Separate **Core Subject** (`abstractGoal` — zero aesthetic dogma) from **Production Constraints** (`productionSpec`).
   - Lock format- and category-aware **`scopeBudget`** (`Contra D6.3 Restraint`):
     - `evalProfile`: `"editorial-showcase"` | `"product-ui"` | `"system-polish"`
     - `format`: `"web"` | `"react"` | `"website"` | `"motion"` | `"mobile"` | `"editorial"` | `"poster"` | `"presentation-deck"` | `"brand-guidelines"`
     - `category` (default 10D manifold fallback when DOM topology does not override): `"editorial-landing"` | `"full-bleed-poster"` | `"app-workspace"` | `"mobile-showcase"` | `"hardware-instrument"` | `"presentation-deck"` | `"brand-guidelines"`
     - `maxSections`: e.g., `3–4` for focused `"web"`/`"react"`, `5–8` for scrollable `"website"` (`--full-page`), `2–3` for `"motion"`/`"mobile"`, `1` for `"editorial"`/`"poster"`
     - `maxWords`: e.g., `180` for `"web"`/`"react"`, `420` for `"website"`, `90` for `"mobile"`/`"motion"`, `45` for `"poster"`
     - `maxPrimaryCtas`: typically `1` (`<= 2` for full `"website"`)
     - `multiViewRequired`: `true` for `"web"` / `"react"` / `"website"` / `"mobile"` (`1440x900` + `390x844` CDP mobile)
     - `motionRequired`: `true` when `format === "motion"` or interactive transitions are requested (enables `--audit-motion`)
     - `humanCheckpointRequired`: `true` (default — pause after Epoch 0 renders with `--checkpoint` + inline previews + `ask_question` unless the user explicitly requested unattended autopilot)
   - Inject **at most `5`** domain-matched `activePlaybookInsights[]` and the user's active local `tasteProfile` traits (`likedTraits[]`, `bannedTraits[]`) from `--probe-env`.

5. **Curated Reference Research (`--ref-sources` + Live Site Study + `--steal-dna`)**:
   - Query domain-matched reference portals and local category Human-Pro anchors before Art Direction:
     ```bash
     node skills/gestalt-send/scripts/gestalt-rl.mjs --ref-sources --category <category> [--roulette 4 --avoid-lineages <prev> --seed <slug>] [--notes] --cwd .
     ```
   - Inspect 2–3 real specimens from the returned curated sites (`https://www.deck.gallery/` for 16:9 presentation decks, `https://www.brandguidelines.net/` for contemporary official brand systems, `https://brandingstyleguides.com/` for cross-industry standards manuals) — or any user-supplied URL, image, or video — and distill executable visual DNA via `--steal-dna --canvas-out`:
     ```bash
     node skills/gestalt-send/scripts/gestalt-rl.mjs \
       --steal-dna <image|video|url|html> \
       --out .gestalt/<slug>/ref-dna.json \
       --canvas-out .gestalt/<slug>/taste-canvas
     node skills/gestalt-send/scripts/gestalt-rl.mjs \
       --check-canvas .gestalt/<slug>/taste-canvas/index.html \
       --out .gestalt/<slug>/taste-shots
     ```
     - Captures area-share k-means palette (`sharePct`), labeled pixel measurement grid (`grid.png`, inspectable via `--pick-color` and `--crop-image`), URL rest/hover state diffs, video `ffmpeg` adaptive dark-UI cut/blink timing (`videoTiming` with active-pixel RGB histogram & delta separation), 3–6 ultra-compressed numeric rules (`<= 130` chars, proportions only, no hardcoded pixel coords), and a copyright-isolated executable **Taste Canvas** (`index.html` + `.gitignore` ignoring `source.*`).

6. **First-Principles Execution-Method Exploration (`approachExploration`) + Auto-Synthesize Adaptive Rubric (`--auto-rubric`) + Write `.gestalt/<slug>/rl-config.json`**:
   - **Before deciding how to build**, step back from the obvious first implementation and ask: *What structurally different ways exist to produce this outcome given our live `--probe-env` capabilities, and what structural ceiling (fidelity, expressiveness, speed/cost, scalability) could each hit?* Enumerate 2–4 genuinely competing execution hypotheses (`{ id, label, method, hypothesis, tradeoff }`) via `--approaches <m1,m2,m3> --min-approaches <N>` (or `approachExploration` in `rl-config.json`) so Epoch 0 tests **methods themselves in parallel** rather than polishing variations inside one assumed method.
   ```bash
   node skills/gestalt-send/scripts/gestalt-rl.mjs \
     --auto-rubric \
     --prompt "<verbatim user prompt>" \
     --format <format> \
     [--platform auto|ios-liquid-glass|android-material-3|desktop-pro-tool|instrument-console|web-editorial-launch|presentation-deck|brand-guidelines] \
     [--portfolio <appsDir> --exclude <currentSlug>] \
     [--approaches <approach-1,approach-2,approach-3> --min-approaches 2] \
     [--domain-axis "<custom domain axis label>::<domain-specific evaluation criteria>"] \
     [--rubric-overrides .gestalt/<slug>/rubric-overrides.json] \
     --out .gestalt/<slug>/eval-rubric.json \
     --merge-scope .gestalt/<slug>/rl-config.json
   ```
   - Automatically classifies the target **Platform UI/UX Framework** (`ios-liquid-glass`, `android-material-3`, `desktop-pro-tool`, `instrument-console`, `web-editorial-launch`, `presentation-deck`, `brand-guidelines`) and general multilingual `domainArchetype` (finance, healthcare, maps/transit, commerce, devtools, creative media/DAW, simulation, document editors, analytics/SaaS, gaming, education, consumer mobile utility, brand systems, decks, editorial launches), sets **`creativeFreedom`** flags (`allowTactileDepth`, `allowChromaticField`, `allowRichInstrumentation`, `forbidMarketingHeroOnApp`), selects platform-appropriate `aestheticFamilies[]`, generates 4 weighted `rubricAxes[]` (summing to 100), attaches domain-neutral `promptSpecificTraps[]`, and merges `adaptiveRubric` directly into `rl-config.json`. When `--portfolio <appsDir>` is supplied, Stage 0 also runs `--portfolio-map` to map existing dark/light polarity skew and 12-sector hue occupancy, injects proactive open-corridor `directorPortfolioPromptBlock` guardrails, and writes `portfolioGuard` into `rl-config.json` so `--eval-epoch` enforces Guideline 4.3 automatically. For specialized or non-listed domains, Stage 0 can pass `--domain-axis` or `--rubric-overrides` directly without modifying engine code.
