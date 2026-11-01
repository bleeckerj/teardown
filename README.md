# Teardown for Codex

A Codex skill for building interactive 3D explainers of mechanical systems. Open a cutaway, isolate a part, change an input, and follow the readouts calculated from the moving mechanism.

Four examples are included: a V8 four-stroke engine, Cessna 337 landing gear, a Strandbeest walking linkage, and an adjustable slider-crank tutorial. Every example has live and film entrypoints. A gallery opens the live demos, and the slider-crank has a complete 20-second reference-film workflow.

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

> Show how a mechanical watch escapement works as an interactive 3D mechanism.

> Export the slider-crank tour as a 20-second film with procedural sound.

Interactive HTML is the default output. Film and sound are generated when requested. Sources and assumptions distinguish measured dimensions from illustrative parameters.

## Demos

```sh
npm run build:demos
npm run preview
npm test
npm run test:browser
npm run render:sample
```

The gallery is `teardown-out/dist/index.html`. Each live and film page bundles Three.js and fonts for offline use. The reference film is `teardown-out/exports/slider-crank.mp4`; edit `sims/slider-crank-shared` to change its source. Rebuild generated output after editing.

The preview command uses Server Control, agent origin, a two-hour lifetime, and an all-interface listener. Verify the actual loopback and active LAN URLs and page assets before handing it over. Inspect, logs, stop, and restart controls remain available in Server Control.

Generated files are ignored by Git. `teardown.config.json` holds output and preview settings. Existing executable environment overrides remain compatible. `sims/build.mjs` accepts `--out-dir` for a particular build. See [SKILL.md](SKILL.md) and its references for custom mechanisms, capture, and verification.

## Architecture

Pure model and timing modules supply geometry, charts, and mechanical sound cues. Canonical JSON timelines supply tour events. Capture detects the rendering interface, checks browser and encoder failures, and probes the resulting video. Mobile controls remain readable below the mechanism. Reduced motion disables automatic touring.

The V8 pressure curve and Strandbeest wind response are illustrative. The slider-crank uses an ideal geometric model with adjustable teaching dimensions.

## Credits

Adapted from [elvarofficial/teardown](https://github.com/elvarofficial/teardown). Runtime, capture, and sound foundations come from [whaleyxbt/claude-motion](https://github.com/whaleyxbt/claude-motion). Recorded CC0 samples were prepared by [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics); sources remain in `sfx/samples/SOURCES.md`.

Original MIT license notices remain in LICENSE.
