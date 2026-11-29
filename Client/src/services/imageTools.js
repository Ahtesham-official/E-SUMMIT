// Full-body cut-out processing for the Lineup layout:
// trims transparent margins (so every figure stands on the same baseline and
// fills its slot) and compresses to WebP (PNG fallback) to keep saves small.
export async function fileToBody(file) {
  const url = URL.createObjectURL(file)
  const img = await new Promise((resolve, reject) => {
    const i = new Image()
    i.onload = () => resolve(i)
    i.onerror = () => reject(new Error('Could not read that image'))
    i.src = url
  })
  URL.revokeObjectURL(url)

  const s0 = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight))
  const w = Math.round(img.naturalWidth * s0)
  const h = Math.round(img.naturalHeight * s0)
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, w, h)
  const { data } = ctx.getImageData(0, 0, w, h)

  let minX = w, minY = h, maxX = -1, maxY = -1, clear = 0
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = data[(y * w + x) * 4 + 3]
      if (a < 250) clear++
      if (a > 24) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  if (maxX < 0) throw new Error('That image is fully transparent')
  const transparent = clear / (w * h) > 0.02

  const cw = maxX - minX + 1
  const ch = maxY - minY + 1
  let result = ''
  for (const maxH of [800, 640, 520]) { // shrink until it is small enough to save
    const k = Math.min(1, maxH / ch)
    const out = document.createElement('canvas')
    out.width = Math.max(1, Math.round(cw * k))
    out.height = Math.max(1, Math.round(ch * k))
    out.getContext('2d').drawImage(c, minX, minY, cw, ch, 0, 0, out.width, out.height)
    result = out.toDataURL('image/webp', 0.9)
    if (!result.startsWith('data:image/webp')) result = out.toDataURL('image/png')
    if (result.length < 900_000) break
  }
  return { url: result, transparent }
}
