import { useEffect, useRef, useState } from 'react'

/** Escáner de código de barras. Usa BarcodeDetector nativo si existe; si no, @zxing/browser (carga bajo demanda). */
export default function Scanner({ onCode, onClose }: { onCode: (c: string) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    let stop = false
    let stream: MediaStream | null = null
    let controls: { stop: () => void } | null = null
    ;(async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        if (stop) { stream.getTracks().forEach(t => t.stop()); return }
        const v = video.current!
        v.srcObject = stream
        await v.play()
        const BD = (window as never as { BarcodeDetector?: new (o: object) => { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector
        if (BD) {
          const det = new BD({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] })
          const loop = async () => {
            if (stop) return
            try { const r = await det.detect(v); if (r[0]) { onCode(r[0].rawValue); return } } catch { /* seguir */ }
            setTimeout(loop, 250)
          }
          loop()
        } else {
          const { BrowserMultiFormatReader } = await import('@zxing/browser')
          const reader = new BrowserMultiFormatReader()
          controls = await reader.decodeFromVideoElement(v, res => { if (res && !stop) { stop = true; onCode(res.getText()) } })
        }
      } catch {
        setErr('No pude abrir la cámara. Revisá el permiso del navegador, o escribí el código a mano.')
      }
    })()
    return () => { stop = true; controls?.stop(); stream?.getTracks().forEach(t => t.stop()) }
  }, [onCode])
  return (
    <div className="stack">
      {err ? <p className="warn">{err}</p> : <video ref={video} playsInline muted style={{ width: '100%', borderRadius: 16, background: '#000', aspectRatio: '4/3', objectFit: 'cover' }} />}
      <button className="btn block ghost" onClick={onClose}>Cerrar cámara</button>
    </div>
  )
}
