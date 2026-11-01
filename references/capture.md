# Film, sound, and frame review

Run `npm run doctor -- --video` in the installed repository. Capture needs Playwright's bundled headless Chromium and FFmpeg/FFprobe. Scores also need Python. Setup installs the bundled browser with `npx playwright install chromium`. Automated headless capture is separate from interactive review in the host's browser.

## Reference film

`npm run render:sample` exports the complete 20-second slider-crank tour at 1920 × 1080 and 60 fps. It derives sound cues from the shared model, renders a score, muxes and probes the film, and saves the MP4, WAV, and metadata under `teardown-out/exports`.

For another mechanism:

```sh
node /absolute/skill/root/sims/build.mjs v8-film
node /absolute/skill/root/sims/capture.mjs v8-film --size 1600x900 --dpr 1.2 --out teardown-out/v8-silent.mp4
python3 /absolute/skill/root/run_sfx.py /absolute/skill/root/sims/v8-shared/score.py --out teardown-out/v8.wav
```

Capture accepts a built name or HTML path and detects its rendering interface. Pass `--to` if the page exposes no duration. `--size` is the CSS composition; DPR multiplies output dimensions.

The existing `--music path/to/file --music-start auto` workflow remains available. Retain source-audio attribution.

## Inspect current output

```sh
node /absolute/skill/root/sims/capture.mjs v8-film --size 1600x900 --dpr 1 --stills beats --out teardown-out/verification/v8-tour.png
node /absolute/skill/root/sims/capture.mjs v8-film --size 1600x900 --dpr 1 --still 12.5 --out teardown-out/verification/v8-detail.png
node /absolute/skill/root/sheet.mjs --video teardown-out/exports/slider-crank.mp4 --timeline /absolute/skill/root/sims/slider-crank-film/timeline.json
```

Film timelines are copied beside built HTML. Custom HTML can supply `--timeline`. Use `--stills every:0.2 --from 3 --to 5` for a transition. Nonpositive steps fail before rendering.

Inspect every event, readout, cutaway, and camera transition. Inspect frames from the encoded film too. Confirm rate, dimensions, duration, and audio with FFprobe. Helpers fail on browser exceptions, failed resources, failed encoding, and invalid output. Software rendering does not establish device performance.

Scores target −14 LUFS with true peak at or below −2 dBFS. Check final AAC audio too. `wave.mjs` provides an optional waveform using explicit event times.

Keep verification imagery separate from public demo content. Apply host Photarium and provenance requirements to generated raster exports.
