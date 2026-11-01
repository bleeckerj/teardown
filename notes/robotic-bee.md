# Mellis HB-7 model and sources

The visual reference is Julian's supplied image showing the Mellis HB-7 instrument interface, optic head, articulated legs, and wing traces. The original repository also retains its bee showcase in `docs/bee.gif`. The new implementation uses procedural geometry and does not alter either reference image.

## Technical background

- [Wyss Institute: RoboBee controlled flight](https://wyss.harvard.edu/media-post/robobee-controlled-flight-of-a-robotic-insect/) describes independently controlled wing actuation and compliant hinges.
- [Wyss Institute: The RoboBee flies solo](https://wyss.harvard.edu/news/the-robobee-flies-solo/) describes a four-wing platform and changes to its actuators and transmission. This source provides background for multiple wing pairs; its dimensions, mass, and power measurements are not used in this model.

The HB-7 geometry, six-leg arrangement, slider-driven wing roots, optics, and enclosure are chosen for this example. Harvard's RoboBee uses a different actuator architecture. The HTML does not reproduce its hardware or predict its flight performance.

## Dimensions and motion

Geometry units are centimeters. A leg has a 1.15 cm coxa, 3.8 cm femur, and 4.3 cm tibia. Each leg uses an analytic two-link solution after its coxa. The knee bends outward, and each segment retains its length throughout deployment. The body clearance at landing is 7.4 cm. Feet meet the ground when the flight starts and ends.

There are four wings: left and right forewings and hindwings. Forewing stroke is `A sin(2 pi f t + offset)`. Hindwings lag by 0.22 pi radians and use 86% of the forewing amplitude. Feathering varies by 12 degrees through the stroke. The frequency control covers 1–12 Hz; the amplitude control covers 5–60 degrees. Defaults are 7.5 Hz and 32 degrees. Changing frequency preserves the current phase.

Each root has a 0.9 cm horn and a 3.4 cm connecting rod. Its slider position is solved from the horn endpoint and fixed rod length. The cutaway shows the slider, rod, horn, hinge, wiring, and electronics. Wing traces sample earlier phases of the same motion. The wing chart samples the preceding 0.4 simulation seconds.

The 24-second flight follows smooth position segments: preflight, take-off, hover, translation, approach, and landing. Relative hover altitude is 0.28 m, with a 2 mm oscillation. Horizontal translation covers 0.18 m and 0.08 m along the two horizontal axes. Velocity readouts are analytic derivatives of that path, including its vertical oscillation. The body attitude and leg deployment follow the path. The path is prescribed; this model contains no aerodynamic lift calculation or flight controller.

Playback defaults to 0.2 times simulation speed. Instrument rates use simulation time. Scrubbing pauses playback, and manual interaction interrupts the guided inspection. Resume tour continues from the current sequence time. Reduced motion starts the page paused with its tour disabled. The sequence stops at 24 seconds.

## Power estimates

The display marks battery, draw, and motor temperature as estimates. Chosen average power in watts is `5.2 + 0.48 (f A_rad)^2`. The actuation component varies by `1 + 0.18 cos(2 phase)` to show cyclic electrical demand. Battery capacity is a teaching value of 0.9 Wh, with 84% initial charge. Consumed energy is average power multiplied by sequence time; battery fraction uses the 3600 J/Wh conversion. Bus current is instantaneous power divided by bus voltage. Temperature uses a chosen first-order response with a 12-second time constant.

These estimates are functions of the current settings and sequence time. Scrubbing or changing parameters recalculates them. They do not model a measured battery, thermal system, torque curve, or complete electrical drivetrain.

## Implementation

The entrypoint is `sims/bee-live/main.js`; the canonical guided inspection is `sims/bee-live/timeline.json`. Editable modules in `sims/bee-shared` separate the model, timeline, body, wings, legs, stage, charts, console, event handling, and CSS. The built page is `teardown-out/dist/bee-live.html`, with Three.js, geometry, and fonts bundled for offline use. Rebuild it after source changes.

`npm test` checks wing linkage lengths, all leg segments, frequency and amplitude limits, phase continuity, flight derivatives, landing contact, power units, and tour states. `npm run test:bee` checks the actual controls, all assemblies and individual leg selectors, display toggles, camera views, timeline scrubbing, every tour event, offline desktop and phone rendering, reduced motion, a lower-resolution render, and repeatable backward seeks. QA captures and the report are generated under `teardown-out/verification`.
