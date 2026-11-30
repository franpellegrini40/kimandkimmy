'use client'

import { useEffect, useRef, useState } from 'react'

// Hero loops (VIV-0035). Each has a landscape and a portrait cut, AV1 first,
// then HEVC (hvc1, for Safari without AV1) where there is one, then H.264, and
// a WebP poster per shape:
// - 'v71': Bruno's hero v7.1 HD, same day as v7 in sharper sources, opening
//   on the workshop; the poster matches frame 0, so poster to video does not
//   jump. Phone cut now 1080 x 1920. Wide 2.1 / 2.3 / 2.4 MB, phone
//   1.6-1.7 MB. People without written consent: stage only.
// - 'v7': Bruno's hero v7 (workshop, yoga and the chef's dinner). Recognisable
//   people without written consent: stage only (see HomeTop). Wide 2.4 MB,
//   phone 1.3-1.5 MB.
// - 'v6': Bruno's hero v6, 16 s, 10 wide shots (people, movement, place,
//   workshop, food), loop without a cut. Recognisable people without written
//   consent: stage only (see HomeTop). Wide 2.5 / 2.4 / 2.4 MB, phone 1.3 MB.
// - 'v5': Bruno's hero v5, option C, 14 s, 8 shots (villa photos in
//   high resolution and three clips), closing on the shot it opens with, so
//   the loop has no visible seam. Wide AV1 1.8 MB / H.264 2.4 MB; phone AV1
//   0.8 MB / H.264 1.2 MB.
// - 'villa': the earlier villa loop (hero v4), 11.5 s.
// The poster is not set on <video>: HeroPoster paints it underneath as the
// page's LCP image, and the video stays transparent until it has frames.
// Only the file for the current screen shape is downloaded, once the browser
// is idle; with reduced motion or data-saver the poster shows instead.
type LoopFile = { av1: string; hevc?: string; h264: string; poster: string; codec: string }
export const HERO_LOOPS: Record<'v71' | 'v7' | 'v6' | 'v5' | 'a' | 'villa', { wide: LoopFile; tall: LoopFile }> = {
  v71: {
    wide: { av1: '/videos/hero-v71-1080p-av1.mp4', hevc: '/videos/hero-v71-1080p-hevc.mp4', h264: '/videos/hero-v71-1080p.mp4', poster: '/videos/hero-v71-poster.webp', codec: 'av01.0.08M.10' },
    tall: { av1: '/videos/hero-v71-mobile-av1.mp4', hevc: '/videos/hero-v71-mobile-hevc.mp4', h264: '/videos/hero-v71-mobile.mp4', poster: '/videos/hero-v71-poster-mobile.webp', codec: 'av01.0.08M.10' },
  },
  v7: {
    wide: { av1: '/videos/hero-v7-1080p-av1.mp4', hevc: '/videos/hero-v7-1080p-hevc.mp4', h264: '/videos/hero-v7-1080p.mp4', poster: '/videos/hero-v7-poster.webp', codec: 'av01.0.08M.10' },
    tall: { av1: '/videos/hero-v7-mobile-av1.mp4', hevc: '/videos/hero-v7-mobile-hevc.mp4', h264: '/videos/hero-v7-mobile.mp4', poster: '/videos/hero-v7-poster-mobile.webp', codec: 'av01.0.05M.10' },
  },
  v6: {
    wide: { av1: '/videos/hero-v6-1080p-av1.mp4', hevc: '/videos/hero-v6-1080p-hevc.mp4', h264: '/videos/hero-v6-1080p.mp4', poster: '/videos/hero-v6-poster.webp', codec: 'av01.0.08M.10' },
    tall: { av1: '/videos/hero-v6-mobile-av1.mp4', hevc: '/videos/hero-v6-mobile-hevc.mp4', h264: '/videos/hero-v6-mobile.mp4', poster: '/videos/hero-v6-poster-mobile.webp', codec: 'av01.0.05M.10' },
  },
  v5: {
    wide: { av1: '/videos/hero-v5-1080p-av1.mp4', h264: '/videos/hero-v5-1080p.mp4', poster: '/videos/hero-v5-poster.webp', codec: 'av01.0.08M.10' },
    tall: { av1: '/videos/hero-v5-mobile-av1.mp4', h264: '/videos/hero-v5-mobile.mp4', poster: '/videos/hero-v5-poster-mobile.webp', codec: 'av01.0.05M.10' },
  },
  // Option A (wide cut only, 1 MB AV1 / 2.2 MB H.264); phones get the v5 phone cut.
  a: {
    wide: { av1: '/videos/hero-v5a-1080p-av1.mp4', h264: '/videos/hero-v5a-1080p.mp4', poster: '/videos/hero-v5a-poster.webp', codec: 'av01.0.08M.10' },
    tall: { av1: '/videos/hero-v5-mobile-av1.mp4', h264: '/videos/hero-v5-mobile.mp4', poster: '/videos/hero-v5-poster-mobile.webp', codec: 'av01.0.05M.10' },
  },
  villa: {
    wide: { av1: '/videos/hero-villa-1080p-av1.mp4', h264: '/videos/hero-villa-1080p.mp4', poster: '/videos/hero-villa-poster.webp', codec: 'av01.0.08M.10' },
    tall: { av1: '/videos/hero-villa-mobile-av1.mp4', h264: '/videos/hero-villa-mobile.mp4', poster: '/videos/hero-villa-poster-mobile.webp', codec: 'av01.0.05M.10' },
  },
}
export type HeroLoop = keyof typeof HERO_LOOPS

