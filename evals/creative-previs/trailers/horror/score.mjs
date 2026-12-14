import fs from 'node:fs'
const sr = 44100,
  N = 45 * sr,
  out = new Float32Array(N),
  pi = Math.PI * 2,
  s = Math.sin
let seed = 1,
  rand = () => (2 * (seed = (seed * 16807) % 2147483647)) / 2147483647 - 1
function layer(a, b, fn) {
  for (let j = Math.round(a * sr); j < Math.min(N, b * sr); j++)
    out[j] += fn(j / sr - a, (j / sr - a) / (b - a))
}
let wind = 0
layer(0, 37, (t, q) => {
  wind = 0.966 * wind + 0.034 * rand()
  return (
    Math.min(1, t / 3) *
    (0.4 + 0.6 * q) *
    (0.14 * s(pi * 55 * t) +
      0.111 * s(pi * 55.37 * t) +
      0.04 * s(pi * 110 * t + s(t)) +
      0.37 * wind +
      0.045 * s(pi * (220 * t + 0.044 * t * t)) * q)
  )
})
function knock(a, v = 1) {
  layer(
    a,
    a + 2,
    (t) =>
      v *
      (0.32 * s(pi * 126 * t) * Math.exp(-t * 18) +
        (0.14 * s(pi * 389 * t) + 0.25 * rand()) * Math.exp(-t * 92) +
        0.18 * s(pi * 64 * t) * Math.exp(-t * 3) +
        0.067 * s(pi * 282 * t) * Math.exp(-t * 4)),
  )
}
for (let a of [2, 3.05, 4.43, 11, 11.78, 13, 29.68, 44.12]) {
  knock(a)
  knock(a + 0.24, 0.17)
  knock(a + 0.54, 0.065)
}
for (let i = 0; i < 8; i++) knock(19.46 + i * 0.56, 0.45)
for (let a of [6, 15, 24, 32, 37])
  layer(
    a,
    a + 6,
    (t) =>
      0.31 *
      Math.exp(-0.66 * t) *
      (s(pi * (48 * t - 2 * Math.exp(-7 * t))) + 0.4 * s(pi * 97 * t) + 0.17 * s(pi * 660 * t)),
  )
layer(
  24,
  29,
  (t, q) =>
    Math.sin(Math.PI * q) *
    (0.05 * s(pi * (587 * t + 5 * t * t) + s(t * 33)) + 0.029 * s(pi * 604 * t) + 0.035 * rand()),
)
for (let t = 31; t < 37; t += 0.11 + 0.12 * (37 - t)) knock(t, 0.8)
layer(
  30,
  37,
  (t, q) => q * q * (0.13 * s(pi * (190 * t + 21 * t * t)) + 0.23 * rand() + 0.13 * s(pi * 112 * t)),
)
const b = Buffer.alloc(2 * N)
out.forEach((x, i) =>
  b.writeInt16LE(Math.round(28700 * Math.tanh(x) * Math.min(1, (N - i) / 9000)), i * 2),
)
fs.writeFileSync('score.pcm', b)
import { execFileSync } from 'node:child_process'
execFileSync('ffmpeg', [
  '-loglevel',
  'error',
  '-y',
  '-f',
  's16le',
  '-ar',
  '44100',
  '-i',
  'score.pcm',
  'score.wav',
])
fs.unlinkSync('score.pcm')
