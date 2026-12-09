# Gestalt Designs Live — prompt set (2026-12-02/03)

Viewer prompts that **Gestalt** (the design model from @bnj / The Creativity Company, formerly Variant) designed live on X, each paired with Gestalt's own output. Use it to run OpenGestalt on the same briefs and compare.

- **270 prompts** with the Gestalt output thumbnail for every one (`gestalt-thumbs/`).
- **7 of them** also have @k_grajeda's Gestalt vs **Juice-1** (@skirano, 27B) screenshots, plus one broadcast frame showing the prompt on stream (`juice1-compare/`).

| Format (Gestalt's own label) | Count | Suggested `evalProfile` / manifold |
|---|---:|---|
| `desktop` | 186 | Landing and marketing pages: `editorial-showcase` / `editorial-landing`. Apps, dashboards and tools: `product-ui` / `app-workspace`. |
| `mobile` | 60 | `product-ui` / `mobile-showcase` (Gestalt shows 3 phone screens side by side) |
| `poster` | 13 | `editorial-showcase` / `full-bleed-poster` |
| `square` | 4 | `editorial-showcase`: labels, wrappers and invites |
| `slides` | 4 | `editorial-showcase` / `presentation-deck` |
| `component` | 3 | `editorial-showcase` / `brand-guidelines`: a label, a branding set and floor plans |

75 prompts include a link to a live website, usually as a redesign request (`hasUrl: true`). The site may have changed since the stream, so the self-contained prompts are the fairer comparison.

## Files

```
prompts.json                       all 270 prompts (schema below)
prompts.md                         the same list as a table, with replay and thumbnail links
manifest.json                      pairs every image here with its original in the local archive (below)
gestalt-thumbs/<designId>.jpg      Gestalt output, first screen, 1024x540, byte-identical to gestalt.stream/t/<designId>
juice1-compare/<NN-slug>/
  gestalt.jpg                      Gestalt output as captured by @k_grajeda (full page; shrunk from 2x to 1x, <= 400 KB)
  juice1.jpg                       Juice-1 output for the same prompt (same capture, same shrink)
  stream-frame.jpg                 broadcast frame with the prompt in the blue "now designing" bubble (960x960)
```

This repository holds only these small images (about 19 MB). The full-size originals are in the separate private repo [`minpeter/gestalt-live-archive`](https://github.com/minpeter/gestalt-live-archive); see [Local archive](#local-archive).

### The 7 Juice-1 comparison prompts

| # | Prompt | Requester | Format | Hint |
|---|---|---|---|---|
| 01 | a not boring weather app | @asallen | mobile | `product-ui` / `mobile-showcase` |
| 02 | a landing page for a pair of smart gloves that translate ASL to speech in real time and speech back to the wearer | @vision1nil | desktop | `editorial-showcase` / `editorial-landing` |
| 03 | Create a website that calculates cyclist aerodynamics visualisations, complete with color coded air stream lines, and easy to understand control panels to change the position of the cyclist across a wide variety of bicycles | @kahhoe | desktop | `product-ui` / `app-workspace` |
| 04 | iOS app for calibrating vinyl turntables inspired by Nothing | @Shmall | mobile | `product-ui` / `hardware-instrument` |
| 05 | A dark themed cockpit style dashboard to monitor my spaceship | @Nomandsign | desktop | `product-ui` / `hardware-instrument` |
| 06 | AI contract and signing app with notion like editor and interface dark mode, neutral colors | @abdulsalam_os | desktop | `product-ui` / `app-workspace` |
| 07 | a website design for CreateMend, an online art therapy workshop experience that provides guided art therapy for people. with a community that gives people a space to express themselves and process through the ups and downs of life. | @samuelgrayart | desktop | `editorial-showcase` / `editorial-landing` |

The hints are our guess, not Gestalt's. @k_grajeda notes the comparison is not like for like: Juice-1 is one shot from a single model, and Gestalt is a pipeline of coding agents.

## `prompts.json`

```jsonc
{
  "schemaVersion": "gestalt-live-prompts-v1",
  "event": { "broadcasts": [ ... ], "gallery": "https://gestalt.stream/gallery.json" },
  "sources": [ ... ],
  "counts": { "total": 270, "byFormat": { ... }, "juice1Compared": 7, "withUrl": 75 },
  "prompts": [
    {
      "n": 13,                                  // position in the gestalt.stream gallery (roughly newest first)
      "designId": "2abe8501-…",
      "prompt": "a not boring weather app",     // HTML entities decoded; "promptRaw" keeps the original when they differ
      "requester": "@asallen",
      "format": "mobile",
      "hasUrl": false,                          // the prompt contains an http(s) link
      "gestaltThumb": "gestalt-thumbs/2abe8501-….jpg",
      "replayUrl": "https://gestalt.stream/d/2abe8501-…",   // replay page
      "artifactUrl": "https://gestalt.stream/r/2abe8501-…", // Gestalt's final HTML
      "juice1Compare": {                        // only on the 7
        "source": "https://x.com/k_grajeda/status/…",
        "gestaltScreenshot": "juice1-compare/01-not-boring-weather-app/gestalt.jpg",
        "juice1Screenshot": "juice1-compare/01-not-boring-weather-app/juice1.jpg",
        "originalMedia": { "gestalt": "https://pbs.twimg.com/…", "juice1": "https://pbs.twimg.com/…" },
        "streamFrame": { "file": "…/stream-frame.jpg", "broadcast": "2BlqpZKAQbdZbL", "utc": "2026-12-03T10:11:08Z", "offsetSec": 46392 },
        "evalProfileHint": "product-ui",
        "manifoldHint": "mobile-showcase"
      }
    }
  ]
}
```

## Comparing an OpenGestalt run

1. Run OpenGestalt (`skills/gestalt-send`) on `prompt` with the profile from the table above.
2. Render Gestalt's original HTML through the same engine. `--render` reads a `urls.json` in the variants directory:

   ```bash
   mkdir -p .gestalt/live-cmp/gestalt
   echo '[{"id":"gestalt-cyclist","url":"https://gestalt.stream/r/7530e118-b0b2-4a58-a4ea-563d42794ccb"}]' \
     > .gestalt/live-cmp/gestalt/urls.json
   node skills/gestalt-send/scripts/gestalt-rl.mjs --render .gestalt/live-cmp/gestalt --out .gestalt/live-cmp/renders
   node skills/gestalt-send/scripts/gestalt-rl.mjs --audit-dom .gestalt/live-cmp/gestalt --out .gestalt/live-cmp/dom-audit.json
   node skills/gestalt-send/scripts/gestalt-rl.mjs --score .gestalt/live-cmp/renders --dom .gestalt/live-cmp/dom-audit.json \
     --profile product-ui --manifold app-workspace --out .gestalt/live-cmp/score.json
   ```

   Score your own renders with the same `--profile` and `--manifold`.
3. Put the two side by side visually with `gestalt-thumbs/<designId>.jpg` (and `juice1.jpg` for the 7).

Caveats:
- The HTML at `artifactUrl` loads its generated images from `gestalt.stream`. To render without the site, use the local archive. Serve it over http, because the pages use `<img crossorigin>` and three.js loaders that fail under `file://`:

  ```bash
  python3 -m http.server 8765 --bind 127.0.0.1 -d ~/datasets/gestalt-live &
  node skills/gestalt-send/scripts/gestalt-rl.mjs --render ~/datasets/gestalt-live/render --out .gestalt/gestalt-live/renders
  ```

  `render/urls.json` lists all 270 offline pages. Each render is named `<designId>.png`.
- Canvas, WebGL and animated parts can come out blank in headless Chrome. Examples: the airflow field in `03-cyclist-aero-visualizer` stays at "Solving" even with `--wait-ms 8000`; the dot-matrix "I love you." in `02-asl-smart-gloves-landing` and the "ramen" wordmark poster were missing at the default 3 s wait. Posters and phone layouts also get cropped by the default 1440x900 viewport. For visual comparison, use the thumbnail as the source of truth.

## Local archive

Everything was downloaded on **2026-12-06**. The full archive (about 3.4 GB) is kept in the private repo **[`minpeter/gestalt-live-archive`](https://github.com/minpeter/gestalt-live-archive)**. It is plain git with no LFS; the largest file is 26.9 MiB. The examples here assume you clone it to `~/datasets/gestalt-live/` (`manifest.json` calls this `datasetRoot` and records the repo as `archiveRepo`):

```bash
git clone https://github.com/minpeter/gestalt-live-archive.git ~/datasets/gestalt-live
```

The archive's own `README.md` covers sources, SHA-256 verification and offline rendering. `manifest.json` here records, for each design, the original paths relative to that folder, so you can match a repo thumbnail to its full-size files.

| Path in `~/datasets/gestalt-live/` | What | Source |
|---|---|---|
| `gestalt.stream/r/<designId>.html` | Gestalt's final HTML, unmodified (270 files, 97 MB) | `https://gestalt.stream/r/<designId>` |
| `gestalt.stream/design/<uuid>/assets/<sha256>.png` | generated images referenced by that HTML (1,419 PNG + 1 MP4, about 3.2 GB). The file name is the SHA-256 of the content. | the URL with the same path |
| `offline/<designId>.html` | the same HTML with asset URLs rewritten to the local copies, so it renders without the site (serve it over http) | derived |
| `render/urls.json` | `http://127.0.0.1:8765/offline/<designId>.html` for all 270, in the format `--render` reads | derived |
| `gestalt.stream/t/<designId>.jpg` | thumbnails (the same files as `gestalt-thumbs/`) | `https://gestalt.stream/t/<designId>` |
| `x.com/k_grajeda/media/*.jpg`, `video/*.mp4` | the 14 comparison screenshots at full 2x size, and the thread's comparison video | `pbs.twimg.com` / `video.twimg.com` |
| `broadcast/<broadcastId>/` | the 7 frames used here, plus the 30 s OCR sample frames and their text | X broadcast replays |
| `sources/` | raw `gallery.json`, the fxtwitter and syndication JSON for the threads used, and the asset URL list | see each file name |

## How the set was collected

1. @k_grajeda's thread ([2128964582290903113](https://x.com/k_grajeda/status/2128964582290903113), introduced in Korean by [@yulmu_coffee](https://x.com/yulmu_coffee/status/2129165538022535673)) has 7 prompts, each with a Gestalt and a Juice-1 screenshot. In each post, the first image is Gestalt and the second is Juice-1, and each image is labelled.
2. During the stream @bnj replied to requesters with `gestalt.stream/d/<id>` links. The replay page on that site loads the public `gestalt.stream/gallery.json`, which lists **every** design: id, prompt, requester and format. That list is the source of the 270. The 7 thread prompts match gallery entries verbatim, and so do all 8 designs @bnj linked in his replies.
3. Broadcast replays (no login needed):
   - [`2lgdVqBNeRdqmp`](https://x.com/i/broadcasts/2lgdVqBNeRdqmp): first attempt, 19:15–19:50 UTC Dec 2, which died after a deploy.
   - [`2BlqpZKAQbdZbL`](https://x.com/i/broadcasts/2BlqpZKAQbdZbL): relaunch, 21:17 UTC Dec 2 to 10:51 UTC Dec 3, announced in [this post](https://x.com/bnj/status/2128237377483350340).

   Frames were sampled every 30 s across the whole first broadcast and across the last 3.6 h of the second (07:15–10:51 UTC), then OCR'd. The designs built in the first broadcast (`@jinsu`, `@lordBumping99`, `@jatioii`, `@dayvhwang_`, `@Chronofrog23`, …) are in the gallery too, and each of the 7 Juice-1 prompts is visible on stream in the blue bubble. The video itself is not stored.

## Not included

- **Requests that were never designed.** The stream showed incoming replies as grey bubbles, and the announcement has about 1.2k replies against 270 designs. These have no Gestalt output to compare against. The reply list for that post could not be fetched either: the fxtwitter API errors on the broadcast post, and X needs a login.
- **Quote posts** of @k_grajeda's thread (17). Listing them needs X search, which is unavailable without logging in.
- **Juice-1 outputs** for anything beyond the 7.

## Rights

The images are third-party work kept for internal evaluation reference only. Gestalt outputs belong to The Creativity Company, the comparison screenshots were posted by @k_grajeda, and the broadcast frames come from @bnj's stream. The repository's MIT license does not cover them.
