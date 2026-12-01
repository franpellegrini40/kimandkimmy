'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import HeroVideo, { HeroPoster } from './HeroVideo'

// Hero background, VIV-0035. Candidates for Francisco to compare:
// - 'v72': hero v7.2 (all full-bleed) with people; the default off production
//   only, because the people in it have not given written consent yet;
// - 'v71' (?hero=v71): hero v7.1 HD, with its video, for comparison;
// - 'v7', 'v6' (?hero=v7, ?hero=v6): poster only, video files removed from the branch;
// - 'v5' (?hero=c): hero v5, option C; the default on production;
// - 'a': hero v5, option A (phones get the v5 phone cut);
// - 'villa': the earlier villa loop (hero v4);
// - 'photo': the villa arches at blue hour, still, with a slow 20 s zoom;
// - 'navy': no image, navy with a fine grain, type only.
// Off production, ?hero=v71|v7|v6|c|a|villa|photo|navy switches the background so they can
// be compared on the same page. Production always shows the default.
export type HeroVariant = 'v72' | 'v71' | 'v7' | 'v6' | 'v5' | 'a' | 'villa' | 'photo' | 'navy'

export default function HeroBackground({ allowSwitch, initial }: { allowSwitch: boolean; initial: HeroVariant }) {
  const [variant, setVariant] = useState<HeroVariant>(initial)

  useEffect(() => {
    if (!allowSwitch) return
    const v = new URLSearchParams(window.location.search).get('hero')
    if (v === 'c') setVariant('v5')
    else if (v === 'v71' || v === 'v7' || v === 'v6' || v === 'a' || v === 'villa' || v === 'photo' || v === 'navy') setVariant(v)
  }, [allowSwitch])

  if (variant === 'navy') return <div aria-hidden="true" className="grain absolute inset-0" style={{ background: 'var(--navy)' }} />

  if (variant === 'photo')
    return (
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <Image src="/images/villa-facade-night.jpg" alt="" fill priority quality={85} sizes="100vw" className="hero-zoom object-cover" />
      </div>
    )

  return (
    <div aria-hidden="true" className="absolute inset-0">
      <HeroPoster loop={variant} />
      <HeroVideo loop={variant} className="absolute inset-0 h-full w-full object-cover" />
    </div>
  )
}
