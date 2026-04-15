import { useEffect, useState, useRef } from 'react'
import { X, Send } from 'lucide-react'
import { api } from '../lib/api'

export default function ChatModal({ booking, onClose }) {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const scrollRef = useRef(null)

  useEffect(() => {
    let mounted = true
    async function loadMessages() {
      try {
        const data = await api.get(`/bookings/${booking._id}/messages`)
        if (mounted) {
          setMessages(data.messages)
          setLoading(false)
        }
      } catch (err) {
        if (mounted) setError('Could not load messages.')
      }
    }

    loadMessages()
    const interval = setInterval(loadMessages, 3000)
    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [booking._id])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  async function handleSend(e) {
    e.preventDefault()
    if (!text.trim() || sending) return

    setSending(true)
    setError('')
    try {
      const data = await api.post(`/bookings/${booking._id}/messages`, { text })
      setMessages(prev => [...prev, data.message])
      setText('')
    } catch (err) {
      setError('Message failed to send.')
    } finally {
      setSending(false)
    }
  }

  const otherPersonRole = booking.isOwnerView ? 'Renter' : 'Owner'

  return (
    <>
      {/* Backdrop */}
      <div 
        onClick={onClose} 
        style={{ position: 'fixed', inset: 0, zIndex: 399, background: 'rgba(2,6,23,0.6)', backdropFilter: 'blur(4px)' }} 
      />
      
      {/* Drawer */}
      <div 
        className="slide-in-right"
        style={{ 
          position: 'fixed', top: 0, right: 0, bottom: 0, width: '100%', maxWidth: '420px', 
          zIndex: 400, borderLeft: '1px solid rgba(255,255,255,0.08)', background: '#070d20', 
          display: 'flex', flexDirection: 'column', boxShadow: '-10px 0 40px rgba(0,0,0,0.5)'
        }}
      >
        
        {/* Header */}
        <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(8,13,30,0.95)' }}>
          <div>
            <h2 className="brand-font" style={{ fontSize: '1.25rem', fontWeight: 900, color: '#fff' }}>Chat with {otherPersonRole}</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: '0.15rem' }}>{booking.rental?.title || 'Rental Item'}</p>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'rgba(255,255,255,0.07)', border: 'none', borderRadius: '12px', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--muted)' }}><X size={18} /></button>
        </div>

        {/* Chat Area */}
        <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', background: 'var(--bg)' }}>
          {loading ? (
            <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: '0.85rem', margin: 'auto' }}>Connecting to secure chat...</p>
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--muted)' }}>
              <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>No messages yet</p>
              <p style={{ fontSize: '0.8rem', marginTop: '0.35rem' }}>Say hello and arrange your rental pickup!</p>
            </div>
          ) : (
            messages.map(msg => (
              <div key={msg._id} style={{ alignSelf: msg.isMine ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                <p style={{ fontSize: '0.65rem', color: 'var(--subtle)', marginBottom: '0.3rem', marginLeft: msg.isMine ? 0 : '0.5rem', textAlign: msg.isMine ? 'right' : 'left' }}>
                  {msg.isMine ? 'You' : msg.senderRole} · {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                <div style={{ padding: '0.75rem 1.1rem', borderRadius: '20px', background: msg.isMine ? 'var(--primary)' : 'rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.9rem', lineHeight: 1.5, borderBottomRightRadius: msg.isMine ? '4px' : '20px', borderBottomLeftRadius: msg.isMine ? '20px' : '4px' }}>
                  {msg.text}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input Area */}
        <div style={{ padding: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.07)', background: 'rgba(5,8,22,0.95)', flexShrink: 0 }}>
          {error && <p style={{ color: '#fca5a5', fontSize: '0.75rem', marginBottom: '0.5rem', textAlign: 'center' }}>{error}</p>}
          <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.75rem' }}>
            <input 
              type="text" 
              value={text} 
              onChange={e => setText(e.target.value)}
              placeholder="Type your message..." 
              className="input-plain" 
              style={{ flex: 1, padding: '0.85rem 1.25rem', borderRadius: '18px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', color: '#fff', fontSize: '0.95rem' }} 
            />
            <button type="submit" disabled={sending || !text.trim()} className="btn-primary" style={{ width: 48, borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, opacity: sending || !text.trim() ? 0.6 : 1, transition: 'all 0.2s' }}>
              <Send size={18} style={{ transform: 'translateX(-1px)' }} />
            </button>
          </form>
        </div>

      </div>
    </>
  )
}
