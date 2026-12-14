// Local scene API v1. Only import capabilities through this argument.
export function createScene({ T, renderer, kit, aim, asset, width, height, ease, lerp, params }) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, width / height, 0.01, 400)
  const key = new T.DirectionalLight('#fff0d4', 2)
  key.position.set(-2, 4, 4)
  scene.add(key, new T.HemisphereLight('#c9dcff', '#777275', 1.5))
  scene.background = new T.Color(params.background || '#202b3c')
  const objects = new Map()
  return {
    sample({ shot, local, zoom, speech }) {
      const t = ease(local / ((shot.frames - 1) * shot.camera.settle))
      aim(camera, shot.camera, t, zoom)
      for (const g of objects.values()) g.visible = false
      for (const o of shot.actors) {
        if (!objects.has(o.ref)) {
          const g = kit.group(scene)
          if (asset(o.ref).kind === 'person') g.pose = kit.standing(g, asset(o.ref))
          else kit.block(g, asset(o.ref).color, 0, 0, 0, 0.5, 0.5, 0.5, 0.04)
          objects.set(o.ref, g)
        }
        const g = objects.get(o.ref)
        g.visible = true
        if (g.pose) g.pose({ o, q: t, talk: speech(o.ref) })
        else g.position.set(...lerp(o.from, o.to, t))
      }
      renderer.render(scene, camera)
    },
    dispose() {
      scene.clear()
    },
  }
}
