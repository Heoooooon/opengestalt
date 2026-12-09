---
name: gestalt-update
description: Stage 3 of Gestalt-RL v4.8. Evaluate convergence gates (`floorPass` & `domFloorPass`, `Best R >= 85`, calibrated Slop <= 15, Tail-Escape >= 75, and `v48GatePass === true` / `legacyCriticFallback === false` when `adaptiveRubric` is active), feed human choices + `+A` Style Dropper `organTokens` + `-A` defects into Epoch `t+1`, or polish the winner, run `--distill`, update local taste profile, and offer an opt-in privacy-audited upstream contribution (`--prepare-contribution`) via `ask_question`.
---

# Gestalt Update (v4.8 — Policy Step, Adaptive Convergence Gates, Human Branching, Local Taste Distillation & Opt-In Upstream Contribution)

Reads `.gestalt/<slug>/epoch-<t>/eval/epoch-report.json` and `.gestalt/<slug>/rl-history.json` to either execute the next intra-run policy update or converge, distill cross-run knowledge, and ship.

## Convergence Gate

An epoch converges ONLY when ALL quantitative thresholds pass simultaneously:
1. `floorPass === true` AND `domFloorPass === true` (including `motionFloorPass` when `--motion` is active)
2. `bestReward >= 85.0`
3. `bestSlopReading <= 15.0` (Ensemble Jury Human-Anchor calibrated consensus Slop Reading)
4. `tailEscapeScore >= 75.0` (fusing 10D visual diversity and DOM-verified `epochTopologyDiversity`)
5. When `adaptiveRubric` is active: `v48GatePass === true` and `legacyCriticFallback === false` (all winning-candidate critic votes provide `visceral_score`, `ux_framework_score`, and `boredom_risk`, with `visceralScore >= 84`, `uxFrameworkScore >= 82`, and `boredomRisk <= 22` from `human-pro-anchor.json` `convergence`)

Human direction for a subjective redesign comes from the Stage 2 checkpoint before shipping, unless the user explicitly selected unattended operation. Re-evaluate with `--advantage --feedback` after recording the choice. A pruned leader cannot converge. If the human rejects all directions at the epoch limit, report that decision and ask how to proceed.

## Branch A — Not Converged (`epoch < maxEpochs`, default `maxEpochs = 3`)

1. Report the quantitative trajectory (`Mean R`, `Best R`, consensus `Slop`, `interCriticStd`, `R_dom`, `R_motion`, `epochTopologyDiversity`, `Tail-Escape`, `missingQuadrants`).
2. Construct the **Epoch `t+1` Policy Update**:
   - **Elitism & Style Dropper `+A` Organ Token Transfer**: Pass `eval/credit-wall.png`, IoU-merged `+A` `positiveOrgans`, and live DOM **`organTokens`** into Phase A Art Directors and Phase B Builders.
   - **Negative Slop, DOM & Motion Defect Suppression**: Ban every `-A` `slopMasks` diagnosis and fix every `domIssues` / `motionIssues` defect (`390x844` overflow, `cutout-mobile-obscure`, `< 44px` tap target, contrast, layout-thrashing animation, or missing `prefers-reduced-motion`).
   - **Visual + Spatial Curiosity Exploration**: Allocate `>= 40%` of Epoch `t+1` specs to `missingQuadrants[]` and non-repeating `topology` archetypes (breaking `ESCAPE-2COL-SPLIT-GRAVITY` via `typo-object-interleave` + `--cutout`, `full-bleed-poster`, `multi-device-showcase`, or `dense-app-workspace`).
   - **Method Fitness & Pivot Escape Hatch**: Diagnose whether remaining defects are surface polish or a structural ceiling of the chosen execution method (throughput/cost, expressiveness ceiling, fidelity limit, or stalled `Slop` / `Best R` plateau across epochs). When structural, do NOT keep tuning parameters inside a dead end — allocate at least 1 Epoch `t+1` slot to an unexplored method from `rl-config.json` `approachExploration.candidates[]` or hybridize strengths across methods (`pickedApproaches` + `hybridApproaches` in `studio-feedback.json`).

## Branch B — Converged (or `epoch === maxEpochs`)

1. **Production Synthesis**: Restore exact production copy/dimensions onto the winning HTML / React `.tsx` / Full-Page Website / Motion artifact, applying 1 surgical polish pass and re-verifying all gates.
2. **Continual Learning Distillation (`winner-dna.json` + `--distill`)**:
   ```bash
   node skills/gestalt-send/scripts/gestalt-rl.mjs \
     --distill .gestalt/<slug> \
     --playbook .gestalt/playbook.json \
     --trajectories .gestalt/trajectories.jsonl \
     --domain <domain>
   ```
3. **Interactive Review & Studio (`--studio`)**: Optionally launch the zero-dependency local interactive gallery canvas (`node skills/gestalt-send/scripts/gestalt-rl.mjs --studio .gestalt/<slug> --port 4173`, or `--export-only`) for live iframe inspection and side-by-side Epoch diffs.
4. **Opt-In Upstream Taste Contribution Loop (`--prepare-contribution` + `ask_question`)**:
   - Whenever the user's persistent local taste profile (`~/.config/gestalt/taste-profile.json`) or playbook gained new choices/insights during this session, **offer an opt-in choice via `ask_question`** after finishing the deliverable (default = local-only; NEVER push or open a PR automatically):
     - **Option 1 `(Recommended)`**: Keep evolved taste & playbook in local `~/.config/gestalt/` only.
     - **Option 2**: Generate & preview a privacy-sanitized contribution bundle (`--prepare-contribution`) so the user can inspect the exact JSON and privacy audit first.
     - **Option 3**: Apply the sanitized preset into `community/taste-presets/<preset>.json` (`--prepare-contribution --apply-to-repo <repoDir>`) and open an upstream PR to `Heoooooon/opengestalt`.
   - Command to generate & privacy-audit the bundle (fails closed if any local path, URL, internal host, IP, email, or secret token is detected):
     ```bash
     node skills/gestalt-send/scripts/gestalt-rl.mjs \
       --prepare-contribution \
       --profile <evalProfile> \
       --domain <domain> \
       --out .gestalt/<slug>/contribution
     ```
5. **Deliver**: Reward Trajectory, Jury Trust Breakdown & Credit Wall (`credit-wall.png`), Final Polished Deliverable (`.html` / `.tsx` + desktop/mobile/full-page/motion-strip renders), and Local Taste Profile update summary.
