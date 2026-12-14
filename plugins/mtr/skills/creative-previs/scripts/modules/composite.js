export function composite(g, w, h, f, tracks) {
  for (const o of tracks) {
    if (f < o.start || f >= o.stop) continue
    const n = f - o.start
    g.save()
    if (o.type === 'vignette') {
      const grad = g.createRadialGradient(w / 2, h * 0.45, h * 0.19, w / 2, h * 0.45, w * 0.57)
      grad.addColorStop(0, '#04051900')
      grad.addColorStop(1, '#01041799')
      g.fillStyle = grad
      g.fillRect(0, 0, w, h)
    } else if (o.type === 'flash') {
      g.fillStyle = 'rgba(255,241,208,' + Math.max(0, 1 - n / 9) + ')'
      g.fillRect(0, 0, w, h)
      g.strokeStyle = '#fbe8c4'
      g.lineWidth = h * 0.05
      g.strokeRect(0, 0, w, h)
    } else {
      g.globalAlpha = Math.min(1, n / Math.min(16, o.frames * 0.25))
      const title = o.type === 'title',
        parts = o.text.split('|')
      g.font = (title ? 'italic 900 ' : '500 ') + h * (title ? 0.084 : 0.05) + 'px Helvetica'
      g.textAlign = 'center'
      parts.forEach((line, i) => {
        const x = w * (parts.length === 1 ? 0.5 : 0.215 + 0.57 * i)
        g.fillStyle = o.ink || '#ffffff'
        g.fillText(line, x, h * (title ? 0.53 : 0.9), w * (parts.length === 1 ? 0.9 : 0.36))
        if (title) {
          g.fillStyle = '#ff1845'
          g.fillRect(x - w * 0.036, h * 0.578, w * 0.072, h * 0.011)
        }
      })
    }
    g.restore()
  }
}
