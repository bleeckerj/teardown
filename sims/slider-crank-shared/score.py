"""Procedural score using cues exported from the slider-crank's JavaScript model."""
from sfx.score_kit import bed, chords, hz, thud, airy
from sfx.synth import click
TIMELINE = "../slider-crank-film/timeline.json"
TARGET_LUFS = -14.0
SEED = 23

def score(mix, tl):
    harmony = chords("Am9:A2 E3 G3 B3 C4/A1", "Fmaj7:F2 C3 E3 A3/F1")
    left, right, low, drums = bed(tl["duration"], 90, harmony, [(0.5, hz("E5")), (2.5, hz("C5"))], motif_voice="epiano", kicks=(), snares=(), hats=0, keys_vel=0.6, keys_lp=3200)
    mix.put_stereo(0, left, right, 0.12)
    mix.put(0, low, 0.08)
    for cue in tl["audioCues"]:
        if cue["kind"] == "click": mix.put(cue["t"], click(2400, 0.025), 0.07)
        elif cue["kind"] == "thud": mix.put(cue["t"], thud(72, 0.05, 0.25), 0.055)
        elif cue["kind"] == "air": mix.put(cue["t"], airy(cue["duration"], 600, 1400, 0.5), 0.025)
