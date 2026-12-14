// Original 120 BPM cue. All tones, drums and interface sounds are synthesized here.
import {mkdirSync, writeFileSync} from 'node:fs';
const hz = 48000,
  duration = 138,
  frames = hz * duration,
  tau = Math.PI * 2;
const L = new Float32Array(frames),
  R = new Float32Array(frames);
let seed = 7191;
const noise = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2147483648 - 1;
const midi = (n) => 440 * 2 ** ((n - 69) / 12);
const sin = (x) => Math.sin(tau * x);
const env = (t, attack, decay) => Math.min(1, t / attack) * Math.exp(-t / decay);
function add(start, length, amp, pan, wave) {
  const a = Math.round(start * hz),
    b = Math.min(frames, a + Math.round(length * hz));
  const l = amp * Math.sqrt(1 - pan),
    r = amp * Math.sqrt(1 + pan);
  for (let i = a; i < b; i++) {
    const v = wave((i - a) / hz) * Math.min(1, (b - i) / 96);
    if (i >= 0) {
      L[i] += v * l;
      R[i] += v * r;
    }
  }
}
function key(at, n, amp, pan = 0, tail = 0.32) {
  const f = midi(n);
  add(
    at,
    tail * 6,
    amp,
    pan,
    (t) =>
      env(t, 0.004, tail) *
      (0.67 * sin(t * f + 0.07 * Math.exp(-t * 16) * sin(t * f * 2)) +
        0.25 * sin(t * f * 1.0025) +
        0.08 * sin(t * f * 3.003) * Math.exp(-t * 8)),
  );
  for (const [d, p] of [
    [0.375, -0.58],
    [0.75, 0.55],
  ])
    add(at + d, tail * 4, amp * (d > 0.5 ? 0.085 : 0.16), p, (t) => env(t, 0.012, tail) * sin(t * f));
}
function kick(at, amp) {
  const soft = nearPress(at, 0.18);
  add(
    at,
    0.41,
    amp,
    0,
    (t) =>
      env(t, soft ? 0.009 : 0.001, 0.115) *
      Math.tanh(1.65 * sin(49 * t + 2.5 * (1 - Math.exp(-t * 48))) + (soft ? 0.04 : 0.26) * noise() * Math.exp(-t * 520)),
  );
}
function tick(at, amp, pan, tail = 0.02) {
  let prev = 0;
  add(at, tail * 6, amp, pan, (t) => {
    const n = noise(),
      a = n - prev;
    prev = n;
    return a * env(t, 0.0005, tail);
  });
}
function snap(at, gain = 1) {
  for (const d of [0, 0.011, 0.019]) tick(at + d, 0.058 * gain, d * 32 - 0.35, d ? 0.038 : 0.017);
  add(
    at,
    0.23,
    0.155 * gain,
    0,
    (t) => env(t, 0.001, 0.04) * (sin(183 * t + 0.29 * (1 - Math.exp(-110 * t))) + 0.51 * noise()),
  );
}
function sweep(at, d = 0.5) {
  let sm = 0,
    slow = 0;
  add(at - d, d + 0.4, 0.17, 0, (t) => {
    const e = Math.exp(-(((t - d) / (0.38 * d)) ** 2));
    sm += (noise() - sm) * (0.035 + 0.21 * e);
    slow += (sm - slow) * 0.047;
    return e * (sm - slow);
  });
  add(at, 0.52, 0.16, 0, (t) => env(t, 0.004, 0.13) * sin(57 * t + 2 * (1 - Math.exp(-t * 26))));
}
function bass(at, n, len, amp) {
  const f = midi(n);
  add(
    at,
    len,
    amp,
    0,
    (t) =>
      Math.min(1, (len - t) / 0.07) *
      env(t, 0.013, len * 0.95) *
      (0.8 * sin(f * t) + 0.23 * sin(f * 2 * t) + 0.11 * sin(f * 3 * t)),
  );
}
// Match the pointer-downs in ClaudeDemo and Clients. A drag or a batch
// selection gets one attack, even when several values change on screen.
const presses = [
  60.06, 62.9, 66.15, 71.08, 73, 78.85,
  83.86, 86.5, 89.6, 93.42, 94.68, 98.35,
  119.8, 122.9, 124.32,
];
const nearPress = (at, radius) => presses.some((p) => Math.abs(at - p) < radius);

// A single damped mechanical tap. The body and the surface noise start
// together and decay within one frame, with no send to the musical delay.
function tap(at, amp, pan) {
  let low = 0, high = 0;
  add(at, 0.032, amp, pan, (t) => {
    low += (noise() - low) * 0.53;
    high += (low - high) * 0.13;
    const body = 0.55 * sin(930 * t) + 0.3 * sin(1604 * t);
    return env(t, 0.00025, 0.0046) * (body + 1.3 * (low - high));
  });
}

