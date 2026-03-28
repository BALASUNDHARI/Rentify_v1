import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, KeyRound, Shield, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function AdminLoginPage() {
  const navigate = useNavigate()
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
      if (data.user.role !== 'admin') {
        setError('This login is for campus admins only. Students use the regular login.')
        return
      }
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)', fontFamily: 'var(--font-sans)', color: 'var(--text)' }}>
      {/* Rose-tinted top accent bar */}
      <div style={{ height: '4px', background: 'linear-gradient(90deg,#f43f5e,#d946ef,#7c3aed)' }} />

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1.25rem' }}>
        <div style={{ width: '100%', maxWidth: '480px' }}>

          {/* Back link */}
          <Link to="/" className="eyebrow" style={{ color: '#fb7185', display: 'inline-flex', alignItems: 'center', gap: '0.375rem', marginBottom: '2rem' }}>
            ← Back to Rentify
          </Link>

          {/* Card */}
          <div style={{ borderRadius: '36px', border: '1px solid rgba(244,63,94,0.2)', background: 'linear-gradient(160deg,rgba(15,5,12,0.95),rgba(28,10,18,0.98))', backdropFilter: 'blur(20px)', padding: '2.5rem 2rem', boxShadow: '0 32px 80px rgba(244,63,94,0.12)' }}>

            {/* Icon + title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ width: 56, height: 56, borderRadius: '18px', background: 'rgba(244,63,94,0.14)', border: '1px solid rgba(244,63,94,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <ShieldCheck size={24} style={{ color: '#fb7185' }} />
              </div>
              <div>
                <p className="eyebrow" style={{ color: '#fb7185', marginBottom: '0.25rem' }}>Admin access only</p>
                <h1 className="brand-font" style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fff', lineHeight: 1 }}>Admin login</h1>
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
              <label style={{ display: 'block' }}>
                <span className="form-label" style={{ color: '#fda4af' }}>Admin email</span>
                <div className="form-shell" style={{ borderColor: 'rgba(244,63,94,0.18)' }}>
                  <KeyRound size={15} style={{ color: '#fb7185', flexShrink: 0 }} />
                  <input
                    type="email"
                    required
                    autoFocus
                    value={form.email}
                    onChange={update('email')}
                    className="input-plain"
                    placeholder="admin@rentify.local"
                  />
                </div>
              </label>

              <label style={{ display: 'block' }}>
                <span className="form-label" style={{ color: '#fda4af' }}>Password</span>
                <div className="form-shell" style={{ borderColor: 'rgba(244,63,94,0.18)' }}>
                  <Shield size={15} style={{ color: '#fb7185', flexShrink: 0 }} />
                  <input
                    type="password"
                    required
                    value={form.password}
                    onChange={update('password')}
                    className="input-plain"
                    placeholder="Admin password"
                  />
                </div>
              </label>

              {error && (
                <div className="status-banner status-rose" style={{ fontSize: '0.85rem', color: '#fca5a5', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                  <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '1rem', borderRadius: '22px', border: 'none', cursor: submitting ? 'not-allowed' : 'pointer', background: 'linear-gradient(135deg,#e11d48,#be185d,#7c3aed)', color: '#fff', fontWeight: 700, fontSize: '0.9rem', opacity: submitting ? 0.7 : 1, transition: 'opacity 0.2s', boxShadow: '0 12px 32px rgba(244,63,94,0.3)' }}
              >
                <span>{submitting ? 'Signing in…' : 'Access campus admin'}</span>
                <ArrowRight size={16} />
              </button>
            </form>

            {/* Quick credentials */}
            <div style={{ marginTop: '1.5rem', borderRadius: '16px', padding: '0.875rem 1rem', background: 'rgba(244,63,94,0.07)', border: '1px solid rgba(244,63,94,0.14)', fontSize: '0.82rem', color: '#fda4af' }}>
              <p style={{ fontWeight: 700, marginBottom: '0.25rem' }}>Test credentials</p>
              <p>Email: <strong style={{ color: '#fff' }}>admin@rentify.local</strong></p>
              <p>Password: <strong style={{ color: '#fff' }}>Admin@12345</strong></p>
            </div>

            <p style={{ marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--subtle)', textAlign: 'center' }}>
              Student account?{' '}
              <Link to="/login" style={{ color: '#fb7185', fontWeight: 600 }}>Use student login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
