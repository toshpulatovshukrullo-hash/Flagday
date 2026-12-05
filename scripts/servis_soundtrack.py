"""Synthesize the 32 s royalty-free soundtrack for the TermezServis reel (120 BPM, A minor).
Every hit is placed on the same frame grid as the animation (30 fps, 1 beat = 15 frames).
Usage: python3 scripts/servis_soundtrack.py public/servis/soundtrack.wav
"""
import sys
import wave

import numpy as np

SR = 44100
DUR = 32.0
# scene starts (frames) — keep in sync with src/servis/timeline.ts
LOGO, USTA, SERV, CARS, INSTA, CTA = 99, 146, 222, 445, 553, 776
CARD_STARTS = [0, 39, 69, 101, 129]
CAR_STEP = 14
N = int(SR * DUR)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR


def fr(f):  # animation frame -> seconds
    return f / 30.0


def lp(x, cutoff):
    """one-pole low-pass (cutoff may be scalar or per-sample array)"""
    c = np.broadcast_to(np.asarray(cutoff, dtype=float), x.shape)
    a = 1 - np.exp(-2 * np.pi * c / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def place(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def kick(d=0.45):
    n = int(SR * d)
    t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / 0.16) + 0.3 * np.sin(ph * 2) * np.exp(-t / 0.03)


def snare():
    n = int(SR * 0.25)
    t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    nz = nz - lp(nz, 1500)
    return 0.7 * nz * np.exp(-t / 0.07) + 0.4 * np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.05)


def hat(d=0.05):
    n = int(SR * 0.12)
    t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    nz = nz - lp(nz, 7000)
    return nz * np.exp(-t / d)


def saw(freq, n, detune=0.0):
    t = np.arange(n) / SR
    ph = (freq * (1 + detune)) * t
    return 2 * (ph - np.floor(ph + 0.5))


def whoosh(d=0.5, f0=300, f1=6000):
    n = int(SR * d)
    t = np.linspace(0, 1, n)
    nz = rng.standard_normal(n)
    cut = f0 * (f1 / f0) ** t
    band = lp(nz, cut) - lp(nz, cut * 0.35)
    return band * np.sin(np.pi * t) ** 2


def beep():
    n = int(SR * 0.09)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * 1320 * t) * np.minimum(1, t / 0.004) * np.exp(-t / 0.05)


def impact():
    n = int(SR * 1.6)
    t = np.arange(n) / SR
    f = 32 + 90 * np.exp(-t / 0.06)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.5)
    nz = rng.standard_normal(n)
    crash = (nz - lp(nz, 3000)) * np.exp(-t / 0.35) * 0.5
    return boom + crash


def click():
    n = int(SR * 0.04)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * 2400 * t) * np.exp(-t / 0.008)


L = np.zeros(N)
R = np.zeros(N)


def both(sig, at, g=1.0, pan=0.0):
    place(L, sig, at, g * (1 - max(0, pan)))
    place(R, sig, at, g * (1 + min(0, pan)))


# ── 0–2 s: hook ────────────────────────────────────────────────
drone_n = int(SR * (fr(LOGO) + 0.1))
td = np.arange(drone_n) / SR
drone = (np.sin(2 * np.pi * 55 * td) + 0.5 * np.sin(2 * np.pi * 82.4 * td)) * np.minimum(1, td / 0.3) * np.exp(-np.maximum(0, td - fr(LOGO) + 0.1) / 0.05)
both(drone, 0, 0.25)
for k in range(4):
    both(beep(), fr(8 + 15 * k), 0.35)
# riser into the logo
rn = int(SR * 1.0)
tr = np.linspace(0, 1, rn)
riser = (lp(rng.standard_normal(rn), 300 * 30 ** tr) * tr ** 2) * 1.6 + 0.25 * np.sin(2 * np.pi * np.cumsum(200 * 10 ** tr) / SR) * tr ** 2
both(riser, fr(LOGO) - 1.0, 0.6)
both(impact(), fr(LOGO), 0.9)

