# Community Taste Presets (`community/taste-presets/`)

Opt-in, privacy-sanitized taste presets contributed by OpenGestalt users after evolving their local `~/.config/gestalt/taste-profile.json` across real design runs.

## Privacy & Sanitization Invariant

Every preset in this directory MUST be generated and verified by:

```bash
node skills/gestalt-send/scripts/gestalt-rl.mjs \
  --prepare-contribution \
  --preset-name <profile>-<domain> \
  --out .gestalt/contribution
```

The audit flags recognized path, URL, internal hostname, IPv4, email, and credential patterns. Inspect the exact exported JSON before sharing, especially free-text lessons and older traits. Earlier versions could turn identifying punctuation into hyphens.

Only generalized kebab-case traits (`likedTraits`, `bannedTraits`), numeric 10D centroids, quadrant/topology preference counts, domain-to-`evalProfile` mappings, and sanitized playbook rules are included.

## Preset Schema (`gestalt-community-taste-v1`)

```json
{
  "schemaVersion": "gestalt-community-taste-v1",
  "presetId": "product-ui-telemetry",
  "generatedAt": "2026-12-05",
  "upstreamRepo": "minpeter/opengestalt",
  "domainProfiles": {
    "telemetry-dashboard": "product-ui"
  },
  "profiles": {
    "product-ui": {
      "sampleChoices": 5,
      "likedSamples": 5,
      "rejectedSamples": 15,
      "likedCentroid10D": [0.965, 0.045, 0.002, 0.0, 0.26, 0.10, 0.72, 0.78, 0.0, 0.017],
      "rejectedCentroid10D": [0.54, 0.25, 0.15, 0.01, 2.52, 0.28, 0.74, 0.61, 1.61, 0.23],
      "preferredQuadrants": { "stark-monochrome-light": 4, "stark-monochrome-dark": 1 },
      "avoidedQuadrants": { "vivid-chromatic": 5 },
      "preferredTopologies": { "dense-app-workspace": 5 },
      "avoidedTopologies": { "hardware-instrument": 4 },
      "likedTraits": ["hairline-minimal", "tabular-nums", "semantic-status-dots"],
      "bannedTraits": ["fake-hardware-dials", "corner-screws", "pastel-saas-cards"]
    }
  },
  "generalizedLessons": []
}
```
