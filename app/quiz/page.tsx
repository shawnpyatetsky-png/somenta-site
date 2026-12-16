'use client'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { P, serif, bodyText, photoGrade } from '@/lib/theme'
import { CURRENT_CIRCLES, BACKUP_CIRCLES, formatForViewer, zoneName } from '@/lib/circles'

// ── Links shown on the last screen ────────────────────────────────────────────
// Where "Join the community" sends people (same link the old quiz flow ended on)
const CIRCLE_URL = 'https://community.joinsomenta.com/checkout/founding-membership'
// Booking link for a call — swap in the shared calendar link once it exists
const CALL_URL = 'https://calendly.com/jake-joinsomenta/30min'

// ── Questions ─────────────────────────────────────────────────────────────────
const TIME_SINCE = [
  'Within the last 3 months',
  '3 to 12 months ago',
  '1 to 2 years ago',
  'More than 2 years ago',
]

const LOOKING_FOR = [
  'Reconnecting with how I felt during my retreat or ceremony',
  'Community and connection with people who understand my journey',
  'Support integrating my experiences and continuing to grow',
  'Guidance from experienced facilitators',
  'Structure and shared practices to stay consistent',
]

const PEOPLE = [
  'Not really',
  "A few people, but they don't fully understand",
  'Yes, I have people who understand',
]

const HEARD_FROM = [
  'Facebook',
  'Reddit',
  'Google / search',
  'Friend or word of mouth',
  'Retreat center / facilitator / partner',
  'Other',
]

const NONE = 'none'
const TOTAL_STEPS = 7

// Screen number → progress step (null = no step label)
const STEP_FOR_SCREEN: Record<number, number | null> = {
  0: null, 1: 1, 2: 2, 3: 3, 4: null, 5: 4, 6: null, 7: 5, 8: 6, 9: 7, 10: null,
}
const SCREEN_NAMES: Record<number, string> = {
  0: 'welcome', 1: 'name', 2: 'time_since', 3: 'looking_for', 4: 'looking_for_seen', 5: 'people',
  6: 'people_seen', 7: 'heard_from', 8: 'circle_times', 9: 'contact', 10: 'done',
}

// Rust emphasis — the one phrase a skimmer's eye lands on
const Hi = ({ children }: { children: React.ReactNode }) => (
  <em style={{ ...serif, fontStyle: 'italic', color: P.rust, fontWeight: 500 }}>{children}</em>
)

// Real member quotes (from the original quiz)
const QUOTE_ROUTINE = { quote: '"I feel like I\'m falling right back into my standard route as a result of not having [support]... It\'s almost as if I\'m trapped in a world that I don\'t want to live in, but I\'m in."', attribution: '— Damon, 52 · Plant Medicine Retreat' }
const QUOTE_ANGER = { quote: '"I came back with a ton of anger... there\'s this sense of healing and this sense of anger that I don\'t have anywhere to put at all. It makes integration for me very clouded."', attribution: '— Damon, 52 · Plant Medicine Retreat' }
const QUOTE_UNDERSTAND = { quote: '"There are things in life that people just don\'t understand. You can\'t explain this to people and you can talk to people about it to an extent, but they don\'t really get it."', attribution: '— Steve, 45 · Plant Medicine Retreat' }

