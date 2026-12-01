import React, { useEffect } from 'react'

export default function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  if (!open) return null

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.6)',
          zIndex: 100,
        }}
      />
      <div className="modal-sheet" style={{ zIndex: 101 }}>
        <div style={{
          width: 36, height: 4,
          background: 'var(--border)',
          borderRadius: 2,
          margin: '0 auto 20px',
        }} />
        {title && (
          <h2 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 18, color: 'var(--text)',
            marginBottom: 20,
          }}>{title}</h2>
        )}
        {children}
      </div>
    </>
  )
}
