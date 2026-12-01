import React, { useState, useEffect } from 'react'

export default function Toast({ message, onDone }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
    const t = setTimeout(() => {
      setVisible(false)
      setTimeout(onDone, 300)
    }, 2000)
    return () => clearTimeout(t)
  }, [])

  return (
    <div style={{
      position: 'fixed',
      bottom: 24,
      left: '50%',
      transform: `translateX(-50%) translateY(${visible ? 0 : '20px'})`,
      opacity: visible ? 1 : 0,
      transition: 'transform 0.3s ease, opacity 0.3s ease',
      background: 'var(--surface)',
      border: '1px solid var(--accent)',
      color: 'var(--text)',
      fontFamily: 'Inter, sans-serif',
      fontSize: 14,
      borderRadius: 12,
      padding: '12px 24px',
      zIndex: 9999,
      whiteSpace: 'nowrap',
    }}>
      {message}
    </div>
  )
}
