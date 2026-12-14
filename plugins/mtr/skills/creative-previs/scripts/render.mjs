import { exportPrompts } from './prompt-export.mjs'
import { mix, assemble, checkMaster } from './audio.mjs'
import { visualKey } from './timeline.mjs'
import { shotCards } from './cards.mjs'
import { reviewPage } from './review.mjs'
import { build } from 'esbuild'
import { chromium } from 'playwright-core'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import fs from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { root, validate, key, hash, catalog } from './contract.mjs'

export const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'))
export const write = (f, data) =>
  fs.writeFileSync(f, typeof data === 'string' ? data : JSON.stringify(data, null, 2) + '\n')
const run = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 16e6 })
export function probe(file, p, frames) {
  const info = JSON.parse(
    run('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', file]),
  ).streams[0]
  const [a, b] = info.avg_frame_rate.split('/').map(Number)
  if (
    +info.nb_read_frames !== frames ||
    info.width !== p.width ||
    info.height !== p.height ||
    a !== p.fps * b ||
    info.codec_name !== 'h264'
  )
    throw Error('bad media ' + file)
  run('ffmpeg', ['-v', 'error', '-xerror', '-i', file, '-f', 'null', '-'])
  return { frames, width: p.width, height: p.height, fps: p.fps, sha256: hash(fs.readFileSync(file)) }
}
async function html(p, job = {}) {
  const js = (
    await build({
      stdin: {
        resolveDir: root + 'scripts',
        contents:
          "export {makePlayer} from './stage.js';" +
          (job.module ? "export {createScene} from 'local-scene'" : ''),
      },
      plugins: job.module
        ? [
            {
              name: 'local',
              setup(ctx) {
                ctx.onResolve({ filter: /^local-scene$/ }, () => ({
                  path: job.module,
                  namespace: 'project',
                }))
                ctx.onLoad({ filter: /.*/, namespace: 'project' }, () => ({
                  contents: fs.readFileSync(job.module, 'utf8'),
                  loader: 'js',
                }))
                ctx.onResolve({ filter: /.*/, namespace: 'project' }, () => ({
                  errors: [{ text: 'Scene must be self-contained' }],
                }))
              },
            },
          ]
        : [],
      bundle: true,
      minify: true,
      write: false,
      format: 'iife',
      globalName: 'Stage',
    })
  ).outputFiles[0].text
  job.bundle = hash(js)
  const state = JSON.stringify([job.timeline, job.config]).replaceAll('<', '\\u003c')
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Previs • review</title>
<style>body{margin:0;background:#171518;color:#e8dfd1;font:14px system-ui;display:grid;place-items:center;min-height:100vh}
main{width:min(780px,95vw)}header,footer{display:flex;align-items:center;gap:16px;padding:16px 0}b{margin-right:auto;letter-spacing:.14em}
canvas{display:block;max-width:100%;max-height:76vh;margin:auto}
input:first-of-type{flex:1;min-width:70px}button{background:#f4e5cd;color:#211a14;border:0;padding:10px 16px;border-radius:24px}
input{accent-color:#e0ad71}output{font-variant-numeric:tabular-nums}</style>
<main><header><b id="title"></b><output id="counter"></output></header><canvas></canvas>
<footer><button>Play</button><input aria-label="Frame" type="range" value="0"><label>Zoom <input aria-label="Zoom" type="range" min="75" max="160" value="100"></label></footer></main>
<script>${js.replace(/<\/script/gi, '<\\/script')}
const p=${JSON.stringify(p).replaceAll('<', '\\u003c')};
const [timeline,config]=${state}
const canvas=document.querySelector('canvas'),player=Stage.makePlayer(p,canvas,timeline,Stage.createScene,config)
window.addEventListener('pagehide',()=>player.dispose())
const [time,zoom]=document.querySelectorAll('input'),button=document.querySelector('button')
document.querySelector('b').textContent=p.title
let playing=false, epoch=0
time.max=p.total-1
function draw(){const shot=player.seek(+time.value,+zoom.value/100)
document.querySelector('output').value=shot+'  /  '+time.value+' f   '+(+time.value/p.fps).toFixed(2)+' s'}
function loop(){if(!playing)return;time.value=Math.floor((performance.now()-epoch)*p.fps/1000)%p.total;draw();requestAnimationFrame(loop)}
time.oninput=()=>{epoch=performance.now()-time.value*1000/p.fps;draw()}
zoom.oninput=draw
button.onclick=()=>{playing=!playing;button.textContent=playing?'Pause':'Play';time.oninput();if(playing)loop()}
draw()
window.frame=(i,n)=>{if(i<0)player.seek(n);else player.shot(i,n);return canvas.toDataURL('image/jpeg',.96).split(',')[1]}
</script>`
}
export async function withPlayer(p, file, fn, job) {
  write(file, await html(p, job))
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  })
  try {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.route(/^https?:/, (r) => r.abort())
    await page.goto(pathToFileURL(resolve(file)).href)
    if (errors.length) throw Error(errors.join('\n'))
    await fn(
      async (i, n) => {
        const data = await page.evaluate(([i, n]) => window.frame(i, n), [i, n])
        if (errors.length) throw Error(errors.join('\n'))
        return Buffer.from(data, 'base64')
      },
      await browser.version(),
    )
  } finally {
    await browser.close()
  }
}
async function encode(frame, p, file, i, n) {
  const proc = spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-f',
      'image2pipe',
      '-framerate',
      String(p.fps),
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      '-vf',
      'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
      '-colorspace',
      'bt709',
      '-c:v',
      'libx264',
      '-crf',
      '15',
      '-preset',
      'fast',
      '-movflags',
      '+faststart',
      file,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const done = once(proc, 'close')
  let err
  proc.stdin.on('error', (e) => (err = e))
  try {
    for (let f = 0; f < n; f++) {
      const data = await frame(i, f)
      if (err) throw err
      if (!proc.stdin.write(data)) await once(proc.stdin, 'drain')
    }
  } finally {
    proc.stdin.end()
  }
  if ((await done.then(([code]) => code)) !== 0) throw Error('encoder failed')
}
export async function render(
  p,
  out,
  prior,
  profiles = catalog(),
  job = {},
  { audio = false, subtitles = false } = {},
) {
  const { starts } = validate(p, profiles)
  const profile = profiles[p.profile]
  if (fs.existsSync(out)) throw Error('Choose a new revision directory')
  if (p.shots.some((s) => s.id.toLowerCase() === 'master')) throw Error('reserved master ID')
  const tmp = out + '.work-' + process.pid
  fs.mkdirSync(tmp, { recursive: true })
  const manifest = {
    project: hash(p),
    profile: hash(profile),
    starts,
    clips: {},
    status: 'motion_review_required',
    toolchain: { node: process.version, ffmpeg: run('ffmpeg', ['-version']).split('\n')[0] },
  }
  const old = prior ? read(prior + '/manifest.json') : undefined
  if (job.timeline) {
    manifest.options = { audio, subtitles }
    exportPrompts(job, tmp)
    if (audio) {
      const { lines, tracks, grid, starts, fps, total, views } = job.timeline
      const engine = tracks.some((a) => a.type === 'engine')
      const soundKey = hash([
        lines,
        tracks,
        grid,
        fps,
        total,
        job.source.voices,
        engine ? [views, starts, p.shots.map((s) => s.actors.length)] : null,
        Object.fromEntries(
          Object.entries(job.dependencies).filter(([name]) => /\.(wav|mp3|m4a)$/.test(name)),
        ),
        manifest.toolchain,
        process.platform,
        process.arch,
        fs.readFileSync(root + 'scripts/audio.mjs', 'utf8'),
      ])
      const unchanged =
        old?.soundKey === soundKey &&
        old.files['mix.wav'] &&
        ['mix.wav', 'timeline.json'].every(
          (f) =>
            fs.existsSync(prior + '/' + f) && old.files[f] === hash(fs.readFileSync(prior + '/' + f)),
        )
      if (unchanged) {
        const cached = read(prior + '/timeline.json')
        lines.forEach((l, i) =>
          Object.assign(l, { samples: cached.lines[i].samples, envelope: cached.lines[i].envelope }),
        )
        fs.copyFileSync(prior + '/mix.wav', tmp + '/mix.wav')
      } else mix(job, tmp)
      manifest.soundKey = soundKey
      manifest.audioReused = !!unchanged
    }
    manifest.rebuild =
      'node scripts/previs.mjs render film.json NEW_DIR' +
      (job.module ? ' --trust-scene' : '') +
      (audio ? ' --with-audio' : '') +
      (subtitles ? ' --with-subtitles' : '')
    manifest.runtime = hash(
      [
        'timeline.mjs',
        'audio.mjs',
        'render.mjs',
        'project.mjs',
        'contract.mjs',
        '../package-lock.json',
      ].map((f) => hash(fs.readFileSync(root + 'scripts/' + f))),
    )

    manifest.dependencies = job.dependencies
    job.configHash = hash(job.config || {})
    write(tmp + '/film.json', job.source)
    write(tmp + '/timeline.json', job.timeline)
    for (const [name, path] of job.files) {
      if (!/\.(mjs|wav|mp3|m4a|jpg|png|webp|schema\.json)$/.test(name) || name === 'mix.wav')
        throw Error('unsupported source ' + name)
      if (p.shots.some((s) => name.startsWith(s.id + '-') && name.endsWith('.jpg')))
        throw Error('reserved still name')
      fs.copyFileSync(path, tmp + '/' + name)
    }
  }

  fs.copyFileSync(root + 'node_modules/three/LICENSE', tmp + '/THREE-LICENSE.txt')
  write(tmp + '/project.json', p)
  write(tmp + '/profile.json', profile)
  for (const f of profile.modules)
    fs.copyFileSync(root + 'references/' + f + '.md', tmp + '/' + f + '.md')
  await withPlayer(
    p,
    tmp + '/preview.html',
    async (frame, chrome) => {
      manifest.toolchain.chrome = chrome
      manifest.bundle = job.bundle
      manifest.seekChecks = 0
      for (const [i, s] of p.shots.entries()) {
        const path = tmp + '/' + s.id + '.mp4'
        const identity = hash([
          job.timeline ? visualKey(job, i) : key(p, i),
          job.bundle,
          job.configHash,
          manifest.toolchain,
        ])
        const prev = old?.clips[s.id]
        const reuse =
          prev?.key === identity &&
          fs.existsSync(prior + '/' + s.id + '.mp4') &&
          hash(fs.readFileSync(prior + '/' + s.id + '.mp4')) === prev.sha256
        if (reuse) fs.copyFileSync(prior + '/' + s.id + '.mp4', path)
        else await encode(frame, p, path, i, s.frames)
        manifest.clips[s.id] = { ...probe(path, p, s.frames), key: identity, reused: !!reuse }
        console.log(s.id, reuse ? 'reused' : 'encoded', s.frames)
        const mid = Math.floor(s.frames / 2)
        for (const n of [0, mid, s.frames - 1])
          fs.writeFileSync(tmp + '/' + s.id + '-' + n + '.jpg', await frame(i, n))
        if (job.timeline) {
          const expected = fs.readFileSync(tmp + '/' + s.id + '-' + mid + '.jpg')
          await frame((i + 1) % p.shots.length, 0)
          if (!expected.equals(await frame(i, mid))) throw Error('Non-deterministic seek ' + s.id)
          manifest.seekChecks++
        }
      }
      const full = tmp + '/animatic.mp4'
      if (p.shots.some((s) => s.overlap)) await encode(frame, p, full, -1, p.total)
      else {
        write(
          tmp + '/cuts.txt',
          p.shots
            .map((s) => "file '" + s.id + ".mp4'\nduration " + (s.frames / p.fps).toFixed(9))
            .join('\n'),
        )
        run('ffmpeg', [
          '-v',
          'error',
          '-f',
          'concat',
          '-safe',
          '1',
          '-i',
          tmp + '/cuts.txt',
          '-c',
          'copy',
          '-movflags',
          '+faststart',
          full,
        ])
      }
      manifest.animatic = probe(full, p, p.total)
    },
    job,
  )
  write(
    tmp + '/prompts.md',
    '# Reference prompts\n\n' +
      p.assets
        .map(
          (a) =>
            '## ' +
            a.id +
            ' · ' +
            p.shots
              .filter((s) => s.actors.some((o) => o.ref === a.id))
              .map((s) => s.id)
              .join(', ') +
            '\n\n' +
            (a.prompt || 'Source — ' + a.source) +
            '\n\n' +
            a.locks.join(' · '),
        )
        .join('\n\n'),
  )
  write(tmp + '/shots.md', shotCards(p, starts))
  if (job.timeline) {
    const hasAudio = fs.existsSync(tmp + '/mix.wav')
    assemble(tmp, hasAudio)
    manifest.master = checkMaster(tmp + '/master.mp4', p, hasAudio)
  }
  write(tmp + '/index.html', reviewPage(p, starts, job.timeline, audio))
  const vi = p.locale === 'vi'
  const review = [
    '# ' + p.title,
    p.brief,
    p.direction.concept,
    p.direction.arc,
    p.direction.look,
    vi
      ? '[Xem và duyệt](index.html) · [Animatic](animatic.mp4) · [Three.js](preview.html) · [Nguồn](project.json) · [Phiếu từng shot](shots.md) · [Prompt](prompts.md) · [Kiểm tra](manifest.json)'
      : '[Review](index.html) · [Animatic](animatic.mp4) · [Three.js](preview.html) · [Edit JSON](project.json) · [Shot cards](shots.md) · [Prompts](prompts.md) · [Checks](manifest.json)',
    vi
      ? 'Đạt kiểm tra kỹ thuật. Cần duyệt chuyển động, điểm cắt, giới hạn mô phỏng và nội dung trước khi chấp nhận.'
      : 'Technical checks passed. Review motion, cuts, proxy limits and claims separately before approval.',
    ...p.assumptions,
  ]
  p.shots.forEach((s, i) =>
    review.push(
      '## [' +
        s.id +
        '](' +
        s.id +
        '.mp4) · ' +
        s.beat +
        ' · [' +
        starts[i] +
        ', ' +
        (starts[i] + s.frames) +
        ')',
      s.intent + ' — ' + s.action + ' — ' + s.cut,
      s.entry + ' → ' + s.exit + ' · ' + s.sound,
      '![' + s.id + '](' + s.id + '-' + Math.floor(s.frames / 2) + '.jpg)',
    ),
  )
  if (job.timeline)
    review.splice(
      1,
      0,
      '[Master](master.mp4) · [Source](film.json) · [Timeline](timeline.json) · [Screenplay](screenplay.md) · [Generic](generic.md) · [Seedance](seedance-2.5.md)',
    )
  write(tmp + '/REVIEW.md', review.join('\n\n'))
  manifest.files = Object.fromEntries(
    fs.readdirSync(tmp).map((f) => [f, hash(fs.readFileSync(tmp + '/' + f))]),
  )
  write(tmp + '/manifest.json', manifest)
  fs.renameSync(tmp, out)
  return manifest
}
