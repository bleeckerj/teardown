Use $teardown to build an interactive John Deere Scout-Sentinel service workstation for a technician at an authorized John Deere service center. Create working HTML with a detailed 3D machine, a full instrument-panel interface, and a guided diagnostic and repair sequence.

Work in `/Users/julian/Code/nfl-codex-teardown`. Add a separate Scout-Sentinel example alongside the existing demos.

**Source and machine identity**

Use Photarium image `b1cfe66d-d8da-4714-7cce-f71ab86c4b00` as the visual authority. Retrieve and inspect its original through Photarium. A hosted reference is https://imagedelivery.net/gaLGizR3kCgx5yRLtiRIOw/b1cfe66d-d8da-4714-7cce-f71ab86c4b00/full.

The catalog calls this machine Scout-Sentinel. The image shows exactly two legs; its stored alt text incorrectly says four. Preserve these features:

- A broad, boxy green torso with sloping armor panels, exposed fasteners, service-panel seams, and modest paint wear.
- A recessed rectangular front sensor cluster and yellow JOHN DEERE lettering below it.
- Yellow leaping-deer markings on the body and leg armor.
- A blue roof beacon, a tall slender antenna, and exposed hoses and cable loops across the roof.
- Two substantial articulated legs with hip pivots, knee linkages, long lower-leg assemblies, exposed hydraulic cylinders, chrome piston rods, dark joints, and split mechanical feet.

The torso houses the sensors directly. Keep the machine without arms or a separate head and neck. Preserve its proportions, stance, visible hardware, and weathered industrial finish. Derive hidden geometry only as needed for the mechanism and keep those assumptions in project notes.

Keep the complete source image available in a reference drawer, contained at its natural aspect ratio. Show its antenna, both feet, surrounding whitespace, and complete edges. Build the main machine as articulated 3D geometry.

**Service-screen composition**

Design the screen as practical workshop software used beside a machine in a service bay. Match the visual density of the original Teardown instrument interfaces and the Mellis HB-7 example, with a substantial central machine and numbered panels on both sides.

Target a 1600 × 1000 desktop view. Give the 3D viewport approximately 55–60% of the width, with compact instrument rails and a repair timeline below it. Keep labels readable at normal zoom. Use pure white backgrounds, fine cool-gray dividers, black text, dark green navigation, and restrained John Deere yellow highlights. Match the machine's green and yellow to the source image. Use clear sans-serif headings and monospaced measurements, units, identifiers, and timestamps. Reserve amber and red for conditions requiring attention.

The header should read JOHN DEERE / AUTHORIZED SERVICE, followed by Scout-Sentinel and Service Workstation. Include unit identification, work order, technician, session state, and selected assembly. Leave unavailable identification fields unassigned. Establish the data source once as Bench model; calculated readings must remain distinct from live equipment measurements.

The opening screen should show the complete machine in the source image's three-quarter orientation. Select the left knee actuator for inspection, highlight it in yellow, and display a matching diagnostic trace and procedure step. Define left and right from the machine's own forward direction and use that convention throughout.

**Numbered instrument panels**

1. Machine condition. Show the current operating state, support state, energy-isolation state, selected assembly, and diagnostic-session status. Conditions must change when the technician changes modes or advances the procedure.

2. Hydraulic actuation. Show the selected cylinder's commanded and actual travel, normalized stroke, extension velocity, and pressure readings supported by the bench model. Include a circuit inset whose cylinder and highlighted flow path match the selected 3D actuator.

3. Leg geometry. Show separate left and right hip, knee, and ankle angles, foot-contact indicators, command-versus-position traces, and tracking error. Selecting a row should highlight and frame the corresponding joint.

4. Active diagnostics. Present the selected complaint, observations, test status, and related components. Selecting an observation should locate the relevant mechanism and open its test. Use descriptive conditions rather than fabricated manufacturer fault codes.

