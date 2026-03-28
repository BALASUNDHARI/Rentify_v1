import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  MailCheck,
  Search,
  Shield,
  UserCheck,
  Users,
} from 'lucide-react'

const steps = [
  {
    step: '01',
    icon: MailCheck,
    title: 'Create account',
    copy: 'Students join with approved campus domains instead of open public access.',
    color: 'rgba(99,102,241,0.14)',
    iconColor: '#a5b4fc',
  },
  {
    step: '02',
    icon: CheckCircle2,
    title: 'Verify OTP',
    copy: 'OTP confirms inbox ownership before the profile enters the trusted queue.',
    color: 'rgba(34,211,238,0.12)',
    iconColor: '#67e8f9',
  },
  {
    step: '03',
    icon: ClipboardCheck,
    title: 'Admin approval',
    copy: 'Campus admins review the verified profile before rentals unlock.',
    color: 'rgba(168,85,247,0.13)',
    iconColor: '#d8b4fe',
  },
  {
    step: '04',
    icon: UserCheck,
    title: 'Request rentals',
    copy: 'Only approved users move into the protected booking and request flow.',
    color: 'rgba(16,185,129,0.13)',
    iconColor: '#6ee7b7',
  },
]

const roleCards = [
  {
    title: 'Student experience',
    copy: 'Clean onboarding, OTP verification, approval tracking, and protected rental access in one guided flow.',
    icon: Users,
    color: 'rgba(99,102,241,0.14)',
    iconColor: '#a5b4fc',
    cta: 'Start as student',
    to: '/signup',
  },
  {
    title: 'Admin control desk',
    copy: 'A dedicated queue for campus review, decision notes, and approval management before trust is granted.',
    icon: Building2,
    color: 'rgba(34,211,238,0.12)',
    iconColor: '#67e8f9',
    cta: 'Open admin login',
    to: '/login',
  },
]

const flowItems = [
  ['Signup', 'Campus domain validation and account creation'],
  ['OTP', 'Email ownership proof within a timed window'],
  ['Approval', 'Manual admin gate for trust and safety'],
  ['Access', 'Protected request flow only after approval'],
]

const summaryItems = [
  ['Allowed domains', 'Campus-only'],
  ['OTP validity', '5 minutes'],
  ['Approval mode', 'Admin reviewed'],
]

