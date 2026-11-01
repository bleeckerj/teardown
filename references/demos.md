# Examples and verification

| Demo | Explanation | Editable source |
|---|---|---|
| V8 | Cross-plane crank, four-stroke cycle, valves, cutaways; illustrative pressure. | `sims/v8-shared` |
| Cessna 337 | Rack-and-pinion actuator and folding gear. | `sims/cessna-shared` |
| Strandbeest | Jansen linkage and foot path; illustrative wind response. | `sims/strandbeest-shared` |
| Slider-crank | Adjustable lengths, geometric displacement, and a compact tour. | `sims/slider-crank-shared` |
| Planetary gearbox | Draggable sun input, ring locking, independently driven ring, and calculated carrier speed. | `sims/planetary-shared` |
| Mellis HB-7 bee | Four articulated wings, six legs, instrument panels, wing-root cutaway, assembly isolation, exploded view, and a flight timeline. | `sims/bee-shared` |
| John Deere Scout-Sentinel | Two hydraulic legs, nine service panels, 22 selectable assemblies, a cylinder section, and an eight-stage repair with retained hold tests. | `sims/scout-sentinel-shared` |

The first four machines have live and film entry folders sharing the model. The gearbox, bee, and Scout-Sentinel have live entry folders. `npm run build:demos` builds the gallery at `teardown-out/dist/index.html`. `npm run preview` uses Server Control for a two-hour preview. Inspect the registry first, reuse a suitable instance, and report controls, expiration, and verified loopback and LAN URLs.

- `npm run doctor`: HTML requirements and optional media tools.
- `npm run doctor -- --video`: require the media toolchain.
- `npm test`: model, timeline, cue, and failure-handling checks.
- `npm run test:browser`: offline rendering and desktop/mobile interaction checks.
- `npm run test:planetary`: gearbox controls, direct input dragging, offline desktop/mobile rendering, live motion, reduced motion, and repeatable frames.
- `npm run test:bee`: bee controls and assemblies, every tour state, offline desktop/mobile rendering, reduced motion, lower resolution, and repeatable frames.
- `npm run test:scout`: service controls, all 22 assembly selections, ordered manual repair, matching-baseline verification, report export, complete source image, every guided state, phone controls, reduced motion, and repeatable frames.
- `npm run render:sample`: complete slider-crank film with sound.

Representative requests:

- `Use $teardown to explain a slider-crank with adjustable radius and rod length, live displacement, and a cutaway.`
- `Use $teardown to explain a planetary gearbox. Let me turn the input shaft, lock the ring gear, and see the output speed.`
- `Use $teardown to build a robotic bee with articulated wings and legs, adjustable wingbeat frequency and amplitude, instrument panels, assembly isolation, an exploded view, and a flight timeline.`
- `Show how landing gear retracts, with a gearbox close-up and a pause control.`
- `Export the slider-crank tour as a 20-second film with procedural sound.`

A simple flowchart or general website uses another workflow. Film production begins when requested.

Check boundary positions before visual work. Inspect every event after shared timing or renderer changes. Test controls, tour interruption and restart, reduced motion, readable mobile controls, and low-quality rendering. Verify installed helpers from an unrelated project directory.