5. Assembly browser. Provide a selectable tree for body armor, front sensors, roof beacon and antenna, service bay, hip assemblies, left and right leg cylinders, knee linkages, ankle assemblies, feet, and visible hose and cable runs. Selection must synchronize the 3D highlight, instruments, procedure, and parts list.

6. Guided repair. Show the active step, required conditions, relevant tools, inspection points, and completion state. Provide Previous, Next, Replay step, and Return to overview. Keep the selected component visible while the technician reads the instruction.

7. Parts and fasteners. Show illustration item numbers, component names, quantities represented in the model, attachment locations, and removal order. Selecting an item must highlight the same part in the exploded view. Manufacturer part numbers, torque values, service limits, and document identifiers must come from supplied technical information; otherwise display Specification required or Not supplied.

8. Display and inspection. Include full assembly, isolate, section cut, transparent housing, exploded view with an adjustable separation slider, labels, hydraulic paths, wiring paths, and camera presets. Offer source-angle, front, side, rear, underside, and selected-component views. Labels should use thin leaders and remain clear of the hardware they describe.

9. Test results. Compare before-and-after traces, show the acceptance band and its source, retain failed results, and identify unfinished steps. A pass must depend on the modeled test result. Distinguish a technician-entered bench criterion from a manufacturer specification.

**One complete service case**

Build the default case around this complaint: “Left leg settles during a stationary hold test.” Treat internal cylinder leakage as an initial diagnostic hypothesis. Keep the fault mechanism and its parameterization documented in the private model notes.

Let the technician review the complaint, inspect the affected leg, confirm the supported service state, run a bounded hold test, compare commanded and actual position, expose the actuator and its connections, and examine a staged removal and reassembly sequence. Where the inferred model supports it, show the cylinder barrel, rod, clevis, retaining hardware, and internal sealing surfaces in a section view.

Animate the relationship between pressure decay, cylinder movement, knee angle, and foot settling. Provide a fault setting and a repaired bench state whose traces can be compared under identical test conditions. Keep healthy right-leg behavior visible as a reference.

Use a bottom timeline organized by named steps: Intake, Diagnose, Prepare, Inspect, Remove, Repair, Reassemble, Verify. Scrubbing must update the mechanism, instruments, selected step, component highlight, and camera together. Inspection states should pause for reading. Any manual interaction should hand control to the technician; Resume guidance restores the sequence.

Represent support and energy-isolation prerequisites in the workflow. Disable incompatible actuation controls while components are disconnected. Keep actual repair procedures and release limits dependent on supplied service documentation.

**Mechanical and data behavior**

Use one shared state for the machine, cylinder geometry, instruments, charts, and repair progression. Keep link lengths fixed, pivots connected, piston rods aligned with their barrels, and feet consistent with the selected support state. Exploded parts must separate along plausible removal paths with visible clearance.

Provide a deterministic bench scenario with documented inputs for scale, cylinder geometry, test load, leakage, and test criteria. Show unavailable quantities explicitly. Graphs must be calculated from the model or sourced data.

Use ordinary service language throughout the screen. Keep source provenance, inferred engineering details, and implementation notes in project files. Retain the service-center voice in titles, instructions, labels, and status messages.

**Interaction and delivery**

Support orbit, zoom, part selection, pause, reset, single-step inspection, timeline scrubbing, and keyboard operation. Provide useful tablet controls and a portrait layout with the machine and current procedure before the remaining instruments. Respect reduced motion. Every visible button must perform its stated action or explain why it is unavailable.

Separate the mechanism model, geometry, scene, controls, instruments, and repair timeline into focused modules. Make rendering repeatable when seeking backward. Build a self-contained offline HTML page with bundled runtime and fonts, editable source, and concise model notes in the project folder. Add the new example to the gallery while preserving the existing demos.

Verify all procedure states, assembly selections, display modes, fault comparisons, keyboard controls, and responsive layouts in a rendered browser. Check that pose and readouts agree, reset restores the initial case, incomplete steps remain visible, and the same timeline position reproduces the same state. Follow the host's Server Control policy and provide verified loopback and active LAN preview URLs with the durable files.
