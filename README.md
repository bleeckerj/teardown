# Teardown for Codex

A Codex skill for building interactive 3D explainers of mechanical systems. Open a cutaway, isolate a part, change an input, and follow the readouts calculated from the moving mechanism.

Seven examples are included: a V8 four-stroke engine, Cessna 337 landing gear, a Strandbeest walking linkage, an adjustable slider-crank tutorial, a planetary gearbox, the Mellis HB-7 robotic bee, and the John Deere Scout-Sentinel service workstation. The first four have live and film entrypoints; the gearbox, bee, and service workstation are interactive. A gallery opens the live demos, and the slider-crank has a complete 20-second reference-film workflow.

## Install

The working repository is the authoritative source. Julian's local installation uses:

```sh
git clone https://github.com/bleeckerj/teardown.git ~/Code/nfl-codex-teardown
cd ~/Code/nfl-codex-teardown
npm ci
npx playwright install chromium
mkdir -p ~/.agents/skills
ln -s ~/Code/nfl-codex-teardown ~/.agents/skills/teardown
```

Keep one installed link to avoid duplicate entries. Codex supports symlinked skill folders. If discovery has not refreshed, restart Codex when convenient.

Node 20.10 or newer is required. FFmpeg, FFprobe, and Python support film and sound. HTML builds work without those media tools. `npm run doctor` reports availability; add `-- --video` to require film dependencies.

## Use

> Use $teardown to build an adjustable slider-crank with live displacement readings and a cutaway.

> Use $teardown to explain a planetary gearbox. Let me turn the input shaft, lock the ring gear, and see the output speed.

> Use $teardown to build a robotic bee with articulated wings and legs, adjustable wingbeat frequency and amplitude, assembly isolation, exploded and cutaway views, live instrument panels, and a scrub-able flight timeline.

> Show how a mechanical watch escapement works as an interactive 3D mechanism.

> Export the slider-crank tour as a 20-second film with procedural sound.

Interactive HTML is the default output. Film and sound are generated when requested. Sources and assumptions distinguish measured dimensions from illustrative parameters.

## Demos

```sh
npm run build:demos
npm run preview
npm test
npm run test:browser
npm run test:planetary
npm run test:bee
npm run test:scout
npm run render:sample
```

The gallery is `teardown-out/dist/index.html`. Each live and film page bundles Three.js and fonts for offline use. The reference film is `teardown-out/exports/slider-crank.mp4`; edit `sims/slider-crank-shared` to change its source. Rebuild generated output after editing.

Open `teardown-out/dist/planetary-live.html` for the gearbox. Drag the red sun, use the input-angle slider, or step the shaft by 15 degrees. The ring starts locked: a 60 rpm sun produces a 15 rpm blue carrier. Unlock the ring to set a second speed; the “Hold output still” preset uses a 60 rpm sun and a −20 rpm ring. Front and three-quarter views, a lifted carrier, pause, reset, and keyboard controls support examination. Animation plays at quarter speed while readouts show the calculated rates at the selected settings. Edit `sims/planetary-shared` and rebuild with `node sims/build.mjs planetary-live`.

Open `teardown-out/dist/bee-live.html` for Mellis HB-7. Its four wings and six articulated legs sit between numbered instrument panels. Adjust wingbeat frequency and amplitude, isolate an assembly or individual leg, expose the wing-root drive, separate the shells, and scrub the 24-second flight. Manual interaction takes control from the guided inspection; Resume tour restores it. Playback starts at 0.2×. Edit `sims/bee-shared` and `sims/bee-live/timeline.json`, then rebuild with `node sims/build.mjs bee-live`. Sources, dimensions, the preset flight path, and power estimates are explained in [notes/robotic-bee.md](notes/robotic-bee.md).

Open `teardown-out/dist/scout-sentinel-live.html` for the John Deere Scout-Sentinel service workstation. Nine instrument panels surround a two-legged robot built from the Photarium reference. Scrub the eight-stage inspection, select and isolate 22 assemblies, expose the cylinder section, or use New manual case to work through a supported hold test, ordered removal, seal replacement, reassembly, and verification. Change load, command position, leakage, or the bench settling criterion. A passing verification requires the original test conditions and retains failed results. The complete reference is bundled without cropping. Edit `sims/scout-sentinel-shared` and rebuild with `node sims/build.mjs scout-sentinel-live`. Model assumptions and source details are in [notes/scout-sentinel-service.md](notes/scout-sentinel-service.md); the implementation brief is [prompts/john-deere-scout-sentinel-service.md](prompts/john-deere-scout-sentinel-service.md).

The preview command uses Server Control, agent origin, a two-hour lifetime, and an all-interface listener. Verify the actual loopback and active LAN URLs and page assets before handing it over. Inspect, logs, stop, and restart controls remain available in Server Control.

Generated files are ignored by Git. `teardown.config.json` holds output and preview settings. Existing executable environment overrides remain compatible. `sims/build.mjs` accepts `--out-dir` for a particular build. See [SKILL.md](SKILL.md) and its references for custom mechanisms, capture, and verification.

## Architecture

Pure model and timing modules supply geometry, charts, and mechanical sound cues. Canonical JSON timelines supply tour events. Capture detects the rendering interface, checks browser and encoder failures, and probes the resulting video. Mobile controls remain readable below the mechanism. Reduced motion disables automatic touring.

The V8 pressure curve and Strandbeest wind response are illustrative. The slider-crank uses an ideal geometric model with adjustable teaching dimensions.

The planetary gearbox uses the Willis relationship with 24 sun teeth, 24 teeth per planet, and 72 ring teeth. An unlocked ring is a prescribed second input. This kinematic model omits loads, losses, and acceleration. Sources, meshing constraints, and chosen dimensions are in [notes/planetary-gearbox.md](notes/planetary-gearbox.md).

## Credits

Adapted from [elvarofficial/teardown](https://github.com/elvarofficial/teardown). Runtime, capture, and sound foundations come from [whaleyxbt/claude-motion](https://github.com/whaleyxbt/claude-motion). Recorded CC0 samples were prepared by [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics); sources remain in `sfx/samples/SOURCES.md`.

Original MIT license notices remain in LICENSE.
