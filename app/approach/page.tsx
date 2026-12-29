import { P, serif } from '@/lib/theme'
import DomainsSection from '../components/DomainsSection'

const CSS = `
  .ap-back{color:${P.rust};text-decoration:none;border-bottom:1px solid rgba(184,80,48,.3);transition:border-color .2s}
  .ap-back:hover{border-bottom-color:${P.rust}}
  @media(max-width:640px){.ap-nav{padding:0 1.25rem!important}}
`

// "Our approach" page: the six domains of integration, linked from the homepage menu
export default function ApproachPage() {
  return (
    <div style={{ background: P.bg, minHeight: '100vh', color: P.text, fontFamily: 'var(--font-inter), -apple-system, BlinkMacSystemFont, system-ui, sans-serif' }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <nav className="ap-nav" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 76, display: 'flex', alignItems: 'center', padding: '0 3rem', zIndex: 2 }}>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo-mark-amber.png" alt="Somenta" style={{ height: 26, width: 26, objectFit: 'contain' }} />
          <span style={{ ...serif, fontSize: '18px', color: P.text }}>Somenta</span>
        </a>
      </nav>

      <DomainsSection asPage />

      <p style={{ textAlign: 'center', fontSize: '0.9rem', margin: 0, padding: '0 1.5rem 6rem' }}>
        <a href="/quiz" className="ap-back">Already back from an experience? See what Somenta offers</a>
      </p>
    </div>
  )
}
