'use client'

import { useEffect, useRef, useState } from 'react'
import { P, serif, bodyText } from '@/lib/theme'

// The six areas the weekly themes rotate through. Colors match the Circle domain colors.
// Examples are taken from real past Weekly Themes posts.
const DOMAINS = [
  {
    name: 'Mind', color: '#3F5A66',
    line: 'The thoughts you keep having, and where they come from.',
    theme: 'Notice one thought that keeps coming back, and let it be there without trying to fix it.',
    experiment: null as string | null,
  },
  {
    name: 'Body', color: '#C87840',
    line: 'Where you carry things, and what helps them move.',
    theme: 'Notice where you hold tension during the day: your jaw, your shoulders, your belly.',
    experiment: 'Move for 10 minutes breathing only through your nose.',
  },
  {
    name: 'Spirit', color: '#6B4E6E',
    line: 'What feels meaningful, and the quiet moments where you notice it.',
    theme: 'Do one everyday chore in complete silence. No phone, no music.',
    experiment: 'Spend a few minutes doing something only because you enjoy it.',
  },
  {
    name: 'Lifestyle', color: '#8A6A3A',
    line: 'Your habits, your routines and the spaces you live in.',
    theme: "Find one object in your home that hasn't moved in years. Why is it still there?",
    experiment: 'Change one thing in a room you spend a lot of time in.',
  },
  {
    name: 'Relationships', color: '#B85030',
    line: 'The people in your life, and the version of you each one gets.',
    theme: 'Notice the memories that come up on their own, and what you feel in your body when they do.',
    experiment: "Reach out to one person you've drifted away from.",
  },
  {
    name: 'Nature', color: '#2D5A40',
    line: "Getting outside and paying attention to what's already there.",
    theme: 'Watch the sunset for 5 minutes, with nothing else to do.',
    experiment: 'Catch the sunrise, then notice how it felt different from the sunset.',
  },
]

