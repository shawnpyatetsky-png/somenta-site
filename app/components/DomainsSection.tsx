'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { P, serif, photoGrade } from '@/lib/theme'

// The six areas the weekly themes rotate through.
// Examples are reworded from real past Weekly Themes posts.
const DOMAINS: { name: string; line: string; theme: string; experiment?: string; photo: string; pos?: string }[] = [
  {
    name: 'Mind',
    line: 'The thoughts you keep having, and where they come from.',
    theme: 'Notice one thought that keeps coming back, and let it be there without trying to fix it.',
    photo: '/assets/journal1.jpg', pos: 'center 60%',
  },
  {
    name: 'Body',
    line: 'Where you carry things, and what helps them move.',
    theme: 'Notice where you hold tension during the day: your jaw, your shoulders, your belly.',
    experiment: 'Move for 10 minutes breathing only through your nose.',
    photo: '/assets/girls_cozy_2.jpg', pos: '60% center',
  },
  {
    name: 'Spirit',
    line: 'What feels meaningful, and the quiet moments where you notice it.',
    theme: 'Do one everyday chore in complete silence. No phone, no music.',
    experiment: 'Spend a few minutes doing something only because you enjoy it.',
    photo: '/assets/guy_practice.jpg', pos: 'center 35%',
  },
  {
    name: 'Lifestyle',
    line: 'Your habits, your routines and the spaces you live in.',
    theme: "Find one object in your home that hasn't moved in years. Why is it still there?",
    experiment: 'Change one thing in a room you spend a lot of time in.',
    photo: '/assets/journal_coffee.jpg',
  },
  {
    name: 'Relationships',
    line: 'The people in your life, and the version of you each one gets.',
    theme: 'Notice the memories that come up on their own, and what you feel in your body when they do.',
    experiment: "Reach out to one person you've drifted away from.",
    photo: '/assets/breathwork_park_test.jpg', pos: 'center 70%',
  },
  {
    name: 'Nature',
    line: "Getting outside and paying attention to what's already there.",
    theme: 'Watch the sunset for 5 minutes, with nothing else to do.',
    experiment: 'Catch the sunrise, then notice how it felt different from the sunset.',
    photo: '/assets/nature_card.jpg',
  },
]

// Line icons drawn in the same style as the "For anyone who came home changed" list
const svg = (children: ReactNode) => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)
const ICONS: Record<string, ReactNode> = {
  Mind: svg(<>
    <circle cx="12" cy="12" r="3" />
    <circle cx="12" cy="12" r="6" strokeOpacity="0.5" />
    <circle cx="12" cy="12" r="9" strokeOpacity="0.22" />
  </>),
  Body: svg(<>
    <path d="M2.5 12h4l2-4.5 3 9 2.5-6 1.5 1.5h6" />
  </>),
  Spirit: svg(<>
    <path d="M12 3c3 4 5 6.5 5 10a5 5 0 0 1-10 0c0-3.5 2-6 5-10Z" />
    <path d="M12 11c1.2 1.6 2 2.7 2 4a2 2 0 0 1-4 0c0-1.3.8-2.4 2-4Z" strokeOpacity="0.45" />
  </>),
  Lifestyle: svg(<>
    <path d="M4 11 12 4l8 7" />
    <path d="M6 9.5V20h12V9.5" />
    <path d="M10 20v-5h4v5" strokeOpacity="0.45" />
  </>),
  Relationships: svg(<>
    <circle cx="9" cy="12" r="5" />
    <circle cx="15" cy="12" r="5" strokeOpacity="0.5" />
  </>),
  Nature: svg(<>
    <path d="M5 19C5 10 11 5 19 5c0 8-5 14-14 14Z" />
    <path d="M5 19 14 10" strokeOpacity="0.45" />
  </>),
}

const CSS = `
  .dm-reveal{opacity:0;transform:translateY(22px);transition:opacity .95s cubic-bezier(.16,1,.3,1),transform .95s cubic-bezier(.16,1,.3,1)}
  .dm-reveal[data-v]{opacity:1;transform:none}
  .dm-row{width:100%;background:none;border:0;cursor:pointer;text-align:left;font:inherit;color:inherit;
    display:grid;grid-template-columns:auto 1fr auto;gap:1.5rem;align-items:start;padding:1.6rem 0.5rem}
  .dm-row:focus-visible{outline:2px solid ${P.rust};outline-offset:2px;border-radius:4px}
  .dm-plus{font-size:20px;line-height:1;color:${P.muted};transition:transform .35s cubic-bezier(.16,1,.3,1);padding-top:4px}
  .dm-open .dm-plus{transform:rotate(45deg)}
  .dm-body{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s cubic-bezier(.16,1,.3,1)}
  .dm-open .dm-body{grid-template-rows:1fr}
  .dm-photo img{transition:opacity .6s ease}
  @media(max-width:860px){
    .dm-grid{grid-template-columns:1fr!important;gap:2.5rem!important}
    .dm-photo-wrap{display:none}
  }
  @media (prefers-reduced-motion: reduce){.dm-reveal{opacity:1;transform:none;transition:none}.dm-body,.dm-plus,.dm-photo img{transition:none}}
`

