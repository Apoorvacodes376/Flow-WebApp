import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Pencil, Check, Download } from 'lucide-react'
import { supabase } from '../supabase'
import { useUser } from '../hooks/useUser'
import Toast from '../components/Toast'
import { inputStyle, sectionLabel } from '../styles/shared'

// ─── Toggle ───────────────────────────────────────────────────────────────────

function Toggle({ on, onChange }) {
  return (
    <div
      onClick={() => onChange(!on)}
      style={{
        width: 44, height: 24, borderRadius: 12, cursor: 'pointer',
        background: on ? 'var(--accent)' : 'var(--border)',
        position: 'relative', transition: 'background 0.2s', flexShrink: 0,
      }}
    >
      <div style={{
        position: 'absolute', top: 3,
        left: on ? 23 : 3,
        width: 18, height: 18, borderRadius: '50%',
        background: '#fff', transition: 'left 0.2s',
      }} />
    </div>
  )
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <p style={{ ...sectionLabel, marginBottom: 12 }}>{title}</p>
      <div style={{
        background: 'var(--surface)', borderRadius: 16, overflow: 'hidden',
      }}>
        {children}
      </div>
    </div>
  )
}

function Row({ children, border = true }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 16px', gap: 12,
      borderBottom: border ? '1px solid var(--border)' : 'none',
    }}>
      {children}
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function Settings() {
  const navigate = useNavigate()
  const user = useUser()

  const [profile, setProfile] = useState(null)
  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const [notifEnabled, setNotifEnabled] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!user) return
    supabase.from('profiles').select('full_name').eq('id', user.id).single()
      .then(({ data }) => {
        setProfile(data)
        setNameDraft(data?.full_name || '')
      })
    setNotifEnabled(Notification.permission === 'granted')
  }, [user])

  async function saveName() {
    if (!nameDraft.trim()) return
    await supabase.from('profiles').update({ full_name: nameDraft.trim() }).eq('id', user.id)
    setProfile(p => ({ ...p, full_name: nameDraft.trim() }))
    setEditingName(false)
    setToast('Name updated')
  }

  async function handleNotifToggle(val) {
    if (val) {
      const perm = await Notification.requestPermission()
      setNotifEnabled(perm === 'granted')
      if (perm !== 'granted') setToast('Notifications blocked by browser')
    } else {
      setNotifEnabled(false)
      setToast('Disable notifications in your browser settings')
    }
  }

  async function exportNotes() {
    if (!user) return
    const { data } = await supabase.from('notes').select('title,content,workspace,created_at').eq('user_id', user.id)
    if (!data?.length) { setToast('No notes to export'); return }
    const text = data.map(n =>
      `# ${n.title}\nWorkspace: ${n.workspace}\nDate: ${n.created_at?.split('T')[0]}\n\n${n.content?.replace(/<[^>]*>/g, '') || ''}\n\n---\n`
    ).join('\n')
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'flow-notes.txt'
    a.click()
    URL.revokeObjectURL(url)
    setToast('Notes exported')
  }

  async function signOut() {
    await supabase.auth.signOut()
    navigate('/auth', { replace: true })
  }

  return (
    <div className="screen-pad" style={{ paddingBottom: 80 }}>

      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '48px 0 16px',
      }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
          <ChevronLeft size={24} color="var(--text)" />
        </button>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: 'var(--text)' }}>
          Settings
        </h1>
        <div style={{ width: 32 }} />
      </div>
      <div style={{ height: 1, background: 'var(--border)', marginBottom: 32 }} />

      {/* Account */}
      <Section title="Account">
        <Row>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
              Display name
            </p>
            {editingName ? (
              <input
                value={nameDraft}
                onChange={e => setNameDraft(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && saveName()}
                style={{
                  ...inputStyle, height: 36, fontSize: 14,
                  borderColor: 'var(--accent)',
                }}
                autoFocus
              />
            ) : (
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: 'var(--text)' }}>
                {profile?.full_name || '—'}
              </p>
            )}
          </div>
          {editingName ? (
            <button onClick={saveName} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
              <Check size={18} color="var(--accent)" />
            </button>
          ) : (
            <button onClick={() => setEditingName(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
              <Pencil size={16} color="var(--text-muted)" />
            </button>
          )}
        </Row>
        <Row border={false}>
          <div>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
              Email
            </p>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: 'var(--text)' }}>
              {user?.email || '—'}
            </p>
          </div>
        </Row>
      </Section>

      {/* Preferences */}
      <Section title="Preferences">
        <Row border={false}>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: 'var(--text)' }}>
            Browser notifications
          </p>
          <Toggle on={notifEnabled} onChange={handleNotifToggle} />
        </Row>
      </Section>

      {/* Data */}
      <Section title="Data">
        <Row border={false}>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: 'var(--text)' }}>
            Export notes
          </p>
          <button onClick={exportNotes} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            height: 36, padding: '0 14px', borderRadius: 12,
            background: 'transparent', border: '1px solid var(--accent)',
            color: 'var(--accent)', fontFamily: 'Inter, sans-serif',
            fontSize: 13, cursor: 'pointer',
          }}>
            <Download size={14} color="var(--accent)" />
            Export
          </button>
        </Row>
      </Section>

      {/* Sign out */}
      <button onClick={signOut} style={{
        width: '100%', height: 48, borderRadius: 12,
        background: 'transparent', border: '1px solid var(--danger)',
        color: 'var(--danger)', fontFamily: 'Inter, sans-serif',
        fontSize: 15, fontWeight: 600, cursor: 'pointer',
      }}>
        Sign out
      </button>

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  )
}
