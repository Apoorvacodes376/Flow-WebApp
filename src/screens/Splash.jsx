import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'

export default function Splash() {
  const navigate = useNavigate()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
    const timer = setTimeout(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      navigate(session ? '/home' : '/landing', { replace: true })
    }, 2500)
    return () => clearTimeout(timer)
  }, [navigate])

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      background: 'var(--bg)',
      opacity: visible ? 1 : 0,
      transition: 'opacity 0.4s ease',
      gap: 16,
    }}>
      <h1 style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: 56,
        color: 'var(--accent)',
        letterSpacing: 4,
        lineHeight: 1,
      }}>
        Fl&#x14D;w
      </h1>
      <div style={{
        width: 60,
        height: 1,
        background: 'var(--accent)',
      }} />
      <p style={{
        fontFamily: 'Inter, sans-serif',
        fontSize: 16,
        color: 'var(--text-muted)',
      }}>
        Your space to do more.
      </p>
    </div>
  )
}
