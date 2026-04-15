import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, MailCheck, RefreshCcw, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const recoverySteps = [
  { color: 'rgba(245,158,11,0.14)', iconColor: '#fcd34d', title: 'Request a reset', copy: 'Enter the email tied to your Rentify account to begin recovery.' },
  { color: 'rgba(34,211,238,0.12)', iconColor: '#67e8f9', title: 'Check your inbox', copy: 'A secure link is issued for a short recovery window and sent to your email.' },
  { color: 'rgba(16,185,129,0.13)', iconColor: '#6ee7b7', title: 'Choose a new password', copy: 'Use the reset screen to set a fresh password and return to login safely.' },
]

export default function ForgotPasswordPage() {
  const { forgotPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setSubmitting(true)

    try {
      const data = await forgotPassword({ email })
      setMessage(data.message)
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
          <Link to="/login" className="eyebrow" style={{ color: '#a5b4fc' }}>&larr; Back to login</Link>
        </div>

        <div className="auth-grid">
          <section className="auth-panel fade-in-up-1" style={{ padding: '2.5rem 2rem' }}>
            <p className="eyebrow" style={{ color: '#fcd34d' }}>Account recovery</p>
            <h1 className="brand-font" style={{ marginTop: '1rem', fontSize: 'clamp(2rem,4vw,2.8rem)', fontWeight: 900, color: '#fff', lineHeight: 1.08, letterSpacing: '-0.03em', maxWidth: '13ch' }}>
              Recover access without starting over.
            </h1>
            <p className="body-copy" style={{ marginTop: '1.25rem', maxWidth: '500px' }}>
              Password resets use a short-lived secure link, so you can get back into your workspace without involving an admin.
            </p>

            <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {recoverySteps.map(({ color, iconColor, title, copy }) => (
                <div key={title} className="info-card" style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1.125rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 42, height: 42, borderRadius: '14px', background: color, color: iconColor, flexShrink: 0 }}>
                    <Shield size={18} />
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>{title}</p>
                    <p className="body-copy-muted" style={{ marginTop: '0.25rem', fontSize: '0.82rem' }}>{copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="auth-panel fade-in-up-2" style={{ padding: '2.5rem 2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 52, height: 52, borderRadius: '18px', background: 'rgba(245,158,11,0.14)', color: '#fcd34d', flexShrink: 0 }}>
                <MailCheck size={22} />
              </div>
              <div>
                <h2 className="brand-font" style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff', lineHeight: 1 }}>Forgot password</h2>
                <p className="body-copy-muted" style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>We&apos;ll send a reset link if the account exists</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
              <label style={{ display: 'block' }}>
                <span className="form-label">Campus email</span>
                <div className="form-shell">
                  <MailCheck size={16} style={{ color: '#67e8f9', flexShrink: 0 }} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="input-plain"
                    placeholder="you@college.edu"
                  />
                </div>
              </label>

              {message && <div className="status-banner status-sky" style={{ fontSize: '0.875rem', color: '#bae6fd' }}>{message}</div>}
              {error && <div className="status-banner status-rose" style={{ fontSize: '0.875rem', color: '#fca5a5' }}>{error}</div>}

              <button type="submit" disabled={submitting} className="btn-primary" style={{ marginTop: '0.5rem', padding: '0.95rem', fontSize: '0.9rem', fontWeight: 700, color: '#fff', width: '100%', opacity: submitting ? 0.7 : 1 }}>
                <span>{submitting ? 'Sending link...' : 'Send reset link'}</span>
                <ArrowRight size={16} />
              </button>
            </form>

            <div className="info-card" style={{ marginTop: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem' }}>
              <RefreshCcw size={16} style={{ color: '#a5b4fc', flexShrink: 0 }} />
              <p className="body-copy-muted" style={{ fontSize: '0.82rem' }}>
                If the email belongs to a Rentify account, a fresh reset link replaces older ones automatically.
              </p>
            </div>

            <p className="body-copy-muted" style={{ marginTop: '1.25rem', fontSize: '0.875rem', textAlign: 'center' }}>
              Remembered it?{' '}
              <Link to="/login" style={{ color: '#67e8f9', fontWeight: 600 }}>Back to sign in</Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