// ── Ring geometry ─────────────────────────────────────────────────────────────
const W = 680, H = 560, C = W / 2, CY = H / 2, R_OUT = 168, R_IN = 122, R_LABEL = 196, GAP = 2.2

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
  .dm-seg{cursor:pointer;transition:opacity .35s, transform .45s cubic-bezier(.16,1,.3,1);transform-origin:${C}px ${CY}px}
  .dm-seg:hover{opacity:1!important}
  .dm-seg:focus{outline:none}
  .dm-seg:focus-visible path{stroke:#281B0D;stroke-width:2}
  .dm-label{cursor:pointer;transition:fill .3s, opacity .3s}
  @keyframes dm-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  .dm-card-in{animation:dm-in .45s cubic-bezier(.16,1,.3,1) both}
  .dm-chip{background:none;border:1px solid #E0D3BF;border-radius:100px;padding:7px 14px;font-size:12.5px;cursor:pointer;color:#281B0D;display:inline-flex;align-items:center;gap:7px;transition:background .2s,border-color .2s}
  .dm-chip:hover{background:rgba(184,80,48,.05)}
  .dm-chips{display:none}
  @media(max-width:860px){
    .dm-grid{grid-template-columns:1fr!important;gap:2.25rem!important}
    .dm-ring{max-width:300px;margin:0 auto;width:100%}
    .dm-labels{display:none}
    .dm-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:1.25rem}
  }
  @media (prefers-reduced-motion: reduce){.dm-reveal{opacity:1;transform:none;transition:none}.dm-card-in{animation:none}}
`

export default function DomainsSection() {
  const [active, setActive] = useState(0)
  const [touched, setTouched] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [narrow, setNarrow] = useState(false)

  // On phones the labels move into chips below, so crop the ring's empty margin
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 860px)')
    const on = () => setNarrow(mq.matches)
    on(); mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  // Fade in when scrolled into view
  useEffect(() => {
    const el = ref.current; if (!el) return
    const obs = new IntersectionObserver(([e]) => { setVisible(e.isIntersecting); if (e.isIntersecting) el.setAttribute('data-v', '1') }, { threshold: 0.15 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  // Slowly walk the cycle while it's on screen, until someone picks a domain
  useEffect(() => {
    if (touched || !visible) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setActive(a => (a + 1) % DOMAINS.length), 4200)
    return () => clearInterval(t)
  }, [touched, visible])

  const pick = (i: number) => { setTouched(true); setActive(i) }
  const d = DOMAINS[active]
  const step = 360 / DOMAINS.length

  return (
    <section id="np-domains" className="np-grain" style={{ background: P.bg, padding: '8rem 3rem' }}>
      <style>{CSS}</style>
      <div ref={ref} className="dm-reveal" style={{ maxWidth: 1160, margin: '0 auto' }}>

        <div style={{ maxWidth: 640, marginBottom: '3.5rem' }}>
          <p style={{ fontSize: '12px', letterSpacing: '0.22em', textTransform: 'uppercase', color: P.muted, fontWeight: 500, margin: '0 0 1rem' }}>
            How the weeks work
          </p>
          <h2 style={{ ...serif, margin: 0, fontSize: 'clamp(34px, 4.2vw, 52px)', fontWeight: 400, lineHeight: 1.08, color: P.text, letterSpacing: '-0.018em' }}>
            Six parts of your life, <em>one week at a time.</em>
          </h2>
          <p style={{ fontSize: '0.95rem', color: bodyText, lineHeight: 1.85, margin: '1.25rem 0 0' }}>
            Every Monday opens a new theme from one of six areas, with a journal prompt to carry through the week. Every Thursday brings a life experiment: one small thing to actually go and do. Once all six have come around, the cycle starts again with new ones.
          </p>
        </div>

        <div className="dm-grid" style={{ display: 'grid', gridTemplateColumns: '1.05fr 1fr', gap: '4.5rem', alignItems: 'center' }}>

          {/* Ring */}
          <div className="dm-ring">
            <svg viewBox={narrow ? `${C - R_OUT - 12} ${CY - R_OUT - 12} ${2 * R_OUT + 24} ${2 * R_OUT + 24}` : `0 0 ${W} ${H}`} width="100%" role="group" aria-label="The six areas of integration">
              {DOMAINS.map((dm, i) => {
                const mid = i * step
                const on = i === active
                return (
                  <g
                    key={dm.name}
                    className="dm-seg"
                    role="button"
                    tabIndex={0}
                    aria-label={dm.name}
                    aria-pressed={on}
                    onClick={() => pick(i)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i) } }}
                    style={{ opacity: on ? 1 : 0.32, transform: on ? 'scale(1.035)' : 'none' }}
                  >
                    <path d={arcPath(mid - step / 2 + GAP, mid + step / 2 - GAP)} fill={dm.color} />
                  </g>
                )
              })}
              <g className="dm-labels">
                {DOMAINS.map((dm, i) => {
                  const mid = i * step
                  const [x, y] = polar(R_LABEL, mid)
                  const anchor = Math.abs(x - C) < 4 ? 'middle' : x > C ? 'start' : 'end'
                  return (
                    <text
                      key={dm.name}
                      className="dm-label"
                      x={x} y={y + 5}
                      textAnchor={anchor}
                      onClick={() => pick(i)}
                      style={{ fontSize: 17, letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 500, fill: i === active ? dm.color : P.muted }}
                    >
                      {dm.name}
                    </text>
                  )
                })}
              </g>
              {/* Center */}
              <text x={C} y={CY - 14} textAnchor="middle" style={{ fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase', fill: P.muted }}>
                Week {active + 1}
              </text>
              <text key={d.name} x={C} y={CY + 22} textAnchor="middle" className="dm-card-in" style={{ ...serif, fontSize: d.name.length > 9 ? 28 : 36, fill: d.color }}>
                {d.name}
              </text>
            </svg>
            <div className="dm-chips">
              {DOMAINS.map((dm, i) => (
                <button key={dm.name} className="dm-chip" onClick={() => pick(i)} aria-pressed={i === active}
                  style={i === active ? { borderColor: dm.color, background: 'rgba(253,251,246,1)' } : undefined}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: dm.color }} />
                  {dm.name}
                </button>
              ))}
            </div>
          </div>

          {/* Card for the selected area */}
          <div key={d.name} className="dm-card-in" style={{
            background: P.light, border: `1px solid ${P.div}`, borderRadius: 14,
            padding: '2.25rem', borderTop: `4px solid ${d.color}`,
            boxShadow: '0 12px 32px rgba(40,27,13,0.07)',
          }}>
            <h3 style={{ ...serif, fontSize: 'clamp(26px, 2.4vw, 32px)', fontWeight: 400, color: P.text, margin: 0, lineHeight: 1.15 }}>
              {d.name}
            </h3>
            <p style={{ fontSize: '0.95rem', color: bodyText, lineHeight: 1.75, margin: '0.6rem 0 1.75rem' }}>
              {d.line}
            </p>
            <p style={{ fontSize: '10.5px', letterSpacing: '0.18em', textTransform: 'uppercase', color: P.muted, margin: '0 0 1rem' }}>
              From a past week
            </p>
            <Row label="Monday theme" color={d.color} text={d.theme} />
            {d.experiment && <Row label="Life experiment" color={d.color} text={d.experiment} />}
          </div>
        </div>
      </div>
    </section>
  )
}

function Row({ label, color, text }: { label: string; color: string; text: string }) {
  return (
    <div style={{ borderTop: `1px solid ${P.div}`, padding: '1rem 0 0.4rem' }}>
      <p style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color, margin: '0 0 0.35rem' }}>
        {label}
      </p>
      <p style={{ ...serif, fontStyle: 'italic', fontSize: '1.02rem', color: P.text, lineHeight: 1.6, margin: 0 }}>
        {text}
      </p>
    </div>
  )
}
