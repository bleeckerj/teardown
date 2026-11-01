# Modeling a mechanism

Use primary drawings, manuals, or measurements for a particular real machine. Keep dimensions and units in a parameter module, and retain source URLs and approximations in project notes.

The slider-crank is an ideal planar teaching mechanism. Position is `r cos(theta) + sqrt(L² - r² sin²(theta))`; displacement from maximum extension is `r + L - position`. Links are rigid; friction and compliance are omitted. Require `L > r`, and test stroke `2r`, periodicity, and rod length throughout a revolution.

Separate pure model functions from Three.js geometry, stage, controls, and film behavior. Export pure timing functions for sound-cue generation without a browser.

## Shared timeline

Each film entry contains `timeline.json`: positive `duration`, positive `fps`, and an ordered `events` array. Every event has `t` in seconds and machine-specific fields. Times fall within the duration. Use `sims/kit/timeline.js` for validation and review selection. Parameter values such as rpm are separate from timestamps.

The supplied Python scores use `scripts/audio-cues.mjs`. Power strokes and footfalls come from the animation timing functions. When adding a scored machine, extend this exporter or provide a project-specific cue exporter through the sound CLI.

## Rendering

Keep `render(t)` deterministic and safe to call out of order. Seed random geometry at setup and precompute integrated quantities. Expose `window.SIM = {ready, duration, fps, render}`. Capture also supports legacy `window.seek` pages.

Warm shaders before the live first frame. Test a low-quality tier and report the actual capture GPU. Useful checks inherited from the examples:

- Express inverted smoothstep as `1 - smoothstep(low, high, value)`.
- Clamp shader `pow` bases to prevent NaNs propagating through bloom.
- Use polygon offset for decals and shadow surfaces sharing a plane.
- Apply cutaway planes to GTAO normals and visible materials.
- Keep bloom and near-white materials from erasing detail.
