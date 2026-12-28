'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { P, serif, photoGrade } from '@/lib/theme'

// The six areas the weekly themes rotate through. Colors match the domain colors used in Circle.
// Examples are reworded from real past Weekly Themes posts.
const DOMAINS: { name: string; color: string; line: string; theme: string; experiment?: string; photo: string; pos?: string }[] = [
  {
    name: 'Mind', color: '#3F5A66',
    line: 'The thoughts you keep having, and where they come from.',
    theme: 'Notice one thought that keeps coming back, and let it be there without trying to fix it.',
    photo: '/assets/journal1.jpg', pos: 'center 60%',
  },
  {
    name: 'Body', color: '#C87840',
    line: 'Where you carry things, and what helps them move.',
    theme: 'Notice where you hold tension during the day: your jaw, your shoulders, your belly.',
    experiment: 'Move for 10 minutes breathing only through your nose.',
    photo: '/assets/girls_cozy_2.jpg', pos: '60% center',
  },
  {
    name: 'Spirit', color: '#6B4E6E',
    line: 'What feels meaningful, and the quiet moments where you notice it.',
    theme: 'Do one everyday chore in complete silence. No phone, no music.',
    experiment: 'Spend a few minutes doing something only because you enjoy it.',
    photo: '/assets/guy_practice.jpg', pos: 'center 35%',
  },
  {
    name: 'Lifestyle', color: '#8A6A3A',
    line: 'Your habits, your routines and the spaces you live in.',
    theme: "Find one object in your home that hasn't moved in years. Why is it still there?",
    experiment: 'Change one thing in a room you spend a lot of time in.',
    photo: '/assets/journal_coffee.jpg',
  },
  {
    name: 'Relationships', color: '#B85030',
    line: 'The people in your life, and the version of you each one gets.',
    theme: 'Notice the memories that come up on their own, and what you feel in your body when they do.',
    experiment: "Reach out to one person you've drifted away from.",
    photo: '/assets/breathwork_park_test.jpg', pos: 'center 70%',
  },
  {
    name: 'Nature', color: '#2D5A40',
    line: "Getting outside and paying attention to what's already there.",
    theme: 'Watch the sunset for 5 minutes, with nothing else to do.',
    experiment: 'Catch the sunrise, then notice how it felt different from the sunset.',
    photo: '/assets/nature_card.jpg',
  },
]

// Line icons in the same style as the rest of the homepage (24-unit grid, 1.3 stroke)
const ICON_PATHS: Record<string, ReactNode> = {
  Mind: <><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="6" strokeOpacity="0.5" /><circle cx="12" cy="12" r="9" strokeOpacity="0.22" /></>,
  Body: <path d="M2.5 12h4l2-4.5 3 9 2.5-6 1.5 1.5h6" />,
  Spirit: <><path d="M12 3c3 4 5 6.5 5 10a5 5 0 0 1-10 0c0-3.5 2-6 5-10Z" /><path d="M12 11c1.2 1.6 2 2.7 2 4a2 2 0 0 1-4 0c0-1.3.8-2.4 2-4Z" strokeOpacity="0.45" /></>,
  Lifestyle: <><path d="M4 11 12 4l8 7" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-5h4v5" strokeOpacity="0.45" /></>,
  Relationships: <><circle cx="9" cy="12" r="5" /><circle cx="15" cy="12" r="5" strokeOpacity="0.5" /></>,
  Nature: <><path d="M5 19C5 10 11 5 19 5c0 8-5 14-14 14Z" /><path d="M5 19 14 10" strokeOpacity="0.45" /></>,
}

// ── Ring geometry ─────────────────────────────────────────────────────────────
const W = 660, H = 560, C = W / 2, CY = H / 2, R_OUT = 200, R_IN = 122, R_ICON = 161, R_LABEL = 224, GAP = 1.4, ICON = 34

