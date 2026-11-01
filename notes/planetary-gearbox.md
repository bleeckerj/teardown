# Planetary gearbox model

This teaching gearset has a sun input, three planets, an internal ring, and a carrier output.

## Sources

- [Jönköping University, Applied Mechanics: planetary gears](https://mechanics.ju.se/MachineElements/planetary-gears.html): the Willis speed relationship and the need for two independent member speeds.
- [KHK, Internal Gears technical reference](https://khkgears.net/pdf/internal-tech.pdf), section on planetary gear mechanisms: tooth-count relation, equal-spacing assembly condition, adjacent-planet clearance, and interference limits.

## Chosen dimensions

| Parameter | Teaching value |
|---|---|
| Sun / each planet / ring teeth | 24 / 24 / 72 |
| Planets | 3, equally spaced |
| Module / pressure angle | 2 mm / 20 degrees |
| Sun and planet pitch radii | 24 mm |
| Ring pitch radius | 72 mm |
| Planet-center radius | 48 mm |
| Sun and planet face width / ring face width | 12 mm / 18 mm |

The model validates `Nr = Ns + 2 Np`, integer `(Ns + Nr) / planetCount`, and `Np + 2 < (Ns + Np) sin(pi / planetCount)`. All gears use the same module. Tooth flanks use sampled involutes; the root transitions are simplified. Carrier arms, shafts, clamps, clearances, and housing thicknesses support the explanation. The model is unsuitable for manufacturing or strength calculations.

## Kinematics

The Willis relationship is `Ns (ws - wc) + Nr (wr - wc) = 0`, where `w` is angular speed and subscripts denote sun, carrier, and ring. Thus:

```text
carrier rpm = (sun rpm + 3 × ring rpm) / 4
planet rpm = carrier rpm - (sun rpm - carrier rpm)
```

| Sun rpm | Ring rpm | Carrier rpm | Condition |
|---:|---:|---:|---|
| 60 | 0 | 15 | Locked ring, 4:1 reduction |
| -60 | 0 | -15 | Reversed input |
| 60 | 30 | 37.5 | Both members driven |
| 60 | -20 | 0 | Carrier stationary |
| 60 | 60 | 60 | All members rotate together |

Angles use the same linear relationship. Planet spin includes the assembly phase at each carrier station. The model tests both external and internal mesh phase over many rotations. Locking the ring changes its speed to zero while retaining its current angle.

An unlocked ring has a prescribed speed, including zero. Removing the clamp does not predict a free ring's response to torque. Loads, friction, backlash, compliance, and acceleration are omitted. Manual rotation pauses automatic motion; rpm readouts retain the calculated rates at the selected settings. The animation's 0.25 playback factor is separate from the rpm calculation.

## Source and verification

The entrypoint `sims/planetary-live/main.js` imports the editable implementation in `sims/planetary-shared`. In that folder, `model.js` holds kinematics, `gear-profile.js` tooth curves, `geometry.js` meshes, `stage.js` scene and picking, `console.js` controls and readouts, `app.js` event handling and animation, and `style.css` layout.

`npm test` includes gearbox assembly, meshing, profile, speed, reversal, and locking tests. `npm run test:planetary` checks offline desktop and phone rendering, actual canvas picking and dragging, input controls, locking continuity, live animation, reduced motion, and repeatable backward seeks. Browser QA images and the JSON report are generated under `teardown-out/verification`. Build the standalone HTML with `node sims/build.mjs planetary-live`; it bundles the runtime and fonts and needs rebuilding after source changes.
