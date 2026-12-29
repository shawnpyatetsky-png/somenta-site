'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { P, serif } from '@/lib/theme'

// The six areas the weekly themes rotate through. Colors match the domain colors used in Circle.
const DOMAINS: { name: string; color: string; line: string; theme: string; experiment?: string; photo: string; pos?: string }[] = [
  {
    name: 'Mind', color: '#3F5A66',
    line: "Your control center, the part of you that perceives everything. Understanding its influences and how it works is one of the most important parts of feeling aligned with yourself.",
    theme: "The conversations you rehearse in your head: who they're with, and what your body does while they run.",
    experiment: "Go somewhere alone for 10 minutes and say every thought out loud as it comes, the boring ones included.",
    photo: '/assets/journal1.jpg', pos: 'center 60%',
  },
  {
    name: 'Body', color: '#C87840',
    line: "One of your greatest tools. Your body often knows what you're feeling before your mind does, and learning to read its sensations is key to integration.",
    theme: "The habits your body runs without asking you: which side you favor, which shoe goes on first.",
    experiment: "Spend a full day doing everything from your other side, even when it feels clumsy.",
    photo: '/assets/girls_cozy_2.jpg', pos: '60% center',
  },
  {
    name: 'Spirit', color: '#6B4E6E',
    line: "The gap between who you are and how you're living. The smaller it gets, the more alive and connected you feel.",
    theme: "Going looking for awe, and staying with it a little longer than you normally would.",
    experiment: "Get to the highest view you can reach for 10 minutes, or stand outside on your street after midnight.",
    photo: '/assets/guy_practice.jpg', pos: 'center 35%',
  },
  {
    name: 'Lifestyle', color: '#8A6A3A',
    line: "The choices you make every day, conscious and unconscious: your habits, the food you eat, how you spend your time. They shape every other domain.",
    theme: "Starting the new year from who you already are, not who you think you should be.",
    experiment: "Pick back up something you loved doing years ago, and do it again for 15 minutes.",
    photo: '/assets/journal_coffee.jpg',
  },
  {
    name: 'Relationships', color: '#B85030',
    line: "Family, friends, yourself, even your relationship with the other domains. However complicated, your relationships reflect how aligned you are with yourself.",
    theme: "The relationship you have with your own memories, and how they change each time you tell them.",
    experiment: "Ask someone how they remember a moment you shared. Tell them as little as you can, and let them go first.",
    photo: '/assets/breathwork_park_test.jpg', pos: 'center 70%',
  },
  {
    name: 'Nature', color: '#2D5A40',
    line: "An overlooked part of integration. You don't have to live in the woods. It's about noticing the role nature already plays in your everyday life.",
    theme: "Watching the sunset for 5 minutes and noticing which colors disappear first.",
    experiment: "Catch the sunrise, then notice how it felt different from the sunset.",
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

// Examples are real Weekly Themes posts that have already gone out in Circle.
type TipKey = 'theme' | 'journal' | 'experiment'
const TIPS: Record<TipKey, { label: string; what: string; example: string }> = {
  theme: {
    label: 'Theme',
    what: 'One thing to pay attention to all week, from that week\'s domain.',
    example: 'This week, we examine the relationship you have with your own memories. Pay attention to any memories that surface, what triggered them, and what arises in your body when you think about them.',
  },
  journal: {
    label: 'Journal prompt',
    what: 'A question to sit with during the week. We come back to it together in Friday\'s Journaling Room.',
    example: 'What\'s a memory you keep going back to or retelling? What do you think you\'ve added, dropped or changed along the way?',
  },
  experiment: {
    label: 'Life experiment',
    what: 'Something to actually go and do before the week is over.',
    example: 'Pick a memory you share with someone else: a family trip, a fight, a night out, a house you both lived in. Before the week is over, ask them how they remember it. Tell them as little as you can, and let them go first.',
  },
}

function Term({ k, open, set, children }: { k: TipKey; open: TipKey | null; set: (v: TipKey | null) => void; children: ReactNode }) {
  const on = open === k
  return (
    <button
      onClick={() => set(on ? null : k)} aria-expanded={on}
      style={{ font: 'inherit', fontStyle: 'normal', fontWeight: 600, color: 'inherit', background: 'none', border: 0, padding: 0, cursor: 'pointer',
        textDecoration: 'underline', textDecorationStyle: on ? 'solid' : 'dotted', textUnderlineOffset: 4, textDecorationThickness: 1 }}
    >
      {children}
    </button>
  )
}

// ── Ring geometry ─────────────────────────────────────────────────────────────
// A large ring; the open area is explained inside its center.
const W = 900, H = 800, C = W / 2, CY = H / 2, R_OUT = 330, R_IN = 222, R_ICON = 276, R_LABEL = 356, GAP = 1.2, ICON = 40
const INNER = R_IN * 0.8 // half-width of the text box inside the ring

function polar(r: number, deg: number) {
  const a = (deg - 90) * Math.PI / 180
  return [C + r * Math.cos(a), CY + r * Math.sin(a)]
}

function arcPath(start: number, end: number) {
  const [x1, y1] = polar(R_OUT, start), [x2, y2] = polar(R_OUT, end)
  const [x3, y3] = polar(R_IN, end), [x4, y4] = polar(R_IN, start)
  return `M${x1} ${y1} A${R_OUT} ${R_OUT} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${R_IN} ${R_IN} 0 0 0 ${x4} ${y4} Z`
}

const pct = (v: number, of: number) => `${(v / of) * 100}%`

const CSS = `
  .dm-reveal{opacity:0;transform:translateY(22px);transition:opacity .95s cubic-bezier(.16,1,.3,1),transform .95s cubic-bezier(.16,1,.3,1)}
  .dm-reveal[data-v]{opacity:1;transform:none}
  .dm-wrap{position:relative;max-width:900px;margin:0 auto;container-type:inline-size}
  .dm-seg{cursor:pointer}
  .dm-seg path.dm-arc{transition:fill .35s ease}
  .dm-seg:not(.on):hover path.dm-arc{fill-opacity:.6}
  .dm-seg:focus{outline:none}
  .dm-seg:focus-visible path.dm-arc{stroke:${P.text};stroke-width:1.5}
  .dm-label{cursor:pointer;transition:fill .3s}
  .dm-center{position:absolute;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
  .dm-center h3{font-size:3.8cqw;margin:0;line-height:1.15;font-weight:500}
  .dm-center .dm-line{font-size:2cqw;line-height:1.65;margin:.7em 0 0;max-width:30em;color:${P.text};opacity:.72}
  .dm-center .dm-ex{font-size:1.6cqw;line-height:1.5;margin:0 0 .9em}
  .dm-center .dm-ex small{display:block;font-size:.85em;color:${P.muted};margin-bottom:.15em}
  .dm-below{display:none}
  @keyframes dm-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
  .dm-in{animation:dm-in .45s cubic-bezier(.16,1,.3,1) both}
  @media(max-width:700px){
    .dm-labels,.dm-center{display:none}
    .dm-below{display:block;margin-top:1.5rem;text-align:center}
  }
  @media (prefers-reduced-motion: reduce){.dm-reveal{opacity:1;transform:none;transition:none}.dm-in{animation:none}.dm-seg path.dm-arc{transition:none}}
`

export default function DomainsSection({ asPage = false }: { asPage?: boolean }) {
  const [active, setActive] = useState(0)
  const [tip, setTip] = useState<TipKey | null>(null)
  const [narrow, setNarrow] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Fade in when scrolled into view
  useEffect(() => {
    const el = ref.current; if (!el) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.setAttribute('data-v', '1'); obs.disconnect() } }, { threshold: 0.12 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  // On phones the text moves under the ring, so crop the ring's empty margin
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 700px)')
    const on = () => setNarrow(mq.matches)
    on(); mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const d = DOMAINS[active]
  const step = 360 / DOMAINS.length
  const text = (
    <>
      <h3 style={{ ...serif, color: d.color }}>{d.name}</h3>
      <p className="dm-line">{d.line}</p>
    </>
  )

  return (
    <section id="np-domains" className="np-grain" style={{ background: P.bg, padding: asPage ? '8.5rem 1.5rem 3rem' : '7rem 1.5rem 7rem' }}>
      <style>{CSS}</style>
      <div ref={ref} className="dm-reveal" style={{ maxWidth: 1140, margin: '0 auto' }}>

        <div style={{ maxWidth: 640, margin: '0 auto 1rem', textAlign: 'center' }}>
          {asPage
            ? <h1 style={{ ...serif, margin: 0, fontSize: 'clamp(38px, 5.4vw, 62px)', fontWeight: 400, lineHeight: 1.08, color: P.text, letterSpacing: '-0.018em' }}>
            Integration isn&apos;t <em>one size fits all.</em>
          </h1>
            : <h2 style={{ ...serif, margin: 0, fontSize: 'clamp(34px, 4.2vw, 52px)', fontWeight: 400, lineHeight: 1.08, color: P.text, letterSpacing: '-0.018em' }}>
            Integration isn&apos;t <em>one size fits all.</em>
          </h2>}
          <p style={{ fontSize: '0.95rem', color: P.text, opacity: 0.72, lineHeight: 1.85, margin: '1.25rem 0 0' }}>
            We&apos;ve broken it down into 6 easy-to-follow domains. Every week in our community focuses on one of them, though they&apos;re all connected.
          </p>
          <p style={{ ...serif, fontStyle: 'italic', fontSize: 'clamp(17px, 1.5vw, 20px)', color: P.rust, lineHeight: 1.6, margin: '1.25rem auto 0', maxWidth: 560 }}>
            Every Monday, we drop that week&apos;s <Term k="theme" open={tip} set={setTip}>theme</Term> and a <Term k="journal" open={tip} set={setTip}>journal prompt</Term>. On Thursday, we drop a <Term k="experiment" open={tip} set={setTip}>life experiment</Term>: something tangible to try and take into your life.
          </p>
          {tip && (
            <div key={tip} className="dm-in" role="region" aria-label={TIPS[tip].label} style={{
              margin: '1.25rem auto 0', maxWidth: 520, textAlign: 'left', background: P.light,
              border: `1px solid ${P.div}`, borderRadius: 12, padding: '1.1rem 1.3rem', boxShadow: '0 10px 28px rgba(40,27,13,0.08)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '1rem' }}>
                <p style={{ margin: 0, fontSize: '0.78rem', color: P.muted }}>
                  {TIPS[tip].label} <span style={{ margin: '0 0.35em' }}>·</span>
                  <span style={{ color: '#B85030' }}>from a Relationships week</span>
                </p>
                <button onClick={() => setTip(null)} aria-label="Close" style={{ background: 'none', border: 0, cursor: 'pointer', color: P.muted, fontSize: 18, lineHeight: 1, padding: 4 }}>×</button>
              </div>
              <p style={{ margin: '0.35rem 0 0', fontSize: '0.92rem', color: P.text, opacity: 0.8, lineHeight: 1.7 }}>{TIPS[tip].what}</p>
              <p style={{ ...serif, fontStyle: 'italic', margin: '0.8rem 0 0', fontSize: '1rem', color: P.text, lineHeight: 1.6, borderLeft: `2px solid ${P.rust}`, paddingLeft: '0.9rem' }}>{TIPS[tip].example}</p>
            </div>
          )}
        </div>

        <div className="dm-wrap">
          <svg
            viewBox={narrow ? `${C - R_OUT - 8} ${CY - R_OUT - 8} ${2 * R_OUT + 16} ${2 * R_OUT + 16}` : `0 0 ${W} ${H}`}
            width="100%" role="group" aria-label="The six areas of integration" style={{ display: 'block' }}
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
                  <svg x={ix - ICON / 2} y={iy - ICON / 2} width={ICON} height={ICON} viewBox="0 0 24 24"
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
                  <text key={dm.name} className="dm-label" x={x} y={y + 7} textAnchor={anchor} onClick={() => setActive(i)}
                    style={{ ...serif, fontSize: 22, fill: i === active ? dm.color : P.muted }}>
                    {dm.name}
                  </text>
                )
              })}
            </g>
          </svg>

          {/* The open area, explained inside the ring */}
          <div key={d.name} className="dm-center dm-in" aria-live="polite" style={{
            left: pct(C - INNER, W), width: pct(2 * INNER, W),
            top: pct(CY - INNER, H), height: pct(2 * INNER, H),
          }}>
            {text}
          </div>
        </div>

        {/* Phones: the same text under the ring */}
        <div key={`b-${d.name}`} className="dm-below dm-in">
          <h3 style={{ ...serif, fontSize: 26, fontWeight: 500, color: d.color, margin: 0 }}>{d.name}</h3>
          <p style={{ fontSize: '0.95rem', color: P.text, opacity: 0.72, lineHeight: 1.7, margin: '0.5rem auto 0', maxWidth: 420 }}>{d.line}</p>
        </div>
      </div>
    </section>
  )
}
