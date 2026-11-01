"""Score for the V8 four-stroke explorer: a cool bed (Am9 chords, 92 bpm) at one level the whole way, a soft low thump
on every power stroke (one every 90 degrees of crank, so the beat tightens when the operator opens the throttle), a
quiet click on every button press and a rising air under the throttle drag.

    python run_sfx.py sims/v8-shared/score.py

Mechanical cue times are exported from the JavaScript timing model.
"""

import os

from sfx.score_kit import motor, airy, bed, chords, hz, thud
from sfx.synth import click

TIMELINE = "../v8-film/timeline.json"
OUT = os.path.join(os.environ.get("TEARDOWN_OUT", "teardown-out"), "v8-score.wav")
TARGET_LUFS = -14.0
SEED = 13

CHORDS = chords("Am9:A2 E3 G3 B3 C4/A1", "Fmaj7:F2 C3 E3 A3/F1", "Cmaj7:C3 E3 G3 B3/C2", "G6:G2 D3 E3 B3/G1")
MOTIF = [(0.5, hz("E5")), (1.5, hz("C5")), (2.5, hz("B4"))]


def score(mix, tl):
    dur = tl["duration"]
    left, right, low, drums = bed(dur, 92, CHORDS, MOTIF, motif_voice="epiano", kicks=(0, 2.5), snares=(), hats=8, swing=0.0, keys_vel=0.7, keys_lp=3600)
    mix.put_stereo(0, left, right, 0.12)
    mix.put(0, low, 0.12)
    mix.put(0, drums, 0.04)
    for cue in tl["audioCues"]:
        kind, t = cue["kind"], cue["t"]
        if kind == "click": mix.put(t, click(2400, 0.025), 0.055)
        elif kind == "label": mix.put(t, click(3400, 0.012), 0.03)
        elif kind == "thud": mix.put(t, thud(80, 0.05, 0.3), 0.045)
        elif kind == "air": mix.put(t, airy(cue["duration"], 700, 1600, 0.6), 0.025)
        elif kind == "motor": mix.put(t, motor(cue["duration"], 190, 1300, 14), 0.02)
