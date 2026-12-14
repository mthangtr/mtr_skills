// Decoded master observations. A static composition or blackout can be deliberate.
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import { schedule, validate } from './contract.mjs'

export function measure(bytes, p) {
  const { starts } = schedule(p)
  const size = 64 * 36
  if (bytes.length !== size * p.total) throw Error('Unexpected decoded frame count')
  const round = (n) => Number(n.toFixed(3))
  return p.shots.map(({ id }, i) => {
    // Assign the dissolve to the arriving shot. Do not double-count the mix.
    const start = starts[i],
      stop = starts[i + 1] ?? p.total
    let still = 0,
      longest = 0,
      dark = 0,
      darkest = 0,
      change = 0
    for (let f = start; f < stop; f++) {
      let diff = 0,
        bright = 0
      for (let j = f * size; j < (f + 1) * size; j++) {
        if (f > start) diff += Math.abs(bytes[j] - bytes[j - size])
        if (bytes[j] >= 32) bright++
      }
      dark = bright < size * 0.01 ? dark + 1 : 0
      darkest = Math.max(darkest, dark)
      still = f > start && diff / size < 0.35 ? still + 1 : 0
      longest = Math.max(longest, still)
      change += diff / size
    }
    return {
      id,
      start,
      seconds: round((stop - start) / p.fps),
      lowMotionSec: round(longest / p.fps),
      nearBlackSec: round(darkest / p.fps),
      meanFrameDelta: round(change / Math.max(1, stop - start - 1)),
    }
  })
}

function sheet(file, p, output) {
  if (!/\.jpg$/i.test(output)) throw Error('Specify a fresh .jpg path outside the verified directory')
  const { starts } = schedule(p)
  const rows = starts.length
  if (rows > 100) throw Error('Split boards over 100 shots by sequence')
  const indices = starts.flatMap((f, i) => {
    const stop = starts[i + 1] ?? p.total
    return [f, Math.floor((f + stop) / 2), stop - 1]
  })
  const unique = [...new Set(indices)]
  const select = unique.map((n) => 'eq(n,' + n + ')').join('+')
  const w = Math.min(320, Math.round((180 * p.width) / p.height)) || 1
  const h = Math.min(180, Math.round((320 * p.height) / p.width)) || 1
  const size = w * h * 3
  const raw = execFileSync(
    'ffmpeg',
    [
      '-nostdin',
      '-v',
      'error',
      '-i',
      file,
      '-vf',
      "select='" + select + "',scale=" + w + ':' + h,
      '-fps_mode',
      'passthrough',
      '-pix_fmt',
      'rgb24',
      '-f',
      'rawvideo',
      '-',
    ],
    { maxBuffer: size * unique.length + 1024 },
  )
  if (raw.length !== unique.length * size) throw Error('Incomplete sheet')
  const input = Buffer.concat(
    indices.map((n) => {
      const offset = unique.indexOf(n) * size
      return raw.subarray(offset, offset + size)
    }),
  )
  const jpeg = execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-f',
      'rawvideo',
      '-s',
      w + 'x' + h,
      '-pix_fmt',
      'rgb24',
      '-i',
      '-',
      '-vf',
      'tile=3x' + rows + ':padding=2',
      '-frames:v',
      '1',
      '-c:v',
      'mjpeg',
      '-q:v',
      '3',
      '-f',
      'image2pipe',
      '-',
    ],
    { input, maxBuffer: 64 * 1024 * 1024 },
  )
  fs.writeFileSync(output, jpeg, { flag: 'wx' })
}

export function inspect(dir, output) {
  const p = JSON.parse(fs.readFileSync(dir + '/project.json'))
  validate(p)
  const file = dir + '/master.mp4'
  const run = (args) =>
    execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-i', file, ...args, '-'], {
      maxBuffer: 256 * 1024 * 1024,
    })
  const shots = measure(
    run([
      '-an',
      '-vf',
      'scale=64:36:flags=area,format=gray',
      '-fps_mode',
      'passthrough',
      '-frames:v',
      String(p.total + 1),
      '-f',
      'rawvideo',
    ]),
    p,
  )
  const hasAudio =
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'a',
      '-show_entries',
      'stream=index',
      '-of',
      'csv=p=0',
      file,
    ]).length > 0
  let audio = null
  if (hasAudio) {
    const result = spawnSync(
      'ffmpeg',
      [
        '-nostdin',
        '-hide_banner',
        '-nostats',
        '-i',
        file,
        '-vn',
        '-af',
        'loudnorm=print_format=json',
        '-f',
        'null',
        '-',
      ],
      { encoding: 'utf8' },
    )
    if (result.status !== 0) throw Error(result.stderr || 'loudness analysis failed')
    const stats = JSON.parse(
      result.stderr.slice(result.stderr.lastIndexOf('{'), result.stderr.lastIndexOf('}') + 1),
    )
    audio = { integratedLUFS: stats.input_i, truePeakDBTP: stats.input_tp }
  }
  if (output) sheet(file, p, output)
  return { seconds: p.total / p.fps, fps: p.fps, audio, shots }
}
