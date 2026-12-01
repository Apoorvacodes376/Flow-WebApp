import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { House, BookOpen, User, CalendarDays, Settings } from 'lucide-react'

const tabs = [
  { label: 'Home',     icon: House,        path: '/home'     },
  { label: 'Study',    icon: BookOpen,     path: '/study'    },
  { label: 'Personal', icon: User,         path: '/personal' },
  { label: 'Calendar', icon: CalendarDays, path: '/calendar' },
  { label: 'Settings', icon: Settings,     path: '/settings' },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: '50%',
      transform: 'translateX(-50%)',
      width: '100%',
      height: 64,
      background: 'var(--surface)',
      borderTop: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      zIndex: 100,
    }}>
      {tabs.map(({ label, icon: Icon, path }) => {
        const active = pathname === path
        return (
          <button
            key={path}
            onClick={() => navigate(path)}
            style={{
              flex: 1,
              height: '100%',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              padding: 0,
            }}
          >
            <Icon size={22} color={active ? 'var(--accent)' : 'var(--text-muted)'} />
            {active && (
              <span style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 10,
                color: 'var(--accent)',
                lineHeight: 1,
              }}>
                {label}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}
