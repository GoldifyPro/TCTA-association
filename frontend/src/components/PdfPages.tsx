import { useEffect, useRef, useState } from 'react'

// Pages beyond this are left to Open / Download: application documents are a few pages long.
const MAX_PAGES = 30
const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2]

const zoomButton = 'w-9 h-9 rounded-md flex items-center justify-center text-lg font-semibold'

/**
 * Draws a PDF as plain white pages, fitted to the width, in the site's own look (no browser PDF viewer,
 * so it looks the same in every browser, phones included). PDF.js loads only when a PDF is opened.
 * `onFail` is called when the file can't be read, so the caller can offer Open / Download instead.
 */
export default function PdfPages({ blob, name, onFail }: { blob: Blob; name: string; onFail: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const pagesRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [pageCount, setPageCount] = useState<number | null>(null)
  const fail = useRef(onFail)
  useEffect(() => {
    fail.current = onFail
  })

  // Follow the viewer's width, so the pages fit it after a resize.
  useEffect(() => {
    const element = box.current
    if (!element) return
    const measure = () => setWidth(element.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const target = pagesRef.current
    if (!target || width === 0) return
    let cancelled = false
    let loaded: { destroy: () => Promise<void> } | null = null

    const draw = async () => {
      const pdfjs = await import('pdfjs-dist')
      const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default
      const task = pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false })
      loaded = task
      const pdf = await task.promise
      if (cancelled) return
      setPageCount(pdf.numPages)

      const pageWidth = Math.max(200, (width - 32) * zoom)
      const ratio = window.devicePixelRatio || 1
      const canvases: HTMLCanvasElement[] = []
      for (let number = 1; number <= Math.min(pdf.numPages, MAX_PAGES); number++) {
        const page = await pdf.getPage(number)
        if (cancelled) return
        const viewport = page.getViewport({ scale: pageWidth / page.getViewport({ scale: 1 }).width })
        const canvas = document.createElement('canvas')
        canvas.width = Math.floor(viewport.width * ratio)
        canvas.height = Math.floor(viewport.height * ratio)
        canvas.style.width = `${Math.floor(viewport.width)}px`
        canvas.style.height = `${Math.floor(viewport.height)}px`
        canvas.className = 'block mx-auto bg-white shadow'
        canvas.setAttribute('role', 'img')
        canvas.setAttribute('aria-label', `${name}, page ${number} of ${pdf.numPages}`)
        const context = canvas.getContext('2d')
        if (!context) throw new Error('No canvas')
        await page.render({ canvasContext: context, viewport, transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0] }).promise
        canvases.push(canvas)
      }
      if (!cancelled) target.replaceChildren(...canvases)
    }

    draw().catch(() => {
      if (!cancelled) fail.current()
    })
    return () => {
      cancelled = true
      void loaded?.destroy()
    }
  }, [blob, name, width, zoom])

  const step = (direction: 1 | -1) => {
    const next = ZOOMS[ZOOMS.indexOf(zoom) + direction]
    if (next) setZoom(next)
  }

  return (
    <div ref={box} className="relative w-full h-full overflow-auto" style={{ backgroundColor: '#F1EEE9' }}>
      {pageCount === null && <p role="status" className="absolute inset-0 m-auto h-6 text-center text-sm" style={{ color: '#746C64' }}>Loading…</p>}
      <div ref={pagesRef} className="flex flex-col gap-4 p-4" />
      {pageCount !== null && pageCount > MAX_PAGES && (
        <p className="pb-4 text-center text-sm" style={{ color: '#746C64' }}>
          The first {MAX_PAGES} of {pageCount} pages are shown. Open or download the file for the rest.
        </p>
      )}
      {pageCount !== null && (
        <div className="sticky bottom-3 float-right mr-3 flex items-center gap-1 p-1 rounded-lg bg-white shadow" style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}>
          <button onClick={() => step(-1)} disabled={zoom === ZOOMS[0]} aria-label="Zoom out" className={zoomButton} style={{ opacity: zoom === ZOOMS[0] ? 0.4 : 1 }}>−</button>
          <button onClick={() => setZoom(1)} className="h-9 px-2 rounded-md text-xs font-semibold" title="Fit to width">
            {Math.round(zoom * 100)}%
          </button>
          <button onClick={() => step(1)} disabled={zoom === ZOOMS[ZOOMS.length - 1]} aria-label="Zoom in" className={zoomButton} style={{ opacity: zoom === ZOOMS[ZOOMS.length - 1] ? 0.4 : 1 }}>+</button>
        </div>
      )}
    </div>
  )
}
