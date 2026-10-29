import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSiteSettings } from '../api/site'
import type { Certificate } from '../api/types'
import { CERTIFICATE_KIND_LABELS, certificateQrCode, certificateWording } from '../lib/certificates'
import { formatDateLong } from '../lib/format'

// A certificate is drawn at a fixed size (the client's template, 1600 × 1131, A4 landscape) and scaled to
// fit: the dashboards shrink it to the window, printing scales it to exactly one A4 page.
const WIDTH = 1600
const HEIGHT = 1131
const GREEN = '#174A3C'
const serif = "'EB Garamond', Georgia, serif"
const caps = "Cinzel, 'EB Garamond', Georgia, serif"

/** The QR code once it has been drawn ('' until then). */
function useQrCode(number: string): string {
  const [qr, setQr] = useState({ number: '', url: '' })
  useEffect(() => {
    let cancelled = false
    certificateQrCode(number).then(url => !cancelled && setQr({ number, url }), () => undefined)
    return () => {
      cancelled = true
    }
  }, [number])
  return qr.number === number ? qr.url : ''
}

/** The green-and-gold corners: drawn for the top right, turned round for the bottom left. */
function Corner({ flip = false }: { flip?: boolean }) {
  return (
    <g transform={flip ? `rotate(180 ${WIDTH / 2} ${HEIGHT / 2})` : undefined}>
      <polygon points="735,0 1600,0 1600,128" fill="#163F33" />
      <polygon points="690,0 735,0 1600,128 1600,146" fill="url(#cert-gold)" />
      <polygon points="1070,64 1600,142 1600,300" fill="#1E5C4A" />
      <polygon points="1060,60 1600,298 1600,334" fill="url(#cert-gold)" />
    </g>
  )
}

/** The rosette beside the title. */
function Seal() {
  const teeth = Array.from({ length: 96 }, (_, i) => {
    const angle = (i / 96) * Math.PI * 2
    const r = i % 2 ? 98 : 106
    return `${120 + r * Math.cos(angle)},${112 + r * Math.sin(angle)}`
  }).join(' ')
  return (
    <svg viewBox="0 0 240 345" width="240" height="345" style={{ position: 'absolute', left: 112, top: 112 }} aria-hidden="true">
      <polygon points="88,175 132,196 72,338 42,302" fill={GREEN} stroke="url(#cert-gold)" strokeWidth="4" />
      <polygon points="108,196 152,175 198,302 168,338" fill={GREEN} stroke="url(#cert-gold)" strokeWidth="4" />
      <polygon points={teeth} fill={GREEN} />
      <circle cx="120" cy="112" r="86" fill="url(#cert-gold-disc)" stroke="#B8892B" strokeWidth="3" />
      <circle cx="120" cy="112" r="74" fill="none" stroke="#A97F27" strokeWidth="1.5" />
      <text x="120" y="122" textAnchor="middle" fontFamily={caps} fontWeight="700" fontSize="34" fill={GREEN} letterSpacing="2">
        TCTA
      </text>
    </svg>
  )
}

/** One signature line with the name (if set in Settings) and the title. */
function Signature({ left, name, title }: { left: number; name: string; title: string }) {
  return (
    <div style={{ position: 'absolute', left, top: 876, width: 370, textAlign: 'center' }}>
      <div style={{ borderTop: '2px solid #2A2A2A', marginBottom: 14 }} />
      {name && <div style={{ fontFamily: caps, fontWeight: 700, fontSize: 26, color: GREEN, letterSpacing: 0.5 }}>{name.toUpperCase()}</div>}
      <div style={{ fontFamily: serif, fontSize: 25, color: '#1A1A1A' }}>{title}</div>
    </div>
  )
}