function polar(r: number, deg: number) {
  const a = (deg - 90) * Math.PI / 180
  return [C + r * Math.cos(a), CY + r * Math.sin(a)]
}

function arcPath(start: number, end: number) {
  const [x1, y1] = polar(R_OUT, start), [x2, y2] = polar(R_OUT, end)
  const [x3, y3] = polar(R_IN, end), [x4, y4] = polar(R_IN, start)
  return `M${x1} ${y1} A${R_OUT} ${R_OUT} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${R_IN} ${R_IN} 0 0 0 ${x4} ${y4} Z`
}

const CSS = `
  .dm-reveal{opacity:0;transform:translateY(22px);transition:opacity .95s cubic-bezier(.16,1,.3,1),transform .95s cubic-bezier(.16,1,.3,1)}
  .dm-reveal[data-v]{opacity:1;transform:none}
  .dm-seg{cursor:pointer}
  .dm-seg path.dm-arc{transition:fill .35s ease}
  .dm-seg .dm-ico{transition:color .35s ease}
  .dm-seg:not(.on):hover path.dm-arc{fill-opacity:.6}
  .dm-seg:focus{outline:none}
  .dm-seg:focus-visible path.dm-arc{stroke:${P.text};stroke-width:1.5}
  .dm-label{cursor:pointer;transition:fill .3s}
  @keyframes dm-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
  .dm-in{animation:dm-in .45s cubic-bezier(.16,1,.3,1) both}
  .dm-photo img{transition:opacity .6s ease}
  @media(max-width:860px){
    .dm-grid{grid-template-columns:1fr!important;gap:2rem!important}
    .dm-ring{max-width:320px;margin:0 auto;width:100%}
    .dm-labels{display:none}
  }
  @media (prefers-reduced-motion: reduce){.dm-reveal{opacity:1;transform:none;transition:none}.dm-in{animation:none}.dm-photo img,.dm-seg path.dm-arc{transition:none}}
`