// Same breakpoint as the poster's <picture>: portrait screens get the phone cut.
const WIDE_QUERY = '(min-aspect-ratio: 1/1)'

export function HeroPoster({ loop }: { loop: HeroLoop }) {
  const l = HERO_LOOPS[loop]
  return (
    <picture>
      <source media="(max-aspect-ratio: 1/1)" srcSet={l.tall.poster} type="image/webp" />
      {/* eslint-disable-next-line @next/next/no-img-element -- art-directed poster, already sized WebP */}
      <img
        src={l.wide.poster}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
    </picture>
  )
}

export default function HeroVideo({ loop = 'v5', className = '' }: { loop?: HeroLoop; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [reduced, setReduced] = useState<boolean | null>(null)
  useEffect(() => setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches), [])
  const [play, setPlay] = useState(false)
  const [shape, setShape] = useState<'wide' | 'tall'>('wide')

  useEffect(() => {
    const mq = window.matchMedia(WIDE_QUERY)
    const pick = () => setShape(mq.matches ? 'wide' : 'tall')
    pick()
    mq.addEventListener('change', pick)
    return () => mq.removeEventListener('change', pick)
  }, [])

  // Load only once playback is allowed, and again if the loop or shape changes.
  useEffect(() => {
    if (!play) return
    ref.current?.load()
    ref.current?.play().catch(() => {})
  }, [shape, play, loop])

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (reduced !== false || conn?.saveData) return // wait until the motion preference is known
    const start = () => setPlay(true)
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number }
    if (w.requestIdleCallback) w.requestIdleCallback(start)
    else setTimeout(start, 200)
  }, [reduced])

  const s = HERO_LOOPS[loop][shape]
  return (
    <video ref={ref} className={className} muted loop playsInline autoPlay={play} preload="none" aria-hidden="true">
      {play && <source key={`${loop}-${shape}-av1`} src={s.av1} type={`video/mp4; codecs="${s.codec}"`} />}
      {play && s.hevc && <source key={`${loop}-${shape}-hevc`} src={s.hevc} type='video/mp4; codecs="hvc1"' />}
      {play && <source key={`${loop}-${shape}-h264`} src={s.h264} type="video/mp4" />}
    </video>
  )
}