// Shown after "What are you most looking for?" — keyed by their first pick
const LOOKING_SEEN: Record<string, { heading: string; body: React.ReactNode; quote?: { quote: string; attribution: string } }> = {
  [LOOKING_FOR[0]]: {
    heading: "That feeling doesn't have to stay at the retreat.",
    body: <>For most people it starts to fade once regular life picks back up. A weekly rhythm with people who&rsquo;ve been there is how you <Hi>keep finding your way back to it</Hi>.</>,
    quote: QUOTE_ROUTINE,
  },
  [LOOKING_FOR[1]]: {
    heading: "It's hard to explain this to people who haven't been there.",
    body: <>You shouldn&rsquo;t have to translate it every time. In a circle, the people listening <Hi>already get it</Hi>.</>,
    quote: QUOTE_UNDERSTAND,
  },
  [LOOKING_FOR[2]]: {
    heading: "What came up doesn't always settle on its own.",
    body: <>Some of it is beautiful and some of it is heavy. Integration goes better when you have <Hi>somewhere to put it</Hi>, every week, with the same people.</>,
    quote: QUOTE_ANGER,
  },
  [LOOKING_FOR[3]]: {
    heading: "You don't have to figure this out alone.",
    body: <>Our coaches are experienced plant medicine facilitators, and you can <Hi>ask them questions directly</Hi>, in circles or one on one.</>,
  },
  [LOOKING_FOR[4]]: {
    heading: 'Willpower alone rarely beats old routines.',
    body: <>A simple weekly rhythm, shared with other people, is what <Hi>keeps the practices going</Hi> when motivation dips.</>,
    quote: QUOTE_ROUTINE,
  },
}

// Shown after "Do you have people you can talk to?"
const PEOPLE_SEEN: Record<string, { heading: string; body1: string; body2: React.ReactNode }> = {
  [PEOPLE[0]]: {
    heading: "You don't have to do this alone.",
    body1: "Going through something this big by yourself can feel isolating, like you're speaking a language no one around you knows.",
    body2: <>There&rsquo;s real relief the first time you share it and someone says, <Hi>&ldquo;I know exactly what you mean.&rdquo;</Hi> That&rsquo;s what our circles are for.</>,
  },
  [PEOPLE[1]]: {
    heading: "People who care about you can still miss what you're going through.",
    body1: "It's tiring to keep explaining, filtering, or translating what's shifted inside you.",
    body2: <>Circles are a place to say it unfiltered, to people who <Hi>understand right away</Hi>.</>,
  },
  [PEOPLE[2]]: {
    heading: "That's a real foundation.",
    body1: 'Having people who understand you is rarer than it should be.',
    body2: <>Circles add a steady weekly rhythm, and <Hi>more people who get it</Hi>.</>,
  },
}

// ── CSS ───────────────────────────────────────────────────────────────────────
const CSS = `
  @keyframes sv-in{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
  .sv-in{animation:sv-in .52s cubic-bezier(.16,1,.3,1) both}

  .sv-opt{
    display:flex;align-items:flex-start;gap:1rem;
    padding:1.05rem 1.25rem;border-radius:12px;
    border:1.5px solid ${P.div};background:${P.light};
    cursor:pointer;width:100%;text-align:left;
    transition:border-color .18s,background .18s,box-shadow .18s;
  }
  .sv-opt:hover{border-color:rgba(45,90,64,0.45);background:#FAF6F0;box-shadow:0 2px 12px rgba(40,27,13,0.06)}
  .sv-opt.selected{border-color:${P.green};background:rgba(45,90,64,0.05);box-shadow:0 0 0 1px ${P.green}}

  .sv-mark{
    width:18px;height:18px;flex-shrink:0;margin-top:2px;
    border:1.5px solid ${P.div};background:${P.light};
    display:flex;align-items:center;justify-content:center;
    transition:border-color .18s,background .18s;
  }
  .sv-mark.radio{border-radius:50%}
  .sv-mark.check{border-radius:5px}
  .sv-opt.selected .sv-mark{border-color:${P.green};background:${P.green}}
  .sv-dot{width:7px;height:7px;border-radius:50%;background:${P.light}}

  .sv-btn{
    background:${P.accent};color:${P.light};border:none;border-radius:100px;
    padding:16px 36px;font-size:15px;font-weight:600;cursor:pointer;
    letter-spacing:.01em;transition:background .2s,transform .18s,box-shadow .2s;
    font-family:var(--font-inter),-apple-system,sans-serif;text-decoration:none;display:inline-block;
  }
  .sv-btn:hover:not(:disabled){background:#B06A30;transform:translateY(-2px);box-shadow:0 6px 22px rgba(200,120,64,.28)}
  .sv-btn:disabled{opacity:.38;cursor:not-allowed;transform:none;box-shadow:none}

  .sv-back{background:none;border:none;color:${P.muted};font-size:14px;cursor:pointer;padding:8px 4px;
    font-family:var(--font-inter),-apple-system,sans-serif}
  .sv-back:hover{color:${P.text}}

  .sv-input{
    width:100%;padding:14px 18px;border-radius:10px;
    border:1.5px solid ${P.div};background:${P.light};
    font-size:16px;color:${P.text};outline:none;
    font-family:var(--font-inter),-apple-system,sans-serif;
    transition:border-color .2s,box-shadow .2s;box-sizing:border-box;
  }
  .sv-input:focus{border-color:${P.rust};box-shadow:0 0 0 3px rgba(184,80,48,.1)}
  .sv-input::placeholder{color:rgba(107,90,71,.45)}

  .sv-progress{height:2px;background:${P.green};transition:width .5s cubic-bezier(.16,1,.3,1)}

  button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid rgba(184,80,48,.65);outline-offset:3px}

  .sv-grain::after{content:'';position:fixed;inset:0;pointer-events:none;mix-blend-mode:multiply;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.16 0 0 0 0 0.11 0 0 0 0 0.05 0 0 0 0.05 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>");background-size:240px 240px}
`