export default function DomainsSection() {
  const [active, setActive] = useState(0)
  const [narrow, setNarrow] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Fade in when scrolled into view
  useEffect(() => {
    const el = ref.current; if (!el) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.setAttribute('data-v', '1'); obs.disconnect() } }, { threshold: 0.12 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  // On phones the outside labels are hidden, so crop the ring's empty margin
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 860px)')
    const on = () => setNarrow(mq.matches)
    on(); mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const d = DOMAINS[active]
  const step = 360 / DOMAINS.length

  return (
    <section id="np-domains" className="np-grain" style={{ background: P.bg, padding: '7rem 3rem 8rem' }}>
      <style>{CSS}</style>
      <div ref={ref} className="dm-reveal" style={{ maxWidth: 1140, margin: '0 auto' }}>

        <div style={{ maxWidth: 620, marginBottom: '3rem' }}>
          <h2 style={{ ...serif, margin: 0, fontSize: 'clamp(34px, 4.2vw, 52px)', fontWeight: 400, lineHeight: 1.08, color: P.text, letterSpacing: '-0.018em' }}>
            Six parts of your life, <em>one week at a time.</em>
          </h2>
          <p style={{ fontSize: '0.95rem', color: P.text, opacity: 0.72, lineHeight: 1.85, margin: '1.25rem 0 0' }}>
            Each week focuses on one part of your life. Monday brings a theme and a journal prompt, Thursday a life experiment to try. After all six, it starts again with new ones.
          </p>
        </div>

        <div className="dm-grid" style={{ display: 'grid', gridTemplateColumns: '1.05fr 1fr', gap: '4rem', alignItems: 'center' }}>

          {/* Ring */}
          <div className="dm-ring">
            <svg
              viewBox={narrow ? `${C - R_OUT - 8} ${CY - R_OUT - 8} ${2 * R_OUT + 16} ${2 * R_OUT + 16}` : `0 0 ${W} ${H}`}
              width="100%" role="group" aria-label="The six areas of integration"
            >
              {DOMAINS.map((dm, i) => {
                const mid = i * step
                const on = i === active
                const [ix, iy] = polar(R_ICON, mid)
                return (
                  <g
                    key={dm.name}
                    className={`dm-seg${on ? ' on' : ''}`}
                    role="button" tabIndex={0} aria-label={dm.name} aria-pressed={on}
                    onClick={() => setActive(i)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActive(i) } }}
                  >
                    <path className="dm-arc" d={arcPath(mid - step / 2 + GAP, mid + step / 2 - GAP)}
                      fill={on ? dm.color : `${dm.color}1F`} stroke={on ? dm.color : `${dm.color}40`} strokeWidth={1} />
                    <svg className="dm-ico" x={ix - ICON / 2} y={iy - ICON / 2} width={ICON} height={ICON} viewBox="0 0 24 24"
                      fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round"
                      style={{ color: on ? P.light : dm.color, pointerEvents: 'none' }}>
                      {ICON_PATHS[dm.name]}
                    </svg>
                  </g>
                )
              })}
              <g className="dm-labels">
                {DOMAINS.map((dm, i) => {
                  const [x, y] = polar(R_LABEL, i * step)
                  const anchor = Math.abs(x - C) < 4 ? 'middle' : x > C ? 'start' : 'end'
                  return (
                    <text key={dm.name} className="dm-label" x={x} y={y + 6} textAnchor={anchor} onClick={() => setActive(i)}
                      style={{ ...serif, fontSize: 19, fill: i === active ? dm.color : P.muted }}>
                      {dm.name}
                    </text>
                  )
                })}
              </g>
              <text key={d.name} x={C} y={CY + 9} textAnchor="middle" className="dm-in"
                style={{ ...serif, fontStyle: 'italic', fontSize: d.name.length > 9 ? 24 : 30, fill: d.color }}>
                {d.name}
              </text>
            </svg>
          </div>

          {/* Card for the selected area: mounted photo + text, same language as the rest of the site */}
          <div style={{ background: P.light, border: `1px solid ${P.div}`, borderRadius: 12, padding: 10, boxShadow: '0 12px 32px rgba(40,27,13,0.10)' }}>
            <div className="dm-photo" style={{ position: 'relative', borderRadius: 6, overflow: 'hidden', aspectRatio: '16/9' }}>
              {DOMAINS.map((dm, i) => (
                <Image key={dm.name} src={dm.photo} alt="" aria-hidden="true" fill sizes="(max-width: 860px) 100vw, 40vw"
                  style={{ objectFit: 'cover', objectPosition: dm.pos ?? 'center', filter: photoGrade, opacity: i === active ? 1 : 0 }} />
              ))}
            </div>
            <div key={d.name} className="dm-in" style={{ padding: '1.6rem 1.4rem 1.2rem' }}>
              <h3 style={{ ...serif, fontSize: 'clamp(22px, 2vw, 26px)', fontWeight: 500, color: d.color, margin: 0, lineHeight: 1.2 }}>
                {d.name}
              </h3>
              <p style={{ fontSize: '0.9rem', color: P.text, opacity: 0.72, lineHeight: 1.7, margin: '0.4rem 0 1.25rem' }}>
                {d.line}
              </p>
              <Example label="A past theme" text={d.theme} />
              {d.experiment && <Example label="A past life experiment" text={d.experiment} />}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Example({ label, text }: { label: string; text: string }) {
  return (
    <p style={{ margin: 0, padding: '0.85rem 0', borderTop: `1px solid ${P.div}`, lineHeight: 1.6 }}>
      <span style={{ display: 'block', fontSize: '0.78rem', color: P.muted, marginBottom: '0.2rem' }}>{label}</span>
      <span style={{ ...serif, fontStyle: 'italic', fontSize: '1rem', color: P.text }}>{text}</span>
    </p>
  )
}
