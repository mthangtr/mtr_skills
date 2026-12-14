// Optional local scratch audio. All offsets derive from integer picture frames.
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { hash } from './contract.mjs'
const R = 48000
const exec = (cmd, args, input) => execFileSync(cmd, args, { input, maxBuffer: 256 * 1024 * 1024 })
const ff = (args, input) => exec('ffmpeg', ['-v', 'error', ...args], input)
function take(job, l, limit) {
  const voice = job.source.voices?.[l.speaker]
  const tmp = fs.mkdtempSync(join(tmpdir(), 'previs-'))
  try {
    const file = l.take ? job.files.get(l.take) : join(tmp, 'voice.aiff')
    if (!l.take) {
      if (!voice || process.platform !== 'darwin')
        throw Error('Supply a local take or installed macOS voice for ' + l.speaker)
      exec(
        'say',
        ['-v', voice.name, '-r', String(voice.rate || 178), '-o', file, '-f', '-'],
        Buffer.from(l.text.replaceAll('…', '')),
      )
    }
    const read = (rate) => {
      const b = ff([
        '-protocol_whitelist',
        'file',
        '-i',
        file,
        '-vn',
        '-af',
        'aresample=48000,asetrate=' +
          Math.round(R * (l.take ? 1 : voice.pitch || 1)) +
          ',aresample=48000,highpass=f=80,atempo=' +
          rate,
        '-ar',
        '48000',
        '-ac',
        '1',
        '-f',
        'f32le',
        '-',
      ])
      return new Float32Array(b.buffer, b.byteOffset, b.length / 4)
    }
    let x = read(1)
    if (x.length > limit) {
      if (l.take || x.length / limit > 1.28)
        throw Error(
          'Take exceeds locked slot ' + l.at + ' by ' + ((x.length - limit) / R).toFixed(2) + 's',
        )
      x = read((x.length / limit) * 1.025)
    }
    if (!x.length || x.length > limit) throw Error('Retake or extend ' + l.at)
    let peak = 0
    for (const a of x) peak = Math.max(peak, Math.abs(a))
    if (peak < 0.0001) throw Error('Silent take ' + l.at)
    return x.map((a) => (a * 0.75) / peak)
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
}
export function mix(job, dir) {
  const { lines, tracks, grid, total, fps, views, starts } = job.timeline
  if (!lines.length && !tracks.length) return null
  const sample = (f) => Math.round((f * R) / fps),
    N = sample(total)
  if (N > R * 600) throw Error('Split scratch mixes longer than 10 minutes into sequences')
  const out = new Float32Array(N * 2)
  let seed = 49
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1
  const sin = (x) => Math.sin(2 * Math.PI * x)
  const add = (i, x, pan = 0) => {
    if (i < 0 || i >= N) return
    out[2 * i] += x * Math.sqrt(0.5 - 0.5 * pan)
    out[2 * i + 1] += x * Math.sqrt(0.5 + 0.5 * pan)
  }
  for (const l of lines) {
    const x = take(job, l, sample(l.stop) - sample(l.start))
    l.samples = x.length
    l.envelope = Array.from({ length: l.frames }, (_, k) => {
      let energy = 0
      for (let j = sample(k); j < Math.min(x.length, sample(k + 1)); j++) energy += x[j] * x[j]
      return Math.min(1, Math.sqrt((energy * fps) / R) * 6)
    })
    for (let i = 0; i < x.length; i++) {
      const k = sample(l.start) + i
      add(k, x[i])
      add(k + 2700, x[i] * 0.061)
    }
  }
  const pulse = (start, gain, kind, hz = 220, d = 0.42, pan = 0, stop = N) => {
    let lp = 0
    const length = Math.min(R * d, stop - start)
    const sustained = kind === 'drone' || kind === 'riser'
    for (let j = 0; j < length; j++) {
      const t = j / R,
        u = t / d,
        r = random()
      lp += 0.21 * (r - lp)
      let x
      switch (kind) {
        case 'drone':
        case 'riser': {
          const v = j / length
          const ramp = Math.min(1, t * 8, (length - 1 - j) / (R * 0.045))
          // Integral of a linear pitch sweep from hz to 4 * hz.
          x =
            ramp *
            (kind === 'riser'
              ? v * v * (sin(hz * t * (1 + 1.5 * v)) + 0.8 * lp)
              : (0.72 * sin(hz * t) + 0.31 * sin(hz * 1.007 * t) + 0.17 * sin(hz * 2 * t)) *
                (0.8 + 0.2 * sin(0.23 * t)))
          break
        }
        case 'note':
          x = (sin(hz * t) + 0.34 * sin(hz * t * 2.003)) * Math.min(1, t * 170)
          break
        case 'kick':
          x = sin(48 * t + 3.5 * (1 - Math.exp(-49 * t))) + 0.35 * r * Math.exp(-t * 177)
          break
        case 'click':
          x = (0.59 * r + sin(330 * t) + 0.37 * sin(1740 * t)) * Math.exp(-50 * t)
          break
        case 'rush':
          x = (2 * lp + 0.43 * sin(442 * t - 158 * t * u)) * Math.sin(Math.PI * u) ** 3
          break
        case 'air':
          x = r - lp
          break
        case 'room':
          x = 0.39 * r + 0.5 * sin(94 * t) * (0.6 + 0.4 * sin(t))
          break
        default:
          throw Error('unknown audio ' + kind)
      }
      add(
        start + j,
        gain * x * (sustained || kind === 'rush' || kind === 'room' ? 1 : Math.exp(-5 * u)),
        kind === 'rush' ? 1.6 * u - 0.8 : pan,
      )
    }
  }
  for (const a of tracks) {
    const g = a.gain ?? 0.2,
      start = sample(a.start),
      end = Math.min(sample(a.stop), a.seconds ? start + Math.max(1, Math.ceil(R * a.seconds)) : N)
    if (a.type === 'beat') {
      for (const [index, m] of grid.entries()) {
        const next = grid[index + 1]?.beat ?? Infinity
        for (let b = Math.ceil(m.beat); b < next; b++) {
          const i = sample(Math.round(m.frame + ((b - m.beat) * fps * 60) / m.bpm))
          if (i >= end) break
          if (i < start) continue
          const half = (R * 30) / m.bpm,
            hz = 55 * 2 ** ([0, 0, -2, 3, 0, 7, 3, -2][Math.floor(b / 4) % 8] / 12)
          pulse(i, g, 'kick', 0, 0.37, 0, end)
          if (b % 2) pulse(i, g * 0.39, 'air', 0, 0.24, 0, end)
          pulse(i + Math.round(half), g * 0.22, 'air', 0, 0.1, b % 2 ? 0.5 : -0.5, end)
          pulse(i + Math.round(half * 0.55), g * 0.49, 'note', hz, 0.46, 0, end)
          if (b % 4 === 0 || b % 4 === 3)
            pulse(i + Math.round(half), g * 0.15, 'note', hz * (b % 4 ? 8 : 4), 0.5, 0.45, end)
        }
      }
    } else if (a.type === 'engine') {
      let phi = 0,
        lp = 0
      for (const [i, s] of job.project.shots.entries()) {
        const view = views[s.id],
          base = sample(starts[i]),
          length = sample(starts[i] + s.frames) - base
        if (['pack', 'hero', 'drop', 'lid', 'pop'].includes(view)) continue
        const fly = ['line', 'fly', 'sweep'].includes(view)
        const first = Math.max(base, start)
        const last = Math.min(base + length, end)
        if (first >= last) continue
        if (fly) pulse(first, g * 1.9, 'rush', 0, (last - first) / R, 0, end)
        for (let j = Math.max(0, start - base); j < Math.min(length, end - base); j++) {
          const u = j / length,
            t = (base + j - start) / R,
            gear = t % 1.63
          phi +=
            ((a.hz ?? 290) * (1 + (gear * 88 + 34 * sin(t / 7)) / 290) * (fly ? 1.16 - 0.34 * u : 1)) / R
          lp += 0.3 * (random() - lp)
          const env =
            Math.min(1, 32 * u, 32 * (1 - u), (base + j - start) / 480, (end - base - j - 1) / 480) *
            (gear < 0.07 ? 0.34 : 1) *
            (fly ? 0.4 + 1.39 * sin(0.5 * u) ** 4 : 1)
          const x =
            sin(phi) +
            0.44 * sin(phi * 2.01) +
            0.62 * sin(phi * 0.5) +
            0.32 * sin(phi * 0.25) +
            lp * 0.59
          add(base + j, g * env * x, 0.32 * sin(u * 0.5))
          if (s.actors.length >= 3) add(base + j, g * 0.42 * env * sin(phi * 1.074), -0.65)
        }
      }
    } else if (a.type === 'file') {
      const b = ff([
        '-protocol_whitelist',
        'file',
        '-i',
        job.files.get(a.file),
        '-t',
        String((end - start) / R),
        '-ar',
        '48000',
        '-ac',
        '1',
        '-f',
        'f32le',
        '-',
      ])
      const x = new Float32Array(b.buffer, b.byteOffset, b.length / 4)
      for (let j = 0; j < Math.min(x.length, end - start); j++) add(start + j, x[j] * g, a.pan)
    } else
      pulse(
        start,
        g,
        a.type,
        a.hz,
        a.seconds ?? (['room', 'drone', 'riser'].includes(a.type) ? (end - start) / R : 0.42),
        a.pan,
        end,
      )
  }
  for (let i = 0; i < out.length; i++)
    out[i] = 0.67 * Math.tanh(out[i] * 1.5) * Math.min(1, (out.length - i) / R)
  const bytes = Buffer.from(out.buffer)
  ff(
    ['-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', dir + '/mix.wav'],
    bytes,
  )
  return hash(bytes)
}
export function assemble(dir, hasAudio, prior) {
  const full = dir + '/master.mp4'
  if (prior) fs.copyFileSync(prior, full)
  else if (!hasAudio) fs.copyFileSync(dir + '/animatic.mp4', full)
  else
    ff([
      '-i',
      dir + '/animatic.mp4',
      '-i',
      dir + '/mix.wav',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '224k',
      '-movflags',
      '+faststart',
      full,
    ])
}
export function checkMaster(file, p, hasAudio) {
  const data = JSON.parse(exec('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', file]))
  const a = data.streams.find((s) => s.codec_type === 'audio')
  if (
    !!a !== hasAudio ||
    data.streams.length !== (hasAudio ? 2 : 1) ||
    (a &&
      (a.codec_name !== 'aac' ||
        a.sample_rate !== '48000' ||
        a.channels !== 2 ||
        Math.abs(+a.start_time) > 0.001 ||
        !(Math.abs(+a.duration - p.total / p.fps) < 0.0011)))
  )
    throw Error('master sync')
  const frames = JSON.parse(
    exec('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'v',
      '-show_entries',
      'frame=best_effort_timestamp_time',
      '-of',
      'json',
      file,
    ]),
  ).frames
  if (
    frames.length !== p.total ||
    frames.some((f, i) => !(Math.abs(+f.best_effort_timestamp_time - i / p.fps) < 0.00002))
  )
    throw Error('video PTS')
  return { audio: !!a, frames: frames.length, seconds: p.total / p.fps }
}