# ── groove 2 s → 19.5 s ────────────────────────────────────────
beat = 0.5
chords = [(220.0, [220.0, 261.63, 329.63]), (174.61, [174.61, 220.0, 261.63]),
          (130.81, [261.63, 329.63, 392.0]), (196.0, [196.0, 246.94, 293.66])]
bar_t = G0 = fr(LOGO)
while bar_t < DUR - 0.5 - 1e-6:
    ci = int(round((bar_t - G0) / 2.0)) % 4
    root, triad = chords[ci]
    for b in range(4):
        tb = bar_t + b * beat
        if tb >= DUR - 0.5:
            break
        both(kick(), tb, 0.85)
        if b in (1, 3):
            both(snare(), tb, 0.45)
        both(hat(), tb + beat / 2, 0.18, pan=0.3)
        both(hat(0.02), tb + beat / 4, 0.08, pan=-0.3)
        both(hat(0.02), tb + 3 * beat / 4, 0.08, pan=-0.3)
        # bass 8ths, sidechain-ish envelope
        for h in range(2):
            n = int(SR * beat / 2)
            b_sig = lp(saw(root / 4, n) + 0.5 * saw(root / 2, n), 420) * env(n, 0.005, 0.18)
            both(b_sig, tb + h * beat / 2, 0.55)
    # pad
    n = int(SR * 2.0)
    tp = np.arange(n) / SR
    pad = sum(saw(f, n, d) for f in triad for d in (-0.004, 0.004))
    pad = lp(pad, 1400) * np.minimum(1, tp / 0.25) * np.minimum(1, (2.0 - tp) / 0.2)
    place(L, pad, bar_t, 0.035)
    place(R, np.roll(pad, 300), bar_t, 0.035)
    bar_t += 2.0

# ── effects on the cuts ───────────────────────────────────────
both(whoosh(0.6, 200, 4000), fr(USTA) - 0.3, 0.45)          # mechanic photo
for k in range(3):
    both(beep() * 0.5, fr(USTA + 22 + 6 * k), 0.25)
both(whoosh(0.6, 200, 4000), fr(SERV) - 0.35, 0.45)
for k in range(1, 5):                                        # service card changes
    both(whoosh(0.45), fr(SERV + CARD_STARTS[k]) - 0.3, 0.5, pan=0.4 if k % 2 else -0.4)
both(whoosh(0.6, 200, 5000), fr(CARS) - 0.35, 0.5)
for k in range(7):                                           # each car drives onto the turntable
    both(whoosh(0.3, 400, 7000), fr(CARS + 10 + CAR_STEP * k) - 0.22, 0.32, pan=-0.3)
    both(click(), fr(CARS + 10 + CAR_STEP * k), 0.35, pan=0.2)
both(whoosh(0.6, 200, 5000), fr(INSTA) - 0.3, 0.5)           # phone slides up
both(click() * 1.5, fr(INSTA + 66), 0.6)                    # Follow tap
both(beep(), fr(INSTA + 68), 0.4)
both(impact(), fr(CTA), 0.85)                               # CTA
for k in range(3):                                           # contact rows
    both(beep() * 0.6, fr(CTA + 20 + 8 * k), 0.3)

# ── master ─────────────────────────────────────────────────────
mix = np.stack([L, R], axis=1)
fade = np.ones(N)
fade[-int(SR * 0.7):] = np.linspace(1, 0, int(SR * 0.7))
mix *= fade[:, None]
mix = np.tanh(mix * 1.2)
mix /= np.max(np.abs(mix)) / 0.89
pcm = (mix * 32767).astype('<i2')
out = sys.argv[1] if len(sys.argv) > 1 else 'public/servis/soundtrack.wav'
with wave.open(out, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print('wrote', out, f'{DUR:.1f}s')
