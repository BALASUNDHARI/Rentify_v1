import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Lock, ShieldCheck, Sparkles, Users, Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const highlights = [
  { icon: Zap, color: 'rgba(99,102,241,0.14)', iconColor: '#a5b4fc', copy: 'Return to the same workspace after login' },
  { icon: ShieldCheck, color: 'rgba(34,211,238,0.12)', iconColor: '#67e8f9', copy: 'Admins land directly on the approval queue' },
  { icon: Users, color: 'rgba(168,85,247,0.13)', iconColor: '#d8b4fe', copy: 'Students continue from their trust status dashboard' },
]

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(field) {
    return e => setForm(cur => ({ ...cur, [field]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const data = await login(form)
      if (data.user.role === 'admin') {
        navigate('/admin', { replace: true })
        return
      }
      navigate(location.state?.from || '/dashboard', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="app-shell" style={{ background: 'var(--bg)' }}>
      <div className="page-wrap" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Back link */}
        <div style={{ paddingTop: '1.75rem' }}>
          <Link to="/" className="eyebrow" style={{ color: '#a5b4fc', transition: 'color 0.2s' }}>
            ← Back to Rentify
          </Link>
        </div>

        <div className="auth-grid">
          {/* ─── LEFT INFO PANEL ─── */}
          <section className="auth-panel fade-in-up-1" style={{ padding: '2.5rem 2rem' }}>
            <p className="eyebrow" style={{ color: '#a5b4fc' }}>Secure access</p>
            <h1 className="brand-font" style={{ marginTop: '1rem', fontSize: 'clamp(2rem,4vw,2.8rem)', fontWeight: 900, color: '#fff', lineHeight: 1.08, letterSpacing: '-0.03em', maxWidth: '13ch' }}>
              Sign in to your campus rental workspace.
            </h1>
            <p className="body-copy" style={{ marginTop: '1.25rem', maxWidth: '480px' }}>
              The login flow separates student access and admin review control — you land in the right place automatically.
            </p>

            <div style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.625rem' }}>
              {['JWT session auth', 'Admin routing', 'Verification tracking'].map(label => (
                <span key={label} className="chip">{label}</span>
              ))}
            </div>

            <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {highlights.map(({ icon: Icon, color, iconColor, copy }) => (
                <div key={copy} className="info-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.125rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 42, height: 42, borderRadius: '14px', background: color, color: iconColor, flexShrink: 0 }}>
                    <Icon size={18} />
                  </div>
                  <p className="body-copy-muted" style={{ fontSize: '0.875rem' }}>{copy}</p>
                </div>
              ))}
            </div>

            {/* Admin login link */}
            <div className="info-card" style={{ marginTop: '2rem', padding: '1rem 1.125rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>Campus admin?</p>
              <Link to="/admin-login" style={{ fontSize: '0.875rem', fontWeight: 600, color: '#fb7185', display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
                Admin login →
              </Link>
            </div>
          </section>

          {/* ─── RIGHT FORM PANEL ─── */}
          <section className="auth-panel fade-in-up-2" style={{ padding: '2.5rem 2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 52, height: 52, borderRadius: '18px', background: 'rgba(99,102,241,0.14)', color: '#a5b4fc', flexShrink: 0 }}>
                <Lock size={22} />
              </div>
              <div>
                <h2 className="brand-font" style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff', lineHeight: 1 }}>Welcome back</h2>
                <p className="body-copy-muted" style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>Use your campus credentials to continue</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
              <label style={{ display: 'block' }}>
                <span className="form-label">Campus email</span>
                <div className="form-shell">
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={update('email')}
                    className="input-plain"
                    placeholder="you@college.edu"
                  />
                </div>
              </label>

              <label style={{ display: 'block' }}>
                <span className="form-label">Password</span>
                <div className="form-shell">
                  <input
                    type="password"
                    required
                    value={form.password}
                    onChange={update('password')}
                    className="input-plain"
                    placeholder="Enter your password"
                  />
                </div>
              </label>

              {error && (
                <div className="status-banner status-rose" style={{ fontSize: '0.875rem', color: '#fca5a5' }}>{error}</div>
              )}

              <button type="submit" disabled={submitting} className="btn-primary" style={{ marginTop: '0.5rem', padding: '0.95rem', fontSize: '0.9rem', fontWeight: 700, color: '#fff', width: '100%', opacity: submitting ? 0.7 : 1 }}>
                <span>{submitting ? 'Signing in…' : 'Sign in'}</span>
                <ArrowRight size={16} />
              </button>
            </form>

            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center' }}>
              <p className="body-copy-muted" style={{ fontSize: '0.875rem' }}>
                Need an account?{' '}
                <Link to="/signup" style={{ color: '#67e8f9', fontWeight: 600 }}>Create one</Link>
              </p>
              <p className="body-copy-muted" style={{ fontSize: '0.8rem' }}>
                Campus admin?{' '}
                <Link to="/admin-login" style={{ color: '#fb7185', fontWeight: 600 }}>Login here →</Link>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
