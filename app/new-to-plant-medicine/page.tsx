import { P, serif, bodyText } from '@/lib/theme'

// TODO: replace with the real WhatsApp invite link once the group exists
const WHATSAPP_URL = '#'

const POINTS = [
  { title: 'Ask coaches your questions', body: 'Integration coaches are in the group to answer what you are wondering about, big or small.' },
  { title: 'Hear about live events', body: 'Get invites to live events so you can see what Somenta is like and whether it feels right for you.' },
  { title: 'Meet people who have done it', body: 'Talk with people who have been through it and can tell you what it was actually like.' },
]

const CSS = `
  @keyframes pm-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
  .pm-in{animation:pm-in .6s cubic-bezier(.16,1,.3,1) both}
  .pm-btn{
    display:inline-block;background:${P.accent};color:${P.light};text-decoration:none;
    border-radius:100px;padding:17px 40px;font-size:15px;font-weight:600;letter-spacing:.01em;
    transition:background .2s,transform .18s,box-shadow .2s;
  }
  .pm-btn:hover{background:#B06A30;transform:translateY(-2px);box-shadow:0 6px 22px rgba(200,120,64,.28)}
  .pm-back{color:${P.rust};text-decoration:none;border-bottom:1px solid rgba(184,80,48,.3);transition:border-color .2s}
  .pm-back:hover{border-bottom-color:${P.rust}}
  @media(max-width:640px){.pm-wrap{padding:6.5rem 1.4rem 4rem!important}.pm-nav{padding:0 1.25rem!important}}
`

export default function NewToPlantMedicinePage() {
  return (
    <div style={{ background: P.bg, minHeight: '100vh', color: P.text, fontFamily: 'var(--font-inter), -apple-system, BlinkMacSystemFont, system-ui, sans-serif' }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <nav className="pm-nav" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 76, display: 'flex', alignItems: 'center', padding: '0 3rem' }}>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo-mark-amber.png" alt="Somenta" style={{ height: 26, width: 26, objectFit: 'contain' }} />
          <span style={{ ...serif, fontSize: '18px', color: P.text }}>Somenta</span>
        </a>
      </nav>

      <main className="pm-wrap" style={{ maxWidth: 720, margin: '0 auto', padding: '9rem 3rem 6rem' }}>
        <div className="pm-in">
          <p style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase', color: P.muted, margin: '0 0 1.25rem' }}>
            Curious about plant medicine?
          </p>
          <h1 style={{ ...serif, fontSize: 'clamp(38px, 5.4vw, 62px)', fontWeight: 400, lineHeight: 1.06, letterSpacing: '-0.02em', margin: '0 0 1.5rem' }}>
            Ask the people <em>who&rsquo;ve been there.</em>
          </h1>
          <p style={{ fontSize: '1.05rem', color: bodyText, lineHeight: 1.8, margin: '0 0 3rem', maxWidth: '54ch' }}>
            Curious about a ceremony or a retreat, or just trying to understand what it&rsquo;s all about? Our free WhatsApp group is a place to ask real questions before you decide anything.
          </p>
        </div>

        <div className="pm-in" style={{ animationDelay: '.12s', borderTop: `1px solid ${P.div}`, marginBottom: '3.25rem' }}>
          {POINTS.map((pt) => (
            <div key={pt.title} style={{ padding: '1.5rem 0', borderBottom: `1px solid ${P.div}` }}>
              <h2 style={{ ...serif, fontSize: '1.3rem', fontWeight: 500, margin: '0 0 0.4rem', lineHeight: 1.25 }}>{pt.title}</h2>
              <p style={{ fontSize: '0.95rem', color: bodyText, lineHeight: 1.75, margin: 0 }}>{pt.body}</p>
            </div>
          ))}
        </div>

        <div className="pm-in" style={{ animationDelay: '.24s' }}>
          <a href={WHATSAPP_URL} className="pm-btn" target="_blank" rel="noopener noreferrer">
            Join the WhatsApp group
          </a>
          <p style={{ fontSize: '0.85rem', color: P.muted, margin: '1rem 0 0' }}>
            Free to join.
          </p>
          <p style={{ fontSize: '0.8rem', color: P.muted, lineHeight: 1.7, margin: '2.75rem 0 0', maxWidth: '58ch' }}>
            Somenta doesn&rsquo;t provide or sell any substances, and nothing shared in the group is medical advice.
          </p>
          <p style={{ fontSize: '0.9rem', margin: '2rem 0 0' }}>
            <a href="/" className="pm-back">Already back from an experience? See what Somenta offers</a>
          </p>
        </div>
      </main>
    </div>
  )
}