export default function LandingPage() {
  return (
    <div className="app-shell" style={{ background: 'var(--bg)' }}>
      {/* ─── NAVBAR ─── */}
      <div className="page-wrap">
        <nav className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="brand-badge">
              <span className="brand-font" style={{ fontSize: '0.9rem', fontWeight: 900, color: '#fff' }}>R</span>
            </div>
            <div>
              <p className="brand-font" style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fff', lineHeight: 1 }}>
                Rent<span className="glow-text">ify</span>
              </p>
              <p className="eyebrow" style={{ marginTop: '2px', fontSize: '0.6rem' }}>Campus Rental Hub</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Link to="/login" className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', fontWeight: 600 }}>
              Sign in
            </Link>
            <Link to="/signup" className="btn-primary" style={{ padding: '0.5rem 1.125rem', fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>
              Join campus
            </Link>
          </div>
        </nav>
      </div>

      <main style={{ flex: 1, paddingBottom: '5rem' }}>
        {/* ─── HERO ─── */}
        <div className="page-wrap" style={{ paddingTop: '2rem' }}>
          <section className="hero-panel hero-grid fade-in-up-1" style={{ padding: '2rem 1.5rem' }}>
            {/* Left: copy */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <p className="eyebrow" style={{ color: '#a5b4fc' }}>Trusted campus renting</p>
              <h1 className="hero-title" style={{ marginTop: '1.25rem', color: '#fff' }}>
                Verified users.
                <br />
                <span className="glow-text">Real admin control.</span>
              </h1>
              <p className="body-copy" style={{ marginTop: '1.5rem', maxWidth: '520px' }}>
                Rentify turns a campus rental idea into a trust-first product. Students verify with OTP, admins approve access, and protected requests unlock only after the profile is trusted.
              </p>

              <div style={{ marginTop: '1.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.625rem' }}>
                {['Campus email validation', 'OTP verification', 'Admin review queue', 'Protected rental access'].map(label => (
                  <span key={label} className="chip">{label}</span>
                ))}
              </div>

              <div style={{ marginTop: '2rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <Link to="/signup" className="btn-primary" style={{ padding: '0.875rem 1.75rem', fontSize: '0.9rem', fontWeight: 600, color: '#fff' }}>
                  Start as student
                  <ArrowRight size={16} />
                </Link>
                <Link to="/login" className="btn-secondary" style={{ padding: '0.875rem 1.75rem', fontSize: '0.9rem', fontWeight: 600 }}>
                  Admin or user login
                </Link>
              </div>
            </div>

            {/* Right: system flow card */}
            <div className="dashboard-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '1.25rem', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <div>
                  <p className="eyebrow" style={{ color: '#22d3ee' }}>System flow</p>
                  <h2 className="brand-font" style={{ marginTop: '0.75rem', fontSize: '1.6rem', fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
                    Campus-verified<br />rental access
                  </h2>
                </div>
                <span style={{ display: 'inline-block', alignSelf: 'flex-start', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.22)', borderRadius: '16px', padding: '0.4rem 0.9rem', fontSize: '0.8rem', fontWeight: 600, color: '#6ee7b7' }}>
                  Secure by design
                </span>
              </div>

              <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {flowItems.map(([title, copy], i) => (
                  <div key={title} className="info-card" style={{ display: 'grid', gridTemplateColumns: '44px 1fr', gap: '0.75rem', alignItems: 'start', padding: '0.875rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 44, height: 44, borderRadius: '14px', background: 'rgba(99,102,241,0.14)', color: '#a5b4fc', flexShrink: 0 }}>
                      <BadgeCheck size={18} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#22d3ee' }}>0{i + 1}</span>
                        <p style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff' }}>{title}</p>
                      </div>
                      <p className="body-copy-muted" style={{ marginTop: '2px', fontSize: '0.8rem' }}>{copy}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.625rem' }}>
                {summaryItems.map(([label, value]) => (
                  <div key={label} className="metric-tile" style={{ padding: '0.75rem' }}>
                    <p className="eyebrow" style={{ fontSize: '0.6rem', color: 'var(--subtle)' }}>{label}</p>
                    <p style={{ marginTop: '0.5rem', fontSize: '0.82rem', fontWeight: 600, color: '#fff' }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* ─── HOW IT WORKS ─── */}
        <div className="page-wrap" style={{ paddingTop: '3.5rem' }}>
          <section className="feature-panel fade-in-up-2" style={{ padding: '2.5rem 1.5rem' }}>
            <div style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center' }}>
              <p className="eyebrow" style={{ color: '#d946ef' }}>How it works</p>
              <h2 className="section-title" style={{ marginTop: '1rem', color: '#fff' }}>
                One trust flow for <span className="glow-text">students and admins</span>
              </h2>
              <p className="body-copy-muted" style={{ marginTop: '0.875rem', maxWidth: '540px', margin: '0.875rem auto 0' }}>
                Every screen supports a clear verification and approval story — not just a landing page mockup.
              </p>
            </div>

            <div style={{ marginTop: '2.5rem', display: 'grid', gap: '1.125rem', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
              {steps.map(({ step, icon: Icon, title, copy, color, iconColor }) => (
                <article key={title} className="glass-card" style={{ display: 'flex', flexDirection: 'column', padding: '1.5rem', borderRadius: '28px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 52, height: 52, borderRadius: '18px', background: color, color: iconColor }}>
                      <Icon size={22} />
                    </div>
                    <span className="eyebrow" style={{ fontSize: '0.62rem', color: iconColor }}>{step}</span>
                  </div>
                  <h3 className="brand-font" style={{ marginTop: '1.25rem', fontSize: '1.2rem', fontWeight: 700, color: '#fff' }}>{title}</h3>
                  <p className="body-copy-muted" style={{ marginTop: '0.625rem', flex: 1, fontSize: '0.875rem' }}>{copy}</p>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* ─── ROLE CARDS ─── */}
        <div className="page-wrap" style={{ paddingTop: '3rem' }}>
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            {roleCards.map(({ title, copy, icon: Icon, cta, to, color, iconColor }) => (
              <article key={title} className="auth-panel fade-in-up-3" style={{ display: 'flex', flexDirection: 'column', padding: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, borderRadius: '20px', background: color, color: iconColor }}>
                  <Icon size={24} />
                </div>
                <h3 className="brand-font" style={{ marginTop: '1.5rem', fontSize: '1.7rem', fontWeight: 900, color: '#fff' }}>{title}</h3>
                <p className="body-copy-muted" style={{ marginTop: '0.875rem', maxWidth: '560px' }}>{copy}</p>
                <Link to={to} className="btn-primary" style={{ marginTop: '1.75rem', alignSelf: 'flex-start', padding: '0.75rem 1.5rem', fontSize: '0.875rem', fontWeight: 600, color: '#fff' }}>
                  {cta}
                  <ArrowRight size={15} />
                </Link>
              </article>
            ))}
          </div>
        </div>

        {/* ─── CTA BANNER ─── */}
        <div className="page-wrap" style={{ paddingTop: '3rem' }}>
          <section className="shine-effect fade-in-up-4" style={{ borderRadius: '36px', border: '1px solid rgba(99,102,241,0.22)', background: 'linear-gradient(135deg,rgba(79,70,229,0.22),rgba(124,58,237,0.18),rgba(8,145,178,0.14))', padding: '2.5rem 2rem', overflow: 'hidden' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.75rem' }}>
              <div style={{ maxWidth: '560px' }}>
                <p className="eyebrow" style={{ color: '#fbbf24' }}>Built for trust</p>
                <h2 className="section-title" style={{ marginTop: '1rem', color: '#fff', maxWidth: '14ch' }}>
                  Move from UI demo to a campus-ready product.
                </h2>
                <p className="body-copy" style={{ marginTop: '1rem', maxWidth: '480px', color: '#cbd5e1' }}>
                  Rentify now has protected entry points, cleaner onboarding, explicit trust gates, and a real admin-side review experience.
                </p>
              </div>
              <Link to="/signup" className="btn-primary" style={{ padding: '1rem 2rem', fontSize: '0.9rem', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap' }}>
                Launch verification flow
                <ArrowRight size={16} />
              </Link>
            </div>
          </section>
        </div>

        {/* ─── FOOTER ─── */}
        <div className="page-wrap" style={{ paddingTop: '3rem' }}>
          <footer className="soft-divider" style={{ paddingTop: '1.75rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--subtle)' }}>Rentify campus verification system — student and admin experiences.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', fontSize: '0.85rem', color: 'var(--muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
                <Shield size={14} style={{ color: '#a5b4fc' }} /> Trust-first onboarding
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
                <Search size={14} style={{ color: '#a5b4fc' }} /> Protected access control
              </span>
            </div>
          </footer>
        </div>
      </main>
    </div>
  )
}
