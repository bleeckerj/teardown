"""Score for the STRANDBEEST SB-10 console film: a warm bed (Fmaj9 chords, 88 bpm) at one level the whole way, wind
under it that rises when the operator opens the slider, a soft sand thud on every touchdown of leg 01F, a quiet click
on every button press and a typewriter tick for each of the thirteen letters on the isolated leg.

    python run_sfx.py sims/strandbeest-shared/score.py

Mechanical cue times are exported from the JavaScript timing model.
"""

import math
import os

from sfx.score_kit import motor, airy, bed, chords, hz, thud
from sfx.synth import click

TIMELINE = "../strandbeest-film/timeline.json"
OUT = os.path.join(os.environ.get("TEARDOWN_OUT", "teardown-out"), "strandbeest-score.wav")
TARGET_LUFS = -14.0
SEED = 11

CHORDS = chords("Fmaj9:F2 C3 E3 G3 A3/F1", "Dm9:D2 A2 C3 E3 F3/D1", "Bbmaj7:Bb1 F2 A2 D3/Bb0", "C6sus:C2 F2 G2 A2 D3/C1")
MOTIF = [(0.5, hz("C5")), (1.5, hz("A4")), (2.5, hz("G4"))]



def score(mix, tl):
    dur = tl["duration"]
    left, right, low, drums = bed(dur, 88, CHORDS, MOTIF, motif_voice="epiano", kicks=(0, 2.5), snares=(), hats=8, swing=0.0, keys_vel=0.7, keys_lp=3400)
    mix.put_stereo(0, left, right, 0.12)
    mix.put(0, low, 0.13)
    mix.put(0, drums, 0.045)

    for cue in tl["audioCues"]:
        kind, t = cue["kind"], cue["t"]
        if kind == "click": mix.put(t, click(2400, 0.025), 0.055)
        elif kind == "label": mix.put(t, click(3400, 0.012), 0.03)
        elif kind == "thud": mix.put(t, thud(80, 0.05, 0.3), 0.045)
        elif kind == "air": mix.put(t, airy(cue["duration"], 700, 1600, 0.6), 0.025)
        elif kind == "motor": mix.put(t, motor(cue["duration"], 190, 1300, 14), 0.02)
