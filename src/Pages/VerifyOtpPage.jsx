import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CheckCircle2, MailCheck, RefreshCcw, Shield, ShieldCheck, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const verifySteps = [
  { color: 'rgba(16,185,129,0.13)', iconColor: '#6ee7b7', copy: 'Confirm your campus inbox with the OTP sent during signup.' },
  { color: 'rgba(34,211,238,0.12)', iconColor: '#67e8f9', copy: 'Move the account into admin review after inbox ownership is proven.' },
  { color: 'rgba(99,102,241,0.14)', iconColor: '#a5b4fc', copy: 'Protected rental access unlocks only after campus approval.' },
]

export default function VerifyOtpPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { pendingEmail, resendOtp, verifyOtp } = useAuth()
  const [email, setEmail] = useState(location.state?.email || pendingEmail || '')
  const [otp, setOtp] = useState('')
  const [devOtp, setDevOtp] = useState(location.state?.devOtp || '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)
  const canSubmit = useMemo(() => email.trim() && otp.trim().length >= 6, [email, otp])

  async function handleVerify(e) {
    e.preventDefault(); setError(''); setMessage(''); setSubmitting(true)
    try {
      const data = await verifyOtp({ email, otp })
      setMessage(data.message)
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard', { replace: true })
    } catch (err) { setError(err.message) }
    finally { setSubmitting(false) }
  }

  async function handleResend() {
    setError(''); setMessage(''); setResending(true)
    try {
      const data = await resendOtp(email)
      setMessage(data.message); setDevOtp(data.devOtp || '')
    } catch (err) { setError(err.message) }
    finally { setResending(false) }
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
            <p className="eyebrow" style={{ color: '#6ee7b7' }}>Campus verification</p>
            <h1 className="brand-font" style={{ marginTop: '1rem', fontSize: 'clamp(2rem,4vw,2.8rem)', fontWeight: 900, color: '#fff', lineHeight: 1.08, letterSpacing: '-0.03em', maxWidth: '13ch' }}>
              Verify your campus email properly.
            </h1>
            <p className="body-copy" style={{ marginTop: '1.25rem', maxWidth: '480px' }}>
              OTP verification is the first trust gate. Once your inbox is confirmed, your profile moves into campus admin review.
            </p>

            <div style={{ marginTop: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {verifySteps.map(({ color, iconColor, copy }, i) => (
                <div key={i} className="info-card" style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1rem 1.125rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: '14px', background: color, color: iconColor, flexShrink: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.9rem' }}>
                    {i + 1}
                  </div>
                  <p className="body-copy-muted" style={{ fontSize: '0.875rem', paddingTop: '0.25rem' }}>{copy}</p>
                </div>
              ))}
            </div>

            <div className="info-card" style={{ marginTop: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '1.125rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: '14px', background: 'rgba(99,102,241,0.14)', color: '#a5b4fc', flexShrink: 0 }}>
                <Shield size={18} />
              </div>
              <div>
                <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#fff' }}>What happens next</p>
                <p className="body-copy-muted" style={{ marginTop: '2px', fontSize: '0.82rem' }}>OTP verified accounts move directly into admin approval.</p>
              </div>
            </div>
          </section>

          {/* ─── RIGHT FORM PANEL ─── */}
          <section className="auth-panel fade-in-up-2" style={{ padding: '2.5rem 2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 52, height: 52, borderRadius: '18px', background: 'rgba(16,185,129,0.14)', color: '#6ee7b7', flexShrink: 0 }}>
                <CheckCircle2 size={22} />
              </div>
              <div>
                <h2 className="brand-font" style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff', lineHeight: 1 }}>Enter OTP</h2>
                <p className="body-copy-muted" style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>Finish inbox verification without leaving the workflow</p>
              </div>
            </div>

            <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
              <label style={{ display: 'block' }}>
                <span className="form-label">Campus email</span>
                <div className="form-shell">
                  <MailCheck size={16} style={{ color: '#67e8f9', flexShrink: 0 }} />
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="input-plain" placeholder="you@college.edu" />
                </div>
              </label>

              <label style={{ display: 'block' }}>
                <span className="form-label">One-time password</span>
                <div className="form-shell">
                  <ShieldCheck size={16} style={{ color: '#6ee7b7', flexShrink: 0 }} />
                  <input
                    type="text"
                    required
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="input-plain"
                    style={{ letterSpacing: '0.35em', fontSize: '1.1rem' }}
                    placeholder="123456"
                  />
                </div>
              </label>

              {message && <div className="status-banner status-emerald" style={{ fontSize: '0.875rem', color: '#a7f3d0' }}>{message}</div>}
              {error && <div className="status-banner status-rose" style={{ fontSize: '0.875rem', color: '#fca5a5' }}>{error}</div>}
              {devOtp && (
                <div className="status-banner status-amber" style={{ fontSize: '0.875rem', color: '#fde68a', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <Sparkles size={15} style={{ flexShrink: 0 }} />
                  Dev OTP preview: <strong>{devOtp}</strong>
                </div>
              )}

              <div style={{ display: 'grid', gap: '0.75rem', gridTemplateColumns: '1fr auto' }}>
                <button type="submit" disabled={!canSubmit || submitting} className="btn-primary" style={{ padding: '0.9rem', fontSize: '0.9rem', fontWeight: 700, color: '#fff', opacity: (!canSubmit || submitting) ? 0.6 : 1 }}>
                  {submitting ? 'Verifying…' : 'Verify account'}
                </button>
                <button type="button" onClick={handleResend} disabled={!email || resending} className="btn-secondary" style={{ padding: '0.9rem 1.25rem', fontSize: '0.875rem', fontWeight: 600, opacity: (!email || resending) ? 0.6 : 1 }}>
                  <RefreshCcw size={15} />
                  {resending ? 'Sending…' : 'Resend'}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}
