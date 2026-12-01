import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { House, BookOpen, User, CalendarDays, Settings } from 'lucide-react'
import BottomNav from './BottomNav'
import { useUser } from '../hooks/useUser'

const tabs = [
  { label: 'Home',     icon: House,        path: '/home'     },
  { label: 'Study',    icon: BookOpen,     path: '/study'    },
  { label: 'Personal', icon: User,         path: '/personal' },
  { label: 'Calendar', icon: CalendarDays, path: '/calendar' },
  { label: 'Settings', icon: Settings,     path: '/settings' },
]

function Sidebar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const user = useUser()

  return (
    <aside className="sidebar">
      {/* App name */}
      <div style={{ padding: '32px 24px 24px' }}>
        <span style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: 22, color: 'var(--accent)', letterSpacing: 2,
        }}>
          Fl&#x14D;w
        </span>
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {tabs.map(({ label, icon: Icon, path }) => {
          const active = pathname === path
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              style={{
                height: 48,
                padding: '0 24px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                background: active ? 'rgba(201,168,76,0.08)' : 'none',
                border: 'none',
                borderLeft: active ? '3px solid var(--accent)' : '3px solid transparent',
                cursor: 'pointer',
                width: '100%',
                textAlign: 'left',
              }}
            >
              <Icon size={20} color={active ? 'var(--accent)' : 'var(--text-muted)'} />
              <span style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 14,
                color: active ? 'var(--accent)' : 'var(--text-muted)',
              }}>
                {label}
              </span>
            </button>
          )
        })}
      </nav>

      {/* User info at bottom */}
      {user && (
        <div style={{ padding: 24, borderTop: '1px solid var(--border)' }}>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>
            {user.user_metadata?.full_name || 'User'}
          </p>
          <p style={{
            fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--text-muted)',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {user.email}
          </p>
        </div>
      )}
    </aside>
  )
}

export default function AppLayout({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        {children}
      </div>
      <div className="bottom-nav-wrap">
        <BottomNav />
      </div>
    </div>
  )
}
