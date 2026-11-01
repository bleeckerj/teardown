---
name: teardown
description: Build interactive mechanical 3D explainers with cutaways, moving parts, and model-driven readouts as offline HTML. Use for engines, gears, pumps, and linkages; optionally export a guided film. Ordinary diagrams and general websites use other workflows.
---

# Teardown

Build a mechanism people can examine. The default deliverable is interactive HTML with editable source. Include film or procedural sound when requested.

The skill root is the folder containing this file. Resolve resources from that location, including through a symlink. Run build commands from the requesting project's chosen folder so output belongs to that project.

## Model the mechanism

Identify the machine, intended explanation, references, and destination from the request and project context. Use primary manuals, drawings, or measurements for a real machine. Keep sources and assumptions in project notes. Distinguish sourced measurements, calculated values, and teaching parameters. The supplied V8 pressure model and Strandbeest wind response are illustrative.

Read [modeling.md](references/modeling.md) when building or changing a mechanism. Copy the closest example; use the slider-crank for a small implementation. Keep pure math, geometry, presentation, controls, and timing in focused modules. Every pose, gauge, and chart reads from the same model. Test geometric constraints and limiting positions independently of the renderer.

## Build interactive HTML

Run the installed skill's `scripts/doctor.mjs` to check dependencies. Setup uses `npm ci` in the skill folder. HTML builds need Node and the pinned npm dependencies; media tools are optional.

A custom mechanism has an entry folder with `main.js`. Import shared helpers through `teardown-kit/runtime.js` and other `teardown-kit/` paths. From the requesting project:

```sh
node /absolute/skill/root/sims/build.mjs ./my-machine --out-dir ./teardown-out/dist
```

Default output is `teardown-out/dist` under the current working directory. Use `teardown.config.json` for repeatable output and executable settings. CLI output options select a particular export. Existing environment overrides remain supported for compatibility.

Include readable controls, pause, reset, useful views, and access to the part doing the work. Add isolation or cutaways where useful. Keep the mechanism and readouts usable on portrait mobile and desktop, support keyboards, and respect reduced motion. Tours hand over on interaction and provide a resume control.

Use white, black, or a user-approved background. Preserve supplied reference images in full. Apply the host's image persistence requirements to new raster content.

## Verify and deliver

Read [demos.md](references/demos.md) for the examples and verification requests. Build current source and inspect the rendered page. Check interaction, mobile layout, numerical readouts, and every tour state. A build alone establishes no visual result.

Use the host's in-app browser for interactive review. Follow its lifecycle policy: operator previews need Server Control ownership, an explicit lifetime, and verified loopback and active LAN URLs. Use managed-servers guidance when available. The repository's preview command uses the Server Control CLI. Report exact browser limitations and pending checks when access is unavailable.

For film, sound, or frame exports, read [capture.md](references/capture.md). Use a canonical tour timeline, deterministic frames, and sound cues derived from the animation's timing functions.

Deliver the absolute parent folder, editable source, HTML, and requested exports. Identify required external assets, generated files needing rebuilding, and completed verification. A preview URL supplements durable files.
