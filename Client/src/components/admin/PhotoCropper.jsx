import React, { useEffect, useRef, useState } from 'react'
import { X, ZoomIn, ZoomOut, Crosshair } from 'lucide-react'

const BOX = 300   // preview size in px
const OUT = 480   // saved image size in px

// Drag to reposition, slider / mouse wheel to zoom. Saves what's inside the box.
const PhotoCropper = ({ file, onCancel, onDone }) => {
  const [img, setImg] = useState(null)          // { el, w, h }
  const [zoom, setZoom] = useState(1)           // 1 = image just covers the box
  const [pos, setPos] = useState({ x: 0, y: 0 }) // image top-left inside the box
  const boxRef = useRef(null)
  const drag = useRef(null)

  const k = img ? (BOX / Math.min(img.w, img.h)) * zoom : 1 // screen px per image px

  const clamp = (x, y, scale, im = img) => ({
    x: Math.min(0, Math.max(BOX - im.w * scale, x)),
    y: Math.min(0, Math.max(BOX - im.h * scale, y)),
  })

  const center = (im, z) => {
    const s = (BOX / Math.min(im.w, im.h)) * z
    return { x: (BOX - im.w * s) / 2, y: (BOX - im.h * s) / 2 }
  }

  useEffect(() => {
    const url = URL.createObjectURL(file)
    const el = new Image()
    el.onload = () => {
      const im = { el, w: el.naturalWidth, h: el.naturalHeight }
      setImg(im)
      setPos(center(im, 1))
    }
    el.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  const changeZoom = (nextZoom, im = img, cur = pos, curZoom = zoom) => {
    if (!im) return
    const z = Math.min(4, Math.max(1, nextZoom))
    const oldK = (BOX / Math.min(im.w, im.h)) * curZoom
    const newK = (BOX / Math.min(im.w, im.h)) * z
    // keep the point under the box centre fixed while zooming
    const cx = (BOX / 2 - cur.x) / oldK
    const cy = (BOX / 2 - cur.y) / oldK
    setZoom(z)
    setPos(clamp(BOX / 2 - cx * newK, BOX / 2 - cy * newK, newK, im))
  }

  // mouse wheel zoom (needs a non-passive listener to stop page scroll)
  useEffect(() => {
    const node = boxRef.current
    if (!node) return
    const onWheel = (e) => { e.preventDefault(); changeZoom(zoom - e.deltaY * 0.002) }
    node.addEventListener('wheel', onWheel, { passive: false })
    return () => node.removeEventListener('wheel', onWheel)
  })

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y }
  }
  const onPointerMove = (e) => {
    if (!drag.current || !img) return
    const d = drag.current
    setPos(clamp(d.ox + e.clientX - d.sx, d.oy + e.clientY - d.sy, k))
  }
  const onPointerUp = () => { drag.current = null }

  const reset = () => { setZoom(1); if (img) setPos(center(img, 1)) }

  const apply = () => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = OUT
    canvas.getContext('2d').drawImage(img.el, -pos.x / k, -pos.y / k, BOX / k, BOX / k, 0, 0, OUT, OUT)
    onDone(canvas.toDataURL('image/jpeg', 0.85))
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-5 w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-[#0E2044]">Crop photo</h3>
          <button onClick={onCancel} aria-label="Close" className="text-gray-500 hover:text-gray-800"><X className="w-5 h-5" /></button>
        </div>

        <div
          ref={boxRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="relative mx-auto overflow-hidden bg-gray-900 rounded-lg cursor-grab active:cursor-grabbing select-none"
          style={{ width: BOX, height: BOX, touchAction: 'none' }}
        >
          {img && (
            <img
              src={img.el.src}
              alt=""
              draggable={false}
              className="absolute max-w-none pointer-events-none"
              style={{ left: pos.x, top: pos.y, width: img.w * k, height: img.h * k }}
            />
          )}
          {/* circle = how it appears on the Team page */}
          <div className="absolute inset-0 rounded-full pointer-events-none border-2 border-white" style={{ boxShadow: '0 0 0 999px rgba(0,0,0,0.55)' }} />
        </div>
        <p className="text-xs text-gray-500 text-center mt-2">Drag to move. Scroll or use the slider to zoom.</p>

        <div className="flex items-center gap-2 mt-3">
          <ZoomOut className="w-4 h-4 text-gray-500" />
          <input type="range" min="1" max="4" step="0.01" value={zoom} onChange={(e) => changeZoom(parseFloat(e.target.value))} className="flex-1 accent-[#C0202A]" />
          <ZoomIn className="w-4 h-4 text-gray-500" />
          <button onClick={reset} title="Re-center" className="p-1.5 text-gray-500 hover:text-[#0E2044]"><Crosshair className="w-4 h-4" /></button>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onCancel} className="px-4 py-2 text-sm text-gray-600">Cancel</button>
          <button onClick={apply} disabled={!img} className="redBg text-white px-5 py-2 rounded-lg text-sm font-bold disabled:opacity-40">Use photo</button>
        </div>
      </div>
    </div>
  )
}

export default PhotoCropper
