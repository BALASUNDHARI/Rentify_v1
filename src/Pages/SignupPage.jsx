import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, MailCheck, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const signupSteps = [
  { step: '01', color: 'rgba(99,102,241,0.14)', iconColor: '#a5b4fc', title: 'Register', copy: 'Create a campus profile using an approved institutional email address.' },
  { step: '02', color: 'rgba(34,211,238,0.12)', iconColor: '#67e8f9', title: 'Verify OTP', copy: 'Confirm your inbox before entering the trusted admin review queue.' },
  { step: '03', color: 'rgba(16,185,129,0.13)', iconColor: '#6ee7b7', title: 'Admin review', copy: 'Campus approval unlocks the protected rental request workflow.' },
]

export default function SignupPage() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [devOtp, setDevOtp] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(field) {
    return e => setForm(cur => ({ ...cur, [field]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const data = await register(form)
      setDevOtp(data.devOtp || '')
      navigate('/verify', { state: { email: data.user.email, devOtp: data.devOtp || '' } })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="app-shell" style={{ background: 'var(--bg)' }}>
      <div className="page-wrap" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ paddingTop: '1.75rem' }}>
          <Link to="/" className="eyebrow" style={{ color: '#a5b4fc' }}>← Back to Rentify</Link>
        </div>

        <div className="auth-grid">
          {/* ─── LEFT INFO PANEL ─── */}
          <section className="auth-panel fade-in-up-1" style={{ padding: '2.5rem 2rem' }}>
            <p className="eyebrow" style={{ color: '#d946ef' }}>Campus onboarding</p>
            <h1 className="brand-font" style={{ marginTop: '1rem', fontSize: 'clamp(2rem,4vw,2.8rem)', fontWeight: 900, color: '#fff', lineHeight: 1.08, letterSpacing: '-0.03em', maxWidth: '14ch' }}>
              Create a verified profile before you rent or lend.
            </h1>
            <p className="body-copy" style={{ marginTop: '1.25rem', maxWidth: '480px' }}>
              Signup is intentionally staged. Join with a campus email, verify your inbox, and wait for admin approval before access unlocks.
            </p>

            <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {signupSteps.map(({ step, color, iconColor, title, copy }) => (
                <div key={step} className="info-card" style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1.125rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 42, height: 42, borderRadius: '14px', background: color, color: iconColor, flexShrink: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.95rem' }}>
                    {step}
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>{title}</p>
                    <p className="body-copy-muted" style={{ marginTop: '0.25rem', fontSize: '0.82rem' }}>{copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ─── RIGHT FORM PANEL ─── */}
          <section className="auth-panel fade-in-up-2" style={{ padding: '2.5rem 2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 52, height: 52, borderRadius: '18px', background: 'rgba(217,70,239,0.14)', color: '#f0abfc', flexShrink: 0 }}>
                <MailCheck size={22} />
              </div>
              <div>
                <h2 className="brand-font" style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff', lineHeight: 1 }}>Create account</h2>
                <p className="body-copy-muted" style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>Start the campus verification journey</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
              <label style={{ display: 'block' }}>
                <span className="form-label">Full name</span>
                <div className="form-shell">
                  <input type="text" required value={form.name} onChange={update('name')} className="input-plain" placeholder="Your full name" />
                </div>
              </label>

              <label style={{ display: 'block' }}>
                <span className="form-label">Campus email</span>
                <div className="form-shell">
                  <input type="email" required value={form.email} onChange={update('email')} className="input-plain" placeholder="you@college.edu" />
                </div>
              </label>

              <label style={{ display: 'block' }}>
                <span className="form-label">Password</span>
                <div className="form-shell">
                  <input type="password" required minLength={6} value={form.password} onChange={update('password')} className="input-plain" placeholder="Minimum 6 characters" />
                </div>
              </label>

              {error && (
                <div className="status-banner status-rose" style={{ fontSize: '0.875rem', color: '#fca5a5' }}>{error}</div>
              )}
              {devOtp && (
                <div className="status-banner status-amber" style={{ fontSize: '0.875rem', color: '#fde68a', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <Sparkles size={15} style={{ flexShrink: 0 }} />
                  Dev OTP: <strong>{devOtp}</strong>
                </div>
              )}

              <button type="submit" disabled={submitting} className="btn-primary" style={{ marginTop: '0.5rem', padding: '0.95rem', fontSize: '0.9rem', fontWeight: 700, color: '#fff', width: '100%', opacity: submitting ? 0.7 : 1 }}>
                <span>{submitting ? 'Creating account…' : 'Create account'}</span>
                <ArrowRight size={16} />
              </button>
            </form>

            <div className="info-card" style={{ marginTop: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem' }}>
              <Sparkles size={16} style={{ color: '#a5b4fc', flexShrink: 0 }} />
              <p className="body-copy-muted" style={{ fontSize: '0.82rem' }}>
                After signup, you'll verify your campus inbox via OTP before entering admin review.
              </p>
            </div>

            <p className="body-copy-muted" style={{ marginTop: '1.25rem', fontSize: '0.875rem', textAlign: 'center' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#67e8f9', fontWeight: 600 }}>Sign in</Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
