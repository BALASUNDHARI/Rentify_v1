import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Lock, Shield, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const securityNotes = [
  { color: 'rgba(99,102,241,0.14)', iconColor: '#a5b4fc', copy: 'Reset links are short lived and stop working after expiry.' },
  { color: 'rgba(34,211,238,0.12)', iconColor: '#67e8f9', copy: 'Submitting a new reset request invalidates older recovery links.' },
  { color: 'rgba(16,185,129,0.13)', iconColor: '#6ee7b7', copy: 'Choose a password that is new to your account for better safety.' },
]

export default function ResetPasswordPage() {
  const { resetPassword } = useAuth()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const canSubmit = useMemo(
    () => Boolean(token) && password.trim().length >= 6 && password === confirmPassword,
    [confirmPassword, password, token]
  )

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!token) {
      setError('This reset link is missing its token. Request a new password reset email.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)

    try {
      const data = await resetPassword({ token, password })
      setMessage(data.message)
      setPassword('')
      setConfirmPassword('')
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
            <p className="eyebrow" style={{ color: '#6ee7b7' }}>Secure reset</p>
            <h1 className="brand-font" style={{ marginTop: '1rem', fontSize: 'clamp(2rem,4vw,2.8rem)', fontWeight: 900, color: '#fff', lineHeight: 1.08, letterSpacing: '-0.03em', maxWidth: '12ch' }}>
              Set a fresh password and return quickly.
            </h1>
            <p className="body-copy" style={{ marginTop: '1.25rem', maxWidth: '500px' }}>
              This page only works with a valid recovery token. Once you save a new password, the old recovery link can&apos;t be reused.
            </p>

            <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {securityNotes.map(({ color, iconColor, copy }) => (
                <div key={copy} className="info-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.125rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 42, height: 42, borderRadius: '14px', background: color, color: iconColor, flexShrink: 0 }}>
                    <Shield size={18} />
                  </div>
                  <p className="body-copy-muted" style={{ fontSize: '0.875rem' }}>{copy}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="auth-panel fade-in-up-2" style={{ padding: '2.5rem 2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 52, height: 52, borderRadius: '18px', background: 'rgba(16,185,129,0.14)', color: '#6ee7b7', flexShrink: 0 }}>
                <Lock size={22} />
              </div>
              <div>
                <h2 className="brand-font" style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff', lineHeight: 1 }}>Reset password</h2>
                <p className="body-copy-muted" style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>Choose a new password with at least 6 characters</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
              <label style={{ display: 'block' }}>
                <span className="form-label">New password</span>
                <div className="form-shell">
                  <Lock size={16} style={{ color: '#6ee7b7', flexShrink: 0 }} />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="input-plain"
                    placeholder="Enter a new password"
                  />
                </div>
              </label>

              <label style={{ display: 'block' }}>
                <span className="form-label">Confirm password</span>
                <div className="form-shell">
                  <CheckCircle2 size={16} style={{ color: '#67e8f9', flexShrink: 0 }} />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className="input-plain"
                    placeholder="Re-enter the new password"
                  />
                </div>
              </label>

              {message && (
                <div className="status-banner status-emerald" style={{ fontSize: '0.875rem', color: '#a7f3d0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Sparkles size={15} style={{ flexShrink: 0 }} />
                  {message}
                </div>
              )}
              {error && <div className="status-banner status-rose" style={{ fontSize: '0.875rem', color: '#fca5a5' }}>{error}</div>}
              {!token && (
                <div className="status-banner status-amber" style={{ fontSize: '0.875rem', color: '#fde68a' }}>
                  This page needs a valid reset token. Request a fresh recovery email to continue.
                </div>
              )}

              <button type="submit" disabled={!canSubmit || submitting} className="btn-primary" style={{ marginTop: '0.5rem', padding: '0.95rem', fontSize: '0.9rem', fontWeight: 700, color: '#fff', width: '100%', opacity: (!canSubmit || submitting) ? 0.7 : 1 }}>
                <span>{submitting ? 'Updating password...' : 'Save new password'}</span>
                <ArrowRight size={16} />
              </button>
            </form>

            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center' }}>
              <p className="body-copy-muted" style={{ fontSize: '0.875rem' }}>
                Need another link?{' '}
                <Link to="/forgot-password" style={{ color: '#67e8f9', fontWeight: 600 }}>Request reset email</Link>
              </p>
              <p className="body-copy-muted" style={{ fontSize: '0.8rem' }}>
                Ready to sign in?{' '}
                <Link to="/login" style={{ color: '#fbbf24', fontWeight: 600 }}>Return to login &rarr;</Link>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
