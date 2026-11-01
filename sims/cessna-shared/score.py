"""Score for the Cessna 337 main landing gear film: a light bed (Dmaj9 chords, 96 bpm) at one level the whole way, a
hydraulic whine under every gear transit, a soft air at each lift-off, a tyre thud at each touchdown and a quiet
click on every button the operator presses.

    python run_sfx.py sims/cessna-shared/score.py

Mechanical cue times are exported from the JavaScript timeline and flight phases.
"""

import os

from sfx.score_kit import airy, bed, chords, hz, motor, thud
from sfx.synth import click

TIMELINE = "../cessna-film/timeline.json"
OUT = os.path.join(os.environ.get("TEARDOWN_OUT", "teardown-out"), "cessna-score.wav")
TARGET_LUFS = -14.0
SEED = 17

CHORDS = chords("Dmaj9:D2 A2 C#3 E3 F#3/D1", "Bm9:B1 F#2 A2 C#3 D3/B0", "Gmaj7:G2 D3 F#3 B3/G1", "A6sus:A2 D3 E3 F#3 B3/A1")
MOTIF = [(0.5, hz("F#5")), (1.5, hz("A5")), (2.5, hz("E5"))]


def score(mix, tl):
    dur = tl["duration"]
    left, right, low, drums = bed(dur, 96, CHORDS, MOTIF, motif_voice="epiano", kicks=(0, 2.5), snares=(), hats=8, swing=0.0, keys_vel=0.7, keys_lp=3600)
    mix.put_stereo(0, left, right, 0.12)
    mix.put(0, low, 0.12)
    mix.put(0, drums, 0.045)
    for cue in tl["audioCues"]:
        kind, t = cue["kind"], cue["t"]
        if kind == "click": mix.put(t, click(2400, 0.025), 0.055)
        elif kind == "label": mix.put(t, click(3400, 0.012), 0.03)
        elif kind == "thud": mix.put(t, thud(80, 0.05, 0.3), 0.045)
        elif kind == "air": mix.put(t, airy(cue["duration"], 700, 1600, 0.6), 0.025)
        elif kind == "motor": mix.put(t, motor(cue["duration"], 190, 1300, 14), 0.02)