// ── Pieces ────────────────────────────────────────────────────────────────────
function Option({ label, sub, selected, multi, onSelect }: {
  label: string; sub?: string; selected: boolean; multi?: boolean; onSelect: () => void
}) {
  return (
    <button type="button" className={`sv-opt${selected ? ' selected' : ''}`} onClick={onSelect}>
      <div className={`sv-mark ${multi ? 'check' : 'radio'}`}>
        {selected && (multi
          ? <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.5L5 9L9.5 3.5" stroke={P.light} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          : <div className="sv-dot" />)}
      </div>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ fontSize: '15px', color: P.text, lineHeight: 1.5, fontWeight: selected ? 500 : 400 }}>{label}</span>
        {sub && <span style={{ fontSize: '13px', color: P.muted, lineHeight: 1.4 }}>{sub}</span>}
      </span>
    </button>
  )
}

function Header({ step, question, hint }: { step: number | null; question: string; hint?: string }) {
  return (
    <div style={{ marginBottom: '1.75rem' }}>
      {step && (
        <p style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase', color: P.muted, margin: '0 0 1.1rem' }}>
          Step {step} of {TOTAL_STEPS}
        </p>
      )}
      <h2 style={{ ...serif, margin: 0, fontSize: 'clamp(21px, 3vw, 27px)', fontWeight: 400, lineHeight: 1.25, color: P.text, letterSpacing: '-0.015em' }}>
        {question}
      </h2>
      {hint && <p style={{ fontSize: '14px', color: P.muted, margin: '0.7rem 0 0', lineHeight: 1.55 }}>{hint}</p>}
    </div>
  )
}

function Footer({ onBack, onNext, nextLabel = 'Continue', disabled }: {
  onBack?: () => void; onNext: () => void; nextLabel?: string; disabled?: boolean
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '2rem', gap: '1rem' }}>
      {onBack ? <button type="button" className="sv-back" onClick={onBack}>Back</button> : <span />}
      <button type="button" className="sv-btn" onClick={onNext} disabled={disabled}>{nextLabel}</button>
    </div>
  )
}

const list = (items: React.ReactNode) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>{items}</div>
)

function QuoteCard({ quote, attribution }: { quote: string; attribution: string }) {
  return (
    <div style={{ marginTop: '1.75rem', padding: '1.3rem 1.5rem 1.15rem', background: P.bgWarm, borderRadius: 14, border: `1px solid ${P.div}`, textAlign: 'left' }}>
      <p style={{ ...serif, fontSize: '2rem', color: P.rust, lineHeight: 0.9, margin: '0 0 0.35rem' }}>&ldquo;</p>
      <p style={{ ...serif, fontStyle: 'italic', fontSize: '0.95rem', color: P.text, lineHeight: 1.75, margin: '0 0 0.6rem', opacity: 0.88 }}>{quote.replace(/^"|"$/g, '')}</p>
      <p style={{ fontSize: '11px', color: P.muted, margin: 0, letterSpacing: '0.08em' }}>{attribution}</p>
    </div>
  )
}

