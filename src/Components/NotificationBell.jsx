import { useEffect, useState, useRef } from 'react'
import { Bell, Check, Circle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([])
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  async function load() {
    try {
      const data = await api.get('/notifications')
      setNotifications(data.notifications)
    } catch (err) {
      // silently fail polling
    }
  }

  useEffect(() => {
    load()
    const int = setInterval(load, 10000)
    return () => clearInterval(int)
  }, [])

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  async function markAllRead() {
    try {
      await api.patch('/notifications/read-all')
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    } catch (err) {}
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div style={{ position: 'relative' }} ref={menuRef}>
      <button 
        type="button" 
        onClick={() => setOpen(!open)}
        style={{ 
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', 
          borderRadius: '12px', width: 38, height: 38, 
          display: 'flex', alignItems: 'center', justifyContent: 'center', 
          color: '#fff', cursor: 'pointer', position: 'relative'
        }}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span style={{ 
            position: 'absolute', top: -4, right: -4, background: '#f43f5e', 
            color: '#fff', fontSize: '0.65rem', fontWeight: 800, 
            width: 18, height: 18, borderRadius: '50%', display: 'flex', 
            alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div style={{ 
          position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem', 
          width: 320, background: 'rgba(8,13,30,0.98)', border: '1px solid rgba(255,255,255,0.1)', 
          backdropFilter: 'blur(12px)', borderRadius: '16px', overflow: 'hidden', 
          boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)', zIndex: 50
        }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>Notifications</h3>
            {unreadCount > 0 && (
              <button type="button" onClick={markAllRead} style={{ background: 'transparent', border: 'none', color: '#a5b4fc', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Check size={12} /> Mark all read
              </button>
            )}
          </div>
          
          <div style={{ maxHeight: 360, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.85rem' }}>
                You're all caught up!
              </div>
            ) : (
              notifications.map(n => (
                <Link 
                  key={n._id} 
                  to={n.link || '#'} 
                  onClick={() => setOpen(false)}
                  style={{ 
                    padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.04)', 
                    display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
                    background: n.read ? 'transparent' : 'rgba(99,102,241,0.06)',
                    transition: 'background 0.2s', textDecoration: 'none'
                  }}
                >
                  <div style={{ marginTop: '0.2rem', flexShrink: 0 }}>
                    <Circle size={10} fill={n.read ? 'transparent' : '#6366f1'} color={n.read ? 'rgba(255,255,255,0.2)' : '#6366f1'} />
                  </div>
                  <div>
                    <p style={{ fontSize: '0.85rem', color: n.read ? 'var(--subtle)' : '#fff', lineHeight: 1.4 }}>{n.message}</p>
                    <p style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.35rem' }}>
                      {new Date(n.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