/** The certificate at its full size (1600 × 1131). */
function CertificateArt({ certificate, qr }: { certificate: Certificate; qr: string }) {
  const settings = useSiteSettings()
  const name = certificate.businessName
  // Long company names get smaller script so they stay on the line.
  const nameSize = Math.round(Math.max(60, Math.min(132, 1000 / (0.4 * Math.max(name.length, 1)))))
  return (
    <div style={{ position: 'relative', width: WIDTH, height: HEIGHT, backgroundColor: 'white', overflow: 'hidden', color: '#1A1A1A' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
        <defs>
          <linearGradient id="cert-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#B8892B" />
            <stop offset="0.5" stopColor="#F3D98A" />
            <stop offset="1" stopColor="#C99A3A" />
          </linearGradient>
          <radialGradient id="cert-gold-disc" cx="0.4" cy="0.35" r="0.75">
            <stop offset="0" stopColor="#F6E3A1" />
            <stop offset="0.6" stopColor="#D9B45C" />
            <stop offset="1" stopColor="#B8892B" />
          </radialGradient>
        </defs>
        <Corner />
        <Corner flip />
      </svg>
      <Seal />

      <div style={{ position: 'absolute', left: 380, right: 300, top: 150, textAlign: 'center' }}>
        <div style={{ fontFamily: caps, fontWeight: 700, fontSize: 112, lineHeight: 1, color: GREEN, letterSpacing: 4 }}>CERTIFICATE</div>
        <div style={{ fontFamily: caps, fontWeight: 500, fontSize: 48, marginTop: 22, letterSpacing: 3 }}>
          {certificate.kind === 'MEMBERSHIP' ? 'OF MEMBERSHIP' : 'OF CLEARANCE'}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontFamily: serif, fontSize: 40 }}>
        This certificate is proudly presented to
      </div>
      <div
        style={{
          position: 'absolute', left: 300, right: 300, top: 440, height: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
          fontFamily: "'Great Vibes', cursive", fontSize: nameSize, lineHeight: 1.1, color: GREEN, whiteSpace: 'nowrap',
        }}
      >
        {name}
      </div>
      <div style={{ position: 'absolute', left: 330, right: 330, top: 648, borderTop: '2px solid #2A2A2A' }} />
      <div style={{ position: 'absolute', left: 270, right: 270, top: 672, textAlign: 'center', fontFamily: serif, fontSize: 28, lineHeight: 1.35 }}>
        {certificateWording(certificate)}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', fontFamily: serif, fontSize: 19, letterSpacing: 1.5, color: '#55504A' }}>
        MEMBER NO. {certificate.memberId} &nbsp;·&nbsp; CERTIFICATE NO. {certificate.number} &nbsp;·&nbsp; ISSUED {formatDateLong(certificate.issuedOn).toUpperCase()}
      </div>

      <Signature left={305} name={settings?.chairpersonName ?? ''} title="Chairperson" />
      <div style={{ position: 'absolute', left: 740, top: 842, width: 120, textAlign: 'center' }}>
        {qr ? <img src={qr} alt="" width={120} height={120} style={{ display: 'block' }} /> : <div style={{ width: 120, height: 120 }} />}
        <div style={{ fontFamily: serif, fontSize: 16, marginTop: 6, color: '#55504A' }}>Scan to verify</div>
      </div>
      <Signature left={935} name={settings?.secretaryName ?? ''} title="Secretary" />

      {!certificate.valid && (
        <div
          style={{
            position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%) rotate(-18deg)', padding: '10px 40px',
            border: '8px solid rgba(153,27,27,0.55)', color: 'rgba(153,27,27,0.55)', fontFamily: caps, fontWeight: 700, fontSize: 120, letterSpacing: 8,
          }}
        >
          NOT VALID
        </div>
      )}
    </div>
  )
}

/** A certificate scaled to the width it is given. */
export default function CertificateView({ certificate }: { certificate: Certificate }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.5)
  const qr = useQrCode(certificate.number)

  useLayoutEffect(() => {
    const element = box.current
    if (!element) return
    const fit = () => element.clientWidth && setScale(element.clientWidth / WIDTH)
    fit()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(fit)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={box} role="img" aria-label={`${CERTIFICATE_KIND_LABELS[certificate.kind]} for ${certificate.businessName}`} style={{ width: '100%', height: HEIGHT * scale, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.12)' }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}>
        <CertificateArt certificate={certificate} qr={qr} />
      </div>
    </div>
  )
}

/**
 * Prints one certificate on its own A4 page (the browser offers "Save as PDF"), then calls `onDone`.
 * Everything else on the page is hidden while printing (`.certificate-print` in index.css).
 */
export function CertificatePrint({ certificate, onDone }: { certificate: Certificate; onDone: () => void }) {
  const qr = useQrCode(certificate.number)
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })

  useEffect(() => {
    if (!qr) return
    let cancelled = false
    const title = document.title
    document.title = `${CERTIFICATE_KIND_LABELS[certificate.kind]} ${certificate.number}` // the PDF's file name
    document.body.classList.add('printing-certificate')
    const finish = () => {
      document.body.classList.remove('printing-certificate')
      document.title = title
      done.current()
    }
    // Some browsers return from print() before printing, so tidy up when they say it's over.
    window.addEventListener('afterprint', finish, { once: true })
    // Wait for the certificate's fonts, or the PDF would show the fallback lettering.
    Promise.resolve(document.fonts?.ready).then(() => {
      if (!cancelled) window.print()
    })
    return () => {
      cancelled = true
      window.removeEventListener('afterprint', finish)
      document.body.classList.remove('printing-certificate')
      document.title = title
    }
  }, [qr, certificate])

  return createPortal(
    <div className="certificate-print">
      <div style={{ width: '297mm', height: '210mm', overflow: 'hidden' }}>
        <div style={{ transform: `scale(${1122.5 / WIDTH})`, transformOrigin: 'top left' }}>
          <CertificateArt certificate={certificate} qr={qr} />
        </div>
      </div>
    </div>,
    document.body,
  )
}