function Seen({ name, heading, children }: { name: string; heading: string; children: React.ReactNode }) {
  return (
    <>
      <p style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: P.rust, margin: '0 0 1.1rem' }}>
        We hear you{name ? `, ${name}` : ''}
      </p>
      <h2 style={{ ...serif, margin: '0 0 1rem', fontSize: 'clamp(22px, 3.4vw, 29px)', fontWeight: 400, lineHeight: 1.22, color: P.text, letterSpacing: '-0.015em' }}>
        {heading}
      </h2>
      {children}
    </>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function SurveyPage() {
  const [screen, setScreen] = useState(0)
  const [name, setName] = useState('')
  const [timeSince, setTimeSince] = useState('')
  const [lookingFor, setLookingFor] = useState<string[]>([])
  const [people, setPeople] = useState('')
  const [circleIds, setCircleIds] = useState<string[]>([])   // circle times picked, or [NONE]
  const [circleOther, setCircleOther] = useState('')
  const [heardFrom, setHeardFrom] = useState('')
  const [heardOther, setHeardOther] = useState('')
  const [email, setEmail] = useState('')
  const [otherContact, setOtherContact] = useState('')
  const [anythingElse, setAnythingElse] = useState('')
  const [emailError, setEmailError] = useState('')
  const [sending, setSending] = useState(false)
  const [viewerZone, setViewerZone] = useState('America/Los_Angeles')
  const [src, setSrc] = useState('')

  // Viewer's timezone and traffic source (?src=reddit etc.)
  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (zone) setViewerZone(zone)
    const fromUrl = new URLSearchParams(window.location.search).get('src')
    if (fromUrl) { setSrc(fromUrl); sessionStorage.setItem('somenta_src', fromUrl) }
    else setSrc(sessionStorage.getItem('somenta_src') ?? '')
  }, [])

  // GA4 funnel tracking
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const gtag = (window as any).gtag
    if (typeof gtag === 'function') {
      gtag('event', 'quiz_step_view', { step_number: screen, step_name: SCREEN_NAMES[screen] ?? `screen_${screen}` })
    }
  }, [screen])

  const go = (n: number) => { setScreen(n); window.scrollTo({ top: 0 }) }
  const noneWork = circleIds.includes(NONE)

  // Toggle a time; "none" clears the others and the others clear "none"
  function toggleTime(list: string[], set: (v: string[]) => void, id: string) {
    if (id === NONE) return set(list.includes(NONE) ? [] : [NONE])
    const withoutNone = list.filter(x => x !== NONE)
    set(withoutNone.includes(id) ? withoutNone.filter(x => x !== id) : [...withoutNone, id])
  }

  function toggleLookingFor(item: string) {
    if (lookingFor.includes(item)) setLookingFor(lookingFor.filter(x => x !== item))
    else if (lookingFor.length < 2) setLookingFor([...lookingFor, item])
  }

  async function finish() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError('Please enter a valid email address.')
      return
    }
    setEmailError('')
    setSending(true)
    try {
      await fetch('/api/survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, email, otherContact, timeSince, lookingFor,
          peopleToTalkTo: people,
          circleIds: circleIds.filter(x => x !== NONE),
          circleOther: noneWork ? circleOther : '',
          viewerZone,
          heardFrom: heardFrom === 'Other' ? `Other: ${heardOther}` : heardFrom,
          anythingElse, src,
        }),
      })
    } catch {
      // Never block someone from reaching the community over a network hiccup
    }
    setSending(false)
    go(10)
  }

  const step = STEP_FOR_SCREEN[screen]
  const progress = step ? (step / TOTAL_STEPS) * 100 : screen === 10 ? 100 : 0
  const zone = zoneName(viewerZone)
  const first = name.trim()

  function renderScreen() {
    switch (screen) {
      // ── Welcome ─────────────────────────────────────────────────────────────
      case 0: return (
        <div className="sv-in" style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: P.rust, margin: '0 0 1.25rem' }}>
            Free for your first 2 weeks
          </p>
          <h1 style={{ ...serif, margin: '0 0 1rem', fontSize: 'clamp(30px, 5vw, 44px)', fontWeight: 400, lineHeight: 1.1, color: P.text, letterSpacing: '-0.02em' }}>
            Find people who understand.
          </h1>
          <p style={{ fontSize: '16px', color: bodyText, lineHeight: 1.7, margin: '0 auto 2.25rem', maxWidth: '34ch' }}>
            A few quick questions to get you into the community.
          </p>
          <button type="button" className="sv-btn" onClick={() => go(1)}>Get started</button>
          <p style={{ fontSize: '13px', color: P.muted, margin: '1rem 0 0' }}>Takes about 2 minutes.</p>
        </div>
      )

      // ── Name ────────────────────────────────────────────────────────────────
      case 1: return (
        <form className="sv-in" onSubmit={e => { e.preventDefault(); if (name.trim()) go(2) }}>
          <Header step={step} question="First, what should we call you?" />
          <input className="sv-input" name="given-name" autoComplete="given-name" placeholder="First name"
            value={name} onChange={e => setName(e.target.value)} autoFocus />
          <Footer onBack={() => go(0)} onNext={() => go(2)} disabled={!name.trim()} />
        </form>
      )

      // ── Time since ──────────────────────────────────────────────────────────
      case 2: return (
        <div className="sv-in">
          <Header step={step} question={`Nice to meet you${first ? `, ${first}` : ''}. How long ago was your most recent retreat, ceremony, or plant medicine experience?`} />
          {list(TIME_SINCE.map(o => <Option key={o} label={o} selected={timeSince === o} onSelect={() => setTimeSince(o)} />))}
          <Footer onBack={() => go(1)} onNext={() => go(3)} disabled={!timeSince} />
        </div>
      )

      // ── Looking for ─────────────────────────────────────────────────────────
      case 3: return (
        <div className="sv-in">
          <Header step={step} question="What are you most looking for right now?" hint="Pick up to 2." />
          {list(LOOKING_FOR.map(o => (
            <Option key={o} label={o} multi selected={lookingFor.includes(o)} onSelect={() => toggleLookingFor(o)} />
          )))}
          <Footer onBack={() => go(2)} onNext={() => go(4)} disabled={lookingFor.length === 0} />
        </div>
      )

      // ── Seen: what they're looking for ──────────────────────────────────────
      case 4: {
        const seen = LOOKING_SEEN[lookingFor[0]]
        if (!seen) return null
        return (
          <div className="sv-in">
            <Seen name={first} heading={seen.heading}>
              <p style={{ fontSize: '16px', color: bodyText, lineHeight: 1.75, margin: 0 }}>{seen.body}</p>
              {seen.quote && <QuoteCard {...seen.quote} />}
            </Seen>
            <Footer onBack={() => go(3)} onNext={() => go(5)} />
          </div>
        )
      }

      // ── People to talk to ───────────────────────────────────────────────────
      case 5: return (
        <div className="sv-in">
          <Header step={step} question="Do you have people in your life you can talk openly with about your experience?" />
          {list(PEOPLE.map(o => <Option key={o} label={o} selected={people === o} onSelect={() => setPeople(o)} />))}
          <Footer onBack={() => go(4)} onNext={() => go(6)} disabled={!people} />
        </div>
      )

      // ── Seen: their support ─────────────────────────────────────────────────
      case 6: {
        const seen = PEOPLE_SEEN[people]
        if (!seen) return null
        return (
          <div className="sv-in">
            <Seen name={first} heading={seen.heading}>
              <p style={{ fontSize: '16px', color: bodyText, lineHeight: 1.75, margin: '0 0 0.9rem' }}>{seen.body1}</p>
              <p style={{ fontSize: '16px', color: bodyText, lineHeight: 1.75, margin: 0 }}>{seen.body2}</p>
            </Seen>
            <Footer onBack={() => go(5)} onNext={() => go(7)} />
          </div>
        )
      }

      // ── Heard from ──────────────────────────────────────────────────────────
      case 7: return (
        <div className="sv-in">
          <Header step={step} question="How did you first hear about Somenta?" />
          {list(HEARD_FROM.map(o => <Option key={o} label={o} selected={heardFrom === o} onSelect={() => setHeardFrom(o)} />))}
          {heardFrom === 'Other' && (
            <input className="sv-input" style={{ marginTop: '0.75rem' }} placeholder="Where did you hear about us?"
              value={heardOther} onChange={e => setHeardOther(e.target.value)} autoFocus />
          )}
          <Footer onBack={() => go(6)} onNext={() => go(8)} disabled={!heardFrom} />
        </div>
      )

      // ── Circle times ────────────────────────────────────────────────────────
      case 8: return (
        <div className="sv-in">
          <Header step={step}
            question={`${first ? `${first}, which` : 'Which'} live circle times could you make?`}
            hint="Besides live breathwork and meditation sessions you can drop into through the week, members meet in small live circles: a short practice, then an open share." />
          <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: P.muted, margin: '0 0 0.6rem' }}>
            Circles meeting now · your time ({zone})
          </p>
          {list(CURRENT_CIRCLES.map(s => (
            <Option key={s.id} label={formatForViewer(s, viewerZone)} multi
              selected={circleIds.includes(s.id)} onSelect={() => toggleTime(circleIds, setCircleIds, s.id)} />
          )))}
          <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: P.muted, margin: '1.5rem 0 0.6rem' }}>
            New circles we&rsquo;re planning
          </p>
          {list([
            ...BACKUP_CIRCLES.map(s => (
              <Option key={s.id} label={formatForViewer(s, viewerZone)} multi
                selected={circleIds.includes(s.id)} onSelect={() => toggleTime(circleIds, setCircleIds, s.id)} />
            )),
            <Option key={NONE} label="None of these work. Here's what would." multi
              selected={noneWork} onSelect={() => toggleTime(circleIds, setCircleIds, NONE)} />,
          ])}
          {noneWork && (
            <input className="sv-input" style={{ marginTop: '0.75rem' }} placeholder="e.g. Saturday mornings, or weekday evenings after 7"
              value={circleOther} onChange={e => setCircleOther(e.target.value)} autoFocus />
          )}
          <Footer onBack={() => go(7)} onNext={() => go(9)}
            disabled={circleIds.length === 0 || (noneWork && !circleOther.trim())} />
        </div>
      )

      // ── Contact ─────────────────────────────────────────────────────────────
      case 9: return (
        <form className="sv-in" onSubmit={e => { e.preventDefault(); finish() }}>
          <Header step={step} question={`Last step${first ? `, ${first}` : ''}. Where should we send your invite?`} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <input className="sv-input" type="email" name="email" autoComplete="email" placeholder="Email address"
              value={email} onChange={e => { setEmail(e.target.value); setEmailError('') }} autoFocus />
            {emailError && <p style={{ fontSize: '13px', color: P.rust, margin: 0 }}>{emailError}</p>}
            <input className="sv-input" placeholder="Prefer another way to reach you? (optional)"
              value={otherContact} onChange={e => setOtherContact(e.target.value)} />
            <textarea className="sv-input" rows={3} style={{ resize: 'vertical' }}
              placeholder="Anything else you'd like us to know? (optional)"
              value={anythingElse} onChange={e => setAnythingElse(e.target.value)} />
          </div>
          <Footer onBack={() => go(8)} onNext={finish} nextLabel={sending ? 'Sending...' : 'Finish'} disabled={!email.trim() || sending} />
        </form>
      )

      // ── Done ────────────────────────────────────────────────────────────────
      case 10: {
        // A quote they haven't already seen in the survey
        const shown = LOOKING_SEEN[lookingFor[0]]?.quote
        const closing = shown === QUOTE_UNDERSTAND ? QUOTE_ROUTINE : QUOTE_UNDERSTAND
        return (
          <div className="sv-in" style={{ textAlign: 'center' }}>
            <h1 style={{ ...serif, margin: '0 0 0.75rem', fontSize: 'clamp(28px, 4.5vw, 38px)', fontWeight: 400, lineHeight: 1.15, color: P.text, letterSpacing: '-0.02em' }}>
              You&rsquo;re in{first ? `, ${first}` : ''}.
            </h1>
            <p style={{ fontSize: '16px', color: bodyText, lineHeight: 1.7, margin: '0 auto 1.75rem', maxWidth: '40ch' }}>
              We&rsquo;ll follow up by email about your circle. Until then, come say hi.
            </p>
            <div style={{ border: `2px solid ${P.div}`, borderRadius: 20, overflow: 'hidden', background: P.light, textAlign: 'left' }}>
              <div style={{ position: 'relative', width: '100%', height: 'clamp(150px, 26vw, 200px)' }}>
                <Image src="/assets/meditation_class_indoors.jpg" alt="" aria-hidden="true" fill sizes="560px"
                  style={{ objectFit: 'cover', objectPosition: 'center 14%', filter: photoGrade }} />
                <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(180deg, transparent 55%, #FDFBF6 100%)' }} />
              </div>
              <div style={{ padding: '0.25rem 1.5rem 1.5rem' }}>
                <p style={{ ...serif, fontStyle: 'italic', fontSize: '15px', color: P.text, lineHeight: 1.7, margin: '0 0 0.5rem', opacity: 0.88 }}>
                  {closing.quote}
                </p>
                <p style={{ fontSize: '11px', color: P.muted, margin: '0 0 1.25rem', letterSpacing: '0.08em' }}>{closing.attribution}</p>
                <a href={CIRCLE_URL} className="sv-btn" style={{ width: '100%', textAlign: 'center', boxSizing: 'border-box' }}>Join the community</a>
              </div>
            </div>
            <p style={{ fontSize: '14px', color: P.muted, margin: '1.5rem 0 0' }}>
              Rather talk first?{' '}
              <a href={CALL_URL} target="_blank" rel="noopener noreferrer" style={{ color: P.rust }}>Book a call with us</a>
            </p>
          </div>
        )
      }

      default: return null
    }
  }

  return (
    <div className="sv-grain" style={{ minHeight: '100vh', background: P.bg, color: P.text, fontFamily: 'var(--font-inter), -apple-system, BlinkMacSystemFont, system-ui, sans-serif' }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        height: 64, display: 'flex', alignItems: 'center',
        padding: '0 clamp(20px, 4vw, 48px)',
        background: 'rgba(247,243,236,0.92)', borderBottom: `1px solid ${P.div}`, backdropFilter: 'blur(12px)',
      }}>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '9px', textDecoration: 'none' }}>
          <Image src="/assets/logo-mark-amber.png" alt="Somenta" width={24} height={24} style={{ objectFit: 'contain' }} />
          <span style={{ ...serif, fontSize: '17px', color: P.text, fontWeight: 400 }}>Somenta</span>
        </a>
      </nav>

      <div style={{ position: 'fixed', top: 64, left: 0, right: 0, height: 2, background: P.div, zIndex: 99 }}>
        <div className="sv-progress" style={{ width: `${progress}%` }} />
      </div>

      <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '96px clamp(20px, 4vw, 48px) 64px' }}>
        <div key={screen} style={{ width: '100%', maxWidth: 560 }}>
          {renderScreen()}
        </div>
      </main>
    </div>
  )
}
