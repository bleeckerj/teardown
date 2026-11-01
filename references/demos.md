# Examples and verification

| Demo | Explanation | Editable source |
|---|---|---|
| V8 | Cross-plane crank, four-stroke cycle, valves, cutaways; illustrative pressure. | `sims/v8-shared` |
| Cessna 337 | Rack-and-pinion actuator and folding gear. | `sims/cessna-shared` |
| Strandbeest | Jansen linkage and foot path; illustrative wind response. | `sims/strandbeest-shared` |
| Slider-crank | Adjustable lengths, geometric displacement, and a compact tour. | `sims/slider-crank-shared` |

Each machine has live and film entry folders sharing the model. `npm run build:demos` builds the gallery at `teardown-out/dist/index.html`. `npm run preview` uses Server Control for a two-hour preview. Inspect the registry first, reuse a suitable instance, and report controls, expiration, and verified loopback and LAN URLs.

- `npm run doctor`: HTML requirements and optional media tools.
- `npm run doctor -- --video`: require the media toolchain.
- `npm test`: model, timeline, cue, and failure-handling checks.
- `npm run test:browser`: offline rendering and desktop/mobile interaction checks.
- `npm run render:sample`: complete slider-crank film with sound.

Representative requests:

- `Use $teardown to explain a slider-crank with adjustable radius and rod length, live displacement, and a cutaway.`
- `Show how landing gear retracts, with a gearbox close-up and a pause control.`
- `Export the slider-crank tour as a 20-second film with procedural sound.`

A simple flowchart or general website uses another workflow. Film production begins when requested.

Check boundary positions before visual work. Inspect every event after shared timing or renderer changes. Test controls, tour interruption and restart, reduced motion, readable mobile controls, and low-quality rendering. Verify installed helpers from an unrelated project directory.
