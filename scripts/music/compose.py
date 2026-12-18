"""Original background music of COME A TIEMPO, composed and synthesized here (no samples, no downloads).

    python scripts/music/compose.py            -> public/music/*.mp3 (needs numpy and ffmpeg)

Every track is generated from a fixed seed, so running it again gives the same songs.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parents[2] / 'public' / 'music'

# ---------------------------------------------------------------- instruments


def env(n, attack=0.005, decay=0.5, release=0.05):
    t = np.arange(n) / SR
    e = np.exp(-t / decay)
    a = max(1, int(attack * SR))
    e[:a] *= np.linspace(0, 1, a)
    r = max(1, int(release * SR))
    e[-r:] *= np.linspace(1, 0, r)
    return e


def partials(freq, dur, spec, decay, attack=0.004):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for ratio, amp, dk in spec:
        out += amp * np.sin(2 * np.pi * freq * ratio * t) * np.exp(-t * dk)
    return out * env(n, attack, decay)


def marimba(f, d):
    return partials(f, d + 0.6, [(1, 1, 0), (3.93, 0.35, 9), (9.2, 0.08, 20)], 0.45)


def bell(f, d):
    return partials(f, d + 1.4, [(1, 1, 0), (2.76, 0.45, 2.5), (5.4, 0.2, 5), (8.9, 0.08, 9)], 1.1, 0.002)


def pluck(f, d):
    return partials(f, d + 0.5, [(k, 1 / k, 1.5 + k * 1.8) for k in range(1, 9)], 0.5, 0.002)


def keys(f, d):
    n = int((d + 0.5) * SR)
    t = np.arange(n) / SR
    trem = 1 + 0.12 * np.sin(2 * np.pi * 5 * t)
    return partials(f, d + 0.5, [(1, 1, 0.6), (2, 0.25, 2.5), (3, 0.08, 5)], 1.4, 0.008) * trem


def pad(f, d):
    n = int((d + 0.8) * SR)
    t = np.arange(n) / SR
    out = sum(np.sin(2 * np.pi * f * k * (1 + det) * t) / k ** 1.6
              for det in (-0.0015, 0, 0.0015) for k in (1, 2, 3, 4))
    return out * env(n, 0.4, 99, 0.7) * 0.25


def bass(f, d):
    return partials(f, d + 0.1, [(1, 1, 1.5), (2, 0.35, 4), (3, 0.1, 8)], 0.6, 0.006)


def kick(_f, _d):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    sweep = 45 + 85 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(sweep) / SR) * np.exp(-t * 14)


def noise_hit(length, decay, rng, bright=True):
    n = int(length * SR)
    x = rng.standard_normal(n)
    x = np.diff(x, prepend=0) if bright else np.convolve(x, np.ones(6) / 6, 'same')
    return x * np.exp(-np.arange(n) / SR / decay)


INSTRUMENTS = dict(marimba=marimba, bell=bell, pluck=pluck, keys=keys, pad=pad, bass=bass, kick=kick)

# ---------------------------------------------------------------- music

SCALES = dict(major=[0, 2, 4, 5, 7, 9, 11], dorian=[0, 2, 3, 5, 7, 9, 10], minor=[0, 2, 3, 5, 7, 8, 10],
              mixolydian=[0, 2, 4, 5, 7, 9, 10])
RHYTHMS = [[1, 0, 1, 0, 1, 1, 0, 1], [1, 0, 0, 1, 0, 1, 1, 0], [1, 1, 0, 1, 0, 1, 0, 0],
           [1, 0, 1, 1, 0, 1, 0, 1], [1, 0, 0, 0, 1, 0, 1, 1], [1, 0, 1, 0, 0, 1, 0, 0]]


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


class Song:
    def __init__(self, s):
        self.s = s
        self.beat = 60 / s['bpm']
        self.step = self.beat / 2
        self.scale = SCALES[s['scale']]
        self.rng = np.random.default_rng(s['seed'])
        bars = len(s['form']) * 4 + 2
        self.buf = np.zeros(int((bars * 4 * self.beat + 4) * SR))
        self.wet = np.zeros_like(self.buf)

    def pitch(self, degree, octave):
        """MIDI note of a scale degree; octave 0 is the octave of the root (around middle C)."""
        return self.s['root'] + 12 * (octave + degree // 7) + self.scale[degree % 7]

    def add(self, sound, at, gain, wet=0.0):
        i = int(at * SR)
        if self.s.get('swing') and round(at / self.step) % 2 == 1:
            i += int(self.step * self.s['swing'] * SR)
        seg = sound[: max(0, len(self.buf) - i)] * gain
        self.buf[i:i + len(seg)] += seg
        self.wet[i:i + len(seg)] += seg * wet

    def melody(self, chords):
        """Four bars: strong steps land on chord tones, the rest move by step."""
        rng, notes, deg, rhythm = self.rng, [], self.s['start'], RHYTHMS[0]
        for bar, chord in enumerate(chords):
            if bar % 2 == 0:  # a rhythm lasts two bars, so the phrase sounds like a phrase
                rhythm = RHYTHMS[rng.integers(len(RHYTHMS))]
            onsets = [k for k, on in enumerate(rhythm) if on]
            for j, k in enumerate(onsets):
                if k % 2 == 0:
                    tones = [chord + o + 7 * m for o in (0, 2, 4) for m in (-1, 0, 1)]
                    deg = min(tones, key=lambda x: abs(x - deg) + rng.random() * 1.5)
                else:
                    deg += rng.choice([-1, 1])
                deg = int(np.clip(deg, 0, 11))
                end = onsets[j + 1] if j + 1 < len(onsets) else 8
                notes.append((bar * 8 + k, end - k, deg))
        return notes

    def render(self):
        s, prog = self.s, self.s['progression']
        sections = {name: self.melody(prog if name == 'A' else s['bridge']) for name in set(s['form'])}
        bar_len = 4 * self.beat
        lead = INSTRUMENTS[s['lead']]
        for i in range(2):  # intro: chords and bass, a bit louder since the melody is not there yet
            self.chords(prog[i], i * bar_len, bar_len, 1.8)
            self.bass_line(prog[i], i * bar_len)
        for si, name in enumerate(s['form']):
            chords = prog if name == 'A' else s['bridge']
            t0 = (2 + si * 4) * bar_len
            for b, c in enumerate(chords):
                self.chords(c, t0 + b * bar_len, bar_len)
                self.bass_line(c, t0 + b * bar_len)
                self.drums(t0 + b * bar_len, last=si == len(s['form']) - 1 and b == 3)
            for k, length, deg in sections[name]:
                d = length * self.step
                self.add(lead(hz(self.pitch(deg, s['octave'])), d), t0 + k * self.step, s['lead_gain'], 0.35)
        end = (2 + len(s['form']) * 4) * bar_len
        self.add(pad(hz(self.pitch(prog[0], 0)), 2.5), end, 0.5, 0.6)
        return self.mix(end + 3.2)

    def chords(self, degree, at, length, boost=1.0):
        style = self.s['chords']
        tones = [hz(self.pitch(degree + o, 0)) for o in (0, 2, 4)]  # around middle C
        if style == 'pad':
            for f in tones:
                self.add(pad(f, length), at, 0.45 * boost, 0.5)
        else:  # comping on the off-beats
            inst = INSTRUMENTS[style]
            for k in self.s['comp']:
                for f in tones:
                    self.add(inst(f, self.step), at + k * self.step, 0.16 * boost, 0.3)

    def bass_line(self, degree, at):
        root = hz(self.pitch(degree, -2))  # two octaves below
        fifth = hz(self.pitch(degree + 4, -2))
        for k, f in zip(self.s['bass'], [root, root, fifth, root]):
            self.add(bass(f, self.step * 1.5), at + k * self.step, 0.55)

    def drums(self, at, last):
        d = self.s['drums']
        for k in d.get('kick', []):
            self.add(kick(0, 0), at + k * self.step, 0.6)
        for k in d.get('hat', []):
            self.add(noise_hit(0.05, 0.02, self.rng), at + k * self.step, 0.05)
        for k in d.get('snap', []):
            self.add(noise_hit(0.15, 0.05, self.rng, False), at + k * self.step, 0.25, 0.4)
        if last:
            self.add(noise_hit(1.2, 0.35, self.rng), at + 4 * self.beat - 0.02, 0.06, 0.5)

    def mix(self, seconds):
        n = int(seconds * SR)
        dry, wet = self.buf[:n], self.wet[:n]
        ir_n = int(1.8 * SR)
        ir = self.rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.45)
        size = 1 << int(np.ceil(np.log2(n + ir_n)))
        verb = np.fft.irfft(np.fft.rfft(wet, size) * np.fft.rfft(ir, size), size)[:n]
        out = dry + 0.18 * verb / (np.abs(verb).max() + 1e-9) * np.abs(dry).max()
        if self.s.get('vinyl'):
            out += noise_hit(seconds, 999, self.rng, False)[:n] * 0.004
        fade = int(2.5 * SR)
        out[-fade:] *= np.linspace(1, 0, fade) ** 2
        out = np.tanh(1.2 * out / np.abs(out).max()) / np.tanh(1.2)
        return (out * 0.89 * 32767).astype(np.int16)


SONGS = [
    dict(file='manana-en-la-cocina', seed=11, bpm=100, root=60, scale='major', lead='marimba', octave=1,
         lead_gain=0.5, chords='pad', progression=[0, 4, 5, 3], bridge=[3, 4, 2, 5], form='AABA', start=4,
         bass=[0, 3, 4, 6], drums=dict(kick=[0, 4], hat=[2, 6], snap=[4])),
    dict(file='mercado-fresco', seed=23, bpm=118, root=55, scale='mixolydian', lead='pluck', octave=2,
         lead_gain=0.45, chords='marimba', comp=[1, 3, 5, 7], progression=[0, 6, 3, 0], bridge=[3, 3, 6, 4],
         form='AABA', start=2, bass=[0, 2, 4, 6], drums=dict(kick=[0, 2, 4, 6], hat=[1, 3, 5, 7], snap=[2, 6])),
    dict(file='sopa-a-fuego-lento', seed=5, bpm=72, root=53, scale='major', lead='keys', octave=1,
         lead_gain=0.4, chords='keys', comp=[0, 3, 6], progression=[1, 4, 0, 5], bridge=[3, 2, 1, 4],
         form='ABA', start=4, swing=0.25, vinyl=True, bass=[0, 3, 4, 7], drums=dict(kick=[0, 5], hat=[2, 6], snap=[4])),
    dict(file='hora-del-almuerzo', seed=42, bpm=108, root=62, scale='dorian', lead='pluck', octave=1,
         lead_gain=0.45, chords='keys', comp=[1, 3, 4, 6], progression=[0, 3, 0, 4], bridge=[6, 2, 3, 4],
         form='AABA', start=2, bass=[0, 3, 4, 7], drums=dict(kick=[0, 3, 4, 7], hat=[0, 2, 4, 6], snap=[3, 7])),
    dict(file='ordenando-la-despensa', seed=8, bpm=90, root=57, scale='minor', lead='bell', octave=1,
         lead_gain=0.35, chords='pad', progression=[0, 5, 2, 6], bridge=[3, 4, 5, 4], form='ABAB', start=4,
         bass=[0, 4, 6, 7], drums=dict()),
    dict(file='postre-de-frutas', seed=77, bpm=128, root=58, scale='major', lead='bell', octave=1,
         lead_gain=0.4, chords='pluck', comp=[2, 6], progression=[0, 3, 4, 0], bridge=[5, 3, 1, 4],
         form='AABA', start=2, bass=[0, 2, 4, 6], drums=dict(kick=[0, 4], hat=[2, 6], snap=[2, 6])),
]


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    only = sys.argv[1:]
    for spec in SONGS:
        if only and spec['file'] not in only:
            continue
        audio = Song(spec).render()
        target = OUT / f"{spec['file']}.mp3"
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                        '-codec:a', 'libmp3lame', '-b:a', '96k', '-metadata', f"title={spec['file']}",
                        '-metadata', 'artist=COME A TIEMPO', str(target)], input=audio.tobytes(), check=True)
        print(f"OK {target.name}: {len(audio) / SR:.0f} s, {target.stat().st_size // 1024} KB")


if __name__ == '__main__':
    main()
