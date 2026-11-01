# Scout-Sentinel service workstation

Editable source: `sims/scout-sentinel-shared` and `sims/scout-sentinel-live`. Build with `node sims/build.mjs scout-sentinel-live`. The authoritative build is `teardown-out/dist/scout-sentinel-live.html`; rebuild it after editing. It embeds Three.js, fonts, the original reference PNG, and the vector mark for offline operation.

## Visual sources

Photarium image `b1cfe66d-d8da-4714-7cce-f71ab86c4b00`, `JohnDeereScoutSentinelIsolatedClean.png`, supplies the visible machine. Its full 1254 × 1254 original is preserved in `references/assets/scout-sentinel.png` and embedded unchanged in the reference drawer. SHA-256: `b1210cd32f1b8241b5da6291e9d2a445fe616630b592894cd3135aa72c977c41`. Byte count: 1,261,390. Hosted original: https://imagedelivery.net/gaLGizR3kCgx5yRLtiRIOw/b1cfe66d-d8da-4714-7cce-f71ab86c4b00/full.

The image shows two legs. Its catalog alt text says four legs; visual inspection takes precedence for geometry and the local image description. Source metadata was left unchanged. The torso, recessed front sensors, green armor, yellow marks and lettering, blue beacon, antenna, roof loops, digitigrade legs, and split feet follow the source. There are no arms or separate head. Hidden cylinder seals, the controller, manifold, and hose routing are inferred additions required by the service views.

The leaping-deer vector path comes from Simple Icons, `icons/johndeere.svg`, blob `b8391f450fac5de21c6096e9cbda4e7a3d91754b`, https://github.com/simple-icons/simple-icons/blob/develop/icons/johndeere.svg. Local treatment uses a green path on a yellow background. The source association is saved in `references/assets/scout-sentinel.source.json`. Trademark ownership remains with John Deere. The interface supplies no manufacturer documentation or device connection.

## Bench dimensions and mechanics

All numeric dimensions below are chosen teaching inputs. The source image supplies no engineering drawing or physical scale.

| Input | Default |
|---|---|
| Scene scale | 0.05 m per scene unit |
| Thigh / shank | 12.7 / 13.4 scene units |
| Hip spacing | 12.4 scene units |
| Cylinder barrel | 6.2 scene units |
| Assumed bore | 55 mm |
| External test load | 1800 N |
| Fault / repaired leakage coefficient | 0.16 / 0.0015 s⁻¹ |
| Effective support stiffness | 22,000 N/m |
| Hold interval | 8 s |
| Operator settling criterion | 6 mm |
| Additional pressure-loss criterion | 15% |
| Playback | 0.65× |

`model.js` solves both planar two-link legs using inverse kinematics. Hip, knee, ankle, foot, and cylinder endpoints share this solution. Cylinder leverage is the reciprocal of the numerical derivative of actuator length with respect to vertical foot travel. Initial cylinder pressure follows virtual work and piston area. The hold response is `P(t) = P(0) exp(-leak × t)`. Foot settling follows `load × fractional pressure loss / stiffness`, capped at 60 mm; the rod travel and velocity are derived from the resulting leg pose. This is a bounded explanatory model, without friction, multibody dynamics, servo control, fluid compressibility, or a validated leakage diagnosis.

The default fault loses approximately 72% of its initial pressure and settles approximately 59 mm. The repaired response loses approximately 1.2% and settles approximately 1 mm. The right leg uses the repaired coefficients as a healthy reference. Supported tests lift the chassis by three scene units and keep both feet above the floor. The parked default stance meets the floor. Command position changes the chosen supported stance.

Circuit pressure is zero after power isolation or line disconnection. The hydraulic panel separately labels its retained hold sample. Fitting the seal retains the failed sample and pose until the verification starts. Pressure, force, rod travel, velocity, joint angles, and foot settling use the same model functions as the moving geometry. Amber and green traces show the retained baseline and repaired reference; a reference trace does not complete verification.

## Repair case and completion

The complaint is left-leg settling during a stationary hold test. Internal leakage is an initial model hypothesis. Eight named stages organize intake, baseline diagnosis, support and isolation, guard access, ordered line/pin/actuator removal, sealing-surface inspection and replacement, ordered reassembly, and verification. New manual case begins with no completed prerequisites or test results. The guided timeline supplies deterministic example states and pauses at stage boundaries. Any manual part or display action adopts the current stage for technician control.

Manual actuation requires installed support, a complete actuator/pin/line/guard assembly, and restored bench power. Removal requires support, power isolation, and confirmed pressure release. Replacement requires an exposed and inspected seal. Actual lockout procedures, pressure-release procedures, tooling, part numbers, fastener torques, and service limits require manufacturer service information; unavailable values are shown explicitly. The controls implement the bench prerequisites without prescribing physical repair instructions.

The exported JSON identifies its data source and leaves manufacturer specifications null. A test passes only if modeled settling is within the selected bench criterion and pressure loss is at most 15%. Completion also requires reassembly and matching baseline load, command, duration, bore, stiffness, and settling criterion. A passing test under changed conditions remains visible but cannot finish the case. Failed results remain in test history and the exported JSON bench report.

## Verification

`npm test` includes link constraints across the supported range, pressure and displacement derivatives, isolation, ordered actions, failed-sample retention, matched-condition completion, and deterministic guided states. `npm run test:scout` exercises the offline desktop interface, every selectable assembly, camera and display modes, full manual repair, blocked prerequisites, changed-condition rejection, report download, full-reference SHA-256, portrait controls, live playback, reduced motion, lower rendering resolution, and repeated pixels after backward seeking. Captures and JSON results are generated in ignored `teardown-out/verification`.

Automated checks use the repository's isolated bundled headless browser. They do not establish physical equipment performance or operator acceptance in a separate browser session. No film is included in this example.