export default function DomainsSection() {
  const [open, setOpen] = useState(0)
  const ref = useRef<HTMLDivElement>(null)

  // Fade in when scrolled into view
  useEffect(() => {
    const el = ref.current; if (!el) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.setAttribute('data-v', '1'); obs.disconnect() } }, { threshold: 0.12 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <section id="np-domains" className="np-grain" style={{ background: P.bg, padding: '7rem 3rem 8rem' }}>
      <style>{CSS}</style>
      <div ref={ref} className="dm-reveal" style={{ maxWidth: 1140, margin: '0 auto' }}>
        <div className="dm-grid" style={{ display: 'grid', gridTemplateColumns: '7fr 5fr', gap: '5rem', alignItems: 'start' }}>

          {/* Left: heading + list */}
          <div>
            <h2 style={{ ...serif, margin: 0, fontSize: 'clamp(34px, 4.2vw, 52px)', fontWeight: 400, lineHeight: 1.08, color: P.text, letterSpacing: '-0.018em', maxWidth: '15ch' }}>
              Six parts of your life, <em>one week at a time.</em>
            </h2>
            <p style={{ fontSize: '0.95rem', color: P.text, opacity: 0.72, lineHeight: 1.85, margin: '1.5rem 0 2.5rem', maxWidth: '54ch' }}>
              Each week focuses on one part of your life. Monday brings a theme and a journal prompt, Thursday a life experiment to try. After all six, it starts again with new ones.
            </p>

            <div style={{ borderTop: `1px solid ${P.div}` }}>
              {DOMAINS.map((d, i) => {
                const isOpen = open === i
                return (
                  <div key={d.name} className={isOpen ? 'dm-open' : ''} style={{ borderBottom: `1px solid ${P.div}` }}>
                    <button className="dm-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)}>
                      <span style={{ color: P.rust, paddingTop: 2 }}>{ICONS[d.name]}</span>
                      <span>
                        <span style={{ ...serif, display: 'block', fontSize: 'clamp(18px, 1.5vw, 22px)', fontWeight: 500, color: P.text, lineHeight: 1.25, marginBottom: '0.35rem' }}>
                          {d.name}
                        </span>
                        <span style={{ display: 'block', fontSize: '0.9rem', color: P.text, opacity: 0.72, lineHeight: 1.7 }}>
                          {d.line}
                        </span>
                      </span>
                      <span className="dm-plus" aria-hidden="true">+</span>
                    </button>
                    <div className="dm-body">
                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ padding: '0 0.5rem 1.75rem calc(34px + 2rem)' }}>
                          <Example label="A past theme" text={d.theme} />
                          {d.experiment && <Example label="A past life experiment" text={d.experiment} />}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right: mounted print that changes with the open area */}
          <div className="dm-photo-wrap" style={{ position: 'sticky', top: 110 }}>
            <div style={{ background: P.light, border: `1px solid ${P.div}`, borderRadius: 12, padding: 10, boxShadow: '0 12px 32px rgba(40,27,13,0.10)' }}>
              <div className="dm-photo" style={{ position: 'relative', borderRadius: 6, overflow: 'hidden', aspectRatio: '4/5' }}>
                {DOMAINS.map((d, i) => (
                  <Image
                    key={d.name}
                    src={d.photo}
                    alt="" aria-hidden="true"
                    fill sizes="(max-width: 860px) 100vw, 38vw"
                    style={{ objectFit: 'cover', objectPosition: d.pos ?? 'center', filter: photoGrade, opacity: (open === -1 ? 0 : open) === i ? 1 : 0 }}
                  />
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

function Example({ label, text }: { label: string; text: string }) {
  return (
    <p style={{ margin: '0 0 0.9rem', lineHeight: 1.65 }}>
      <span style={{ display: 'block', fontSize: '0.78rem', color: P.muted, marginBottom: '0.2rem' }}>{label}</span>
      <span style={{ ...serif, fontStyle: 'italic', fontSize: '1.02rem', color: P.text }}>{text}</span>
    </p>
  )
}