// Dmaj9, F#m9, Amaj9, E6/9. Keep the low end spare during the code close-ups.
const harmony = [
  [38, 57, 61, 64, 66],
  [42, 57, 61, 64, 68],
  [33, 56, 59, 61, 64],
  [40, 56, 59, 61, 66],
];
for (let bar = 0; bar < duration / 2; bar++) {
  const t = bar * 2,
    [root, ...chord] = harmony[bar === duration / 2 - 1 ? 0 : bar % 4];
  const demo = (t >= 58 && t < 100) || (t >= 118 && t < 126);
  const sparse = (t >= 13 && t < 18) || (t >= 78 && t < 82) || t >= 126;
  const full = (t >= 18 && t < 38) || (t >= 58 && t < 78) || (t >= 82 && t < 126);
  chord.forEach((n, i) => {
    const f = midi(n),
      pan = (i - 1.5) * 0.37;
    add(
      t + 0.013 * i,
      3.12,
      0.047,
      pan,
      (x) => env(x, 0.19, 1.12) * (sin(x * f * 0.998) + 0.84 * sin(x * f * 1.002) + 0.14 * sin(x * f * 2.003)),
    );
    key(t + i * 0.024, n, 0.045, pan, 0.65);
  });
  if (t === duration - 2) break;
  if (!sparse) {
    for (const b of full ? [0, 0.75, 1, 1.625] : [0, 1]) kick(t + b, b === 0 ? 0.44 : 0.35);
    for (const b of [0.5, 1.5]) snap(t + b, nearPress(t + b, 0.205) ? 0.18 : 1);
    for (let i = 0; i < 8; i++) {
      const at = t + i * 0.25 + (i % 2 ? 0.012 : 0);
      const level = nearPress(at, 0.205) ? 0.1 : demo ? 0.65 : 1;
      tick(at, level * (i % 2 ? 0.037 : 0.017), i % 2 ? -0.27 : 0.32, i % 2 ? 0.046 : 0.017);
    }
    if (full && !demo) for (const b of [0.375, 1.125, 1.875]) tick(t + b, 0.021, 0.5);
    bass(t + 0.09, root, 0.59, 0.26);
    bass(t + 0.776, root + 12, 0.18, 0.105);
    bass(t + 1.09, root, 0.47, 0.22);
    if (full) bass(t + 1.72, root + 7, 0.21, 0.14);
  } else {
    bass(t, root, 1.66, 0.155);
  }
  const melody =
    bar % 4 === 0
      ? [2, 1, 0, 3, 1]
      : bar % 4 === 1
        ? [1, 3, 2, 0, 2]
        : bar % 4 === 2
          ? [2, 1, 0, 2, 3]
          : [1, 0, 2, 1, 0];
  const rhythm = sparse ? [0.25, 1.125] : full && !demo ? [0.25, 0.625, 0.875, 1.25, 1.75] : [0.25, 0.625, 1.25];
  rhythm.forEach((beat, i) => {
    if (nearPress(t + beat, 0.23)) return;
    key(
      t + beat,
      chord[melody[i]] + 12,
      (i === 0 ? 0.078 : 0.055) * (sparse || demo ? 0.65 : 1),
      i % 2 ? 0.27 : -0.24,
      demo ? 0.26 : 0.19,
    );
  });
}

// Reserve sweeps for scene changes. The score already marks the smaller reveals.
for (const at of [3, 6, 13, 18, 25, 32, 35, 38, 48, 58, 82, 100, 108, 111.5, 118, 121.85, 126, 132])
  sweep(at);
for (const at of [3, 35, 58, 100, 114, 132]) {
  [62, 69, 76].forEach((n, i) => key(at + 0.067 * i, n, 0.058, -0.2 + i * 0.2, 0.54));
}

for (const at of presses) tap(at, at >= 122 ? 0.105 : 0.16, 0);

// Suggest typing with a few quiet, uneven keystrokes per phrase. Leave
// space before Send and keep program output and automatic checkmarks silent.
for (const [start, end] of [
  [18.11, 19.7],
  [50.5, 50.9],
  [58.2, 60.06],
  [64.58, 66.15],
  [69.25, 71.08],
  [82.15, 83.86],
  [88, 89.6],
  [91.92, 93.42],
  [96.5, 97.55],
  [118.42, 119.8],
]) {
  for (let at = start; at < end - 0.18; at += 0.16 + noise() * 0.044) {
    tick(at, 0.023 + noise() * 0.006, 0.16 * noise(), 0.006);
  }
}
const buf = Buffer.alloc(44 + frames * 4);
buf.write('RIFF');
buf.writeUInt32LE(buf.length - 8, 4);
buf.write('WAVEfmt ', 8);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(hz, 24);
buf.writeUInt32LE(hz * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write('data', 36);
buf.writeUInt32LE(frames * 4, 40);
for (let i = 0; i < frames; i++) {
  const fade = Math.min(1, (frames - i) / (hz * 1.54));
  buf.writeInt16LE(Math.round(28100 * Math.tanh(1.75 * L[i]) * fade), 44 + i * 4);
  buf.writeInt16LE(Math.round(28100 * Math.tanh(1.75 * R[i]) * fade), 46 + i * 4);
}
mkdirSync('public', {recursive: true});
writeFileSync('public/tutorial.wav', buf);
