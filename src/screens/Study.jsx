import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ChevronLeft, Plus, Pencil, Check, Trash2, Circle, CheckCircle,
  CheckCircle2, XCircle, Loader2, AlertCircle, BookOpen, Pin, FileText,
} from 'lucide-react'
import { supabase } from '../supabase'
import { useUser } from '../hooks/useUser'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import { inputStyle, primaryBtn, sectionLabel } from '../styles/shared'

// ─── tiny helpers ────────────────────────────────────────────────────────────

function fmt(dateStr) {
  if (!dateStr) return null
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function isOverdue(dateStr) {
  if (!dateStr) return false
  return new Date(dateStr + 'T00:00:00') < new Date(new Date().toDateString())
}

// ─── FocusInput — input that auto-focuses ────────────────────────────────────

function FI({ value, onChange, placeholder, style, type = 'text' }) {
  const [focused, setFocused] = useState(false)
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        ...inputStyle,
        ...style,
        borderColor: focused ? 'var(--accent)' : 'var(--border)',
        transition: 'border-color 0.2s',
      }}
    />
  )
}

function Label({ text, style }) {
  return (
    <p style={{ ...sectionLabel, marginBottom: 6, ...style }}>{text}</p>
  )
}

// ─── Delete confirmation inline ───────────────────────────────────────────────

function DeleteConfirm({ onCancel, onConfirm }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px' }}>
      <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: 'var(--text)', flex: 1 }}>
        Delete this?
      </span>
      <button onClick={onCancel} style={{
        height: 32, padding: '0 12px', borderRadius: 12, cursor: 'pointer',
        background: 'transparent', border: '1px solid var(--accent)',
        color: 'var(--accent)', fontFamily: 'Inter, sans-serif', fontSize: 13,
      }}>Cancel</button>
      <button onClick={onConfirm} style={{
        height: 32, padding: '0 12px', borderRadius: 12, cursor: 'pointer',
        background: 'var(--danger)', border: 'none',
        color: '#fff', fontFamily: 'Inter, sans-serif', fontSize: 13,
      }}>Delete</button>
    </div>
  )
}

// ─── Notes grid ──────────────────────────────────────────────────────────────

function htmlToText(html) {
  if (!html) return ''
  const d = document.createElement('div')
  d.innerHTML = html
  return d.textContent || d.innerText || ''
}

function NotesGrid({ notes, onNew, loading, navigate, onDelete, deletingNoteId, onCancelDelete }) {
  const sorted = [...notes].sort((a, b) => b.pinned - a.pinned)
  return (
    <section style={{ marginTop: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={sectionLabel}>Notes</span>
        <button onClick={onNew} style={{
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--accent)',
        }}>New note</button>
      </div>
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
          <Loader2 size={28} color="var(--accent)" className="spin" />
        </div>
      ) : sorted.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '32px 0' }}>
          <FileText size={40} color="var(--text-muted)" />
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: 'var(--text-muted)', marginTop: 8 }}>
            No notes yet. Create your first one.
          </p>
        </div>
      ) : (
        <div className="notes-grid">
          {sorted.map(n => {
            if (deletingNoteId === n.id) return (
              <div key={n.id} style={{
                background: n.color || 'var(--surface)', borderRadius: 16,
                border: '1px solid var(--border)', padding: '8px 0',
                display: 'flex', alignItems: 'center', gridColumn: 'span 2',
              }}>
                <DeleteConfirm onCancel={onCancelDelete} onConfirm={() => onDelete(n.id)} />
              </div>
            )
            return (
              <div key={n.id} onClick={() => navigate(`/note/${n.id}`)} style={{
                background: n.color || 'var(--surface)',
                borderRadius: 16, padding: 16, minHeight: 100,
                cursor: 'pointer', position: 'relative',
              }}>
                <Pin size={14} color={n.pinned ? 'var(--accent)' : 'var(--border)'}
                  style={{ position: 'absolute', top: 12, right: 12 }} />
                <button
                  onClick={e => { e.stopPropagation(); onDelete(n.id, true) }}
                  style={{ position: 'absolute', bottom: 10, right: 10, background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
                >
                  <Trash2 size={13} color="var(--text-muted)" />
                </button>
                <p style={{
                  fontFamily: "'Playfair Display', serif", fontSize: 15,
                  color: 'var(--text)', whiteSpace: 'nowrap',
                  overflow: 'hidden', textOverflow: 'ellipsis', paddingRight: 20,
                }}>{n.title}</p>
                <p style={{
                  fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--text-muted)',
                  marginTop: 6, display: '-webkit-box', WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  paddingBottom: 20,
                }}>{htmlToText(n.content)}</p>
                <p style={{
                  fontFamily: 'Inter, sans-serif', fontSize: 10,
                  color: 'var(--text-muted)', marginTop: 8,
                }}>{fmt(n.created_at?.split('T')[0])}</p>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function Study() {
  const navigate = useNavigate()
  const user = useUser()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [subjects, setSubjects] = useState([])
  const [assignments, setAssignments] = useState([])
  const [notes, setNotes] = useState([])
  const [toast, setToast] = useState(null)

  // edit mode
  const [editMode, setEditMode] = useState(false)
  const [editingName, setEditingName] = useState({}) // { [id]: string }
  const [deletingId, setDeletingId] = useState(null)

  // modals
  const [addSubjectOpen, setAddSubjectOpen] = useState(false)
  const [subjectName, setSubjectName] = useState('')
  const [subjectSubmitting, setSubjectSubmitting] = useState(false)

  const [attendanceModal, setAttendanceModal] = useState(null) // subject obj
  const [attendanceSubmitting, setAttendanceSubmitting] = useState(false)

  const [assignmentModal, setAssignmentModal] = useState(null) // null | 'add' | assignment obj
  const [aTitle, setATitle] = useState('')
  const [aSubject, setASubject] = useState('')
  const [aDue, setADue] = useState('')
  const [aSubmitting, setASubmitting] = useState(false)

  const [deletingAssignId, setDeletingAssignId] = useState(null)
  const [viewAllAssignments, setViewAllAssignments] = useState(false)
  const [deletingNoteId, setDeletingNoteId] = useState(null)

  // ── fetch ──────────────────────────────────────────────────────────────────
  async function load() {
    if (!user) return
    setLoading(true)
    setError(false)
    try {
      const [{ data: subs, error: e1 }, { data: assigns, error: e2 }, { data: ns, error: e3 }] = await Promise.all([
        supabase.from('subjects').select('*').eq('user_id', user.id).order('created_at'),
        supabase.from('assignments').select('*').eq('user_id', user.id).order('created_at'),
        supabase.from('notes').select('*').eq('user_id', user.id).eq('workspace', 'study').order('created_at', { ascending: false }),
      ])
      if (e1 || e2 || e3) throw new Error()
      setSubjects(subs || [])
      setAssignments(assigns || [])
      setNotes(ns || [])
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [user])

  // ── subjects ───────────────────────────────────────────────────────────────
  async function saveSubject() {
    if (subjectSubmitting) return
    if (!subjectName.trim()) return
    setSubjectSubmitting(true)
    const { data, error } = await supabase.from('subjects').insert({
      user_id: user.id, name: subjectName.trim(), attended: 0, total: 0,
    }).select().single()
    if (error) { setSubjectSubmitting(false); setToast('Error saving subject'); return }
    setSubjects(p => [...p, data])
    setAddSubjectOpen(false)
    setSubjectName('')
    setToast('Subject added')
    setSubjectSubmitting(false)
  }

  async function saveSubjectName(id) {
    const name = editingName[id]?.trim()
    if (!name) return
    await supabase.from('subjects').update({ name }).eq('id', id)
    setSubjects(p => p.map(s => s.id === id ? { ...s, name } : s))
    setEditingName(p => { const n = { ...p }; delete n[id]; return n })
  }

  async function deleteSubject(id) {
    await supabase.from('subjects').delete().eq('id', id)
    setSubjects(p => p.filter(s => s.id !== id))
    setDeletingId(null)
    setToast('Subject deleted')
  }

  // ── attendance ─────────────────────────────────────────────────────────────
  async function markAttendance(present) {
    if (attendanceSubmitting) return
    setAttendanceSubmitting(true)
    const s = attendanceModal
    const updates = { total: s.total + 1, attended: present ? s.attended + 1 : s.attended }
    await supabase.from('subjects').update(updates).eq('id', s.id)
    setSubjects(p => p.map(x => x.id === s.id ? { ...x, ...updates } : x))
    setAttendanceModal(null)
    setAttendanceSubmitting(false)
    setToast(present ? 'Marked present' : 'Marked absent')
  }

  // ── assignments ────────────────────────────────────────────────────────────
  function openAddAssignment() {
    setATitle(''); setASubject(''); setADue('')
    setAssignmentModal('add')
  }

  function openEditAssignment(a) {
    setATitle(a.title); setASubject(a.subject_id || ''); setADue(a.due_date || '')
    setAssignmentModal(a)
  }

  async function saveAssignment() {
    if (aSubmitting) return
    if (!aTitle.trim()) return
    setASubmitting(true)
    const payload = {
      title: aTitle.trim(),
      subject_id: aSubject || null,
      due_date: aDue || null,
    }
    if (assignmentModal === 'add') {
      const { data, error } = await supabase.from('assignments')
        .insert({ user_id: user.id, ...payload }).select().single()
      if (error) { setASubmitting(false); setToast('Error saving'); return }
      setAssignments(p => [...p, data])
      setToast('Assignment added')
    } else {
      await supabase.from('assignments').update(payload).eq('id', assignmentModal.id)
      setAssignments(p => p.map(a => a.id === assignmentModal.id ? { ...a, ...payload } : a))
      setToast('Assignment updated')
    }
    setAssignmentModal(null)
    setATitle(''); setASubject(''); setADue('')
    setASubmitting(false)
  }

  async function toggleAssignment(a) {
    const completed = !a.completed
    await supabase.from('assignments').update({ completed }).eq('id', a.id)
    setAssignments(p => p.map(x => x.id === a.id ? { ...x, completed } : x))
  }

  async function deleteAssignment(id) {
    await supabase.from('assignments').delete().eq('id', id)
    setAssignments(p => p.filter(a => a.id !== id))
    setDeletingAssignId(null)
    setToast('Assignment deleted')
  }

  async function deleteNote(id, confirm = false) {
    if (confirm) { setDeletingNoteId(id); return }
    const { error } = await supabase.from('notes').delete().eq('id', id)
    if (error) { setToast('Error deleting note'); return }
    setNotes(p => p.filter(n => n.id !== id))
    setDeletingNoteId(null)
    setToast('Note deleted')
  }

  // ── notes ──────────────────────────────────────────────────────────────────
  async function newNote() {
    const { data } = await supabase.from('notes').insert({
      user_id: user.id, workspace: 'study', title: 'Untitled note', content: '',
    }).select().single()
    if (data) navigate(`/note/${data.id}`)
  }

  // ── render ─────────────────────────────────────────────────────────────────
  return (
    <div className="screen-pad" style={{ paddingBottom: 80 }}>

      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '48px 0 16px',
      }}>
        <button onClick={() => navigate('/home')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
          <ChevronLeft size={24} color="var(--text)" />
        </button>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: 'var(--text)' }}>
          Study
        </h1>
        <button onClick={() => setAddSubjectOpen(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
          <Plus size={24} color="var(--accent)" />
        </button>
      </div>
      <div style={{ height: 1, background: 'var(--border)', marginBottom: 24 }} />

      <div className="content-center">
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
          <Loader2 size={32} color="var(--accent)" className="spin" />
        </div>
      ) : error ? (
        <div style={{ background: 'var(--surface)', borderRadius: 16, padding: 20, textAlign: 'center', margin: '48px 0' }}>
          <AlertCircle size={24} color="var(--danger)" style={{ marginBottom: 8 }} />
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: 'var(--text)', marginBottom: 16 }}>Something went wrong.</p>
          <button onClick={load} style={{ height: 36, padding: '0 20px', borderRadius: 8, background: 'var(--accent)', border: 'none', color: '#000', fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Try again</button>
        </div>
      ) : (
        <>
          {/* ── ATTENDANCE ── */}
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={sectionLabel}>Attendance</span>
              <button onClick={() => { setEditMode(p => !p); setDeletingId(null) }} style={{
                background: 'none', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 4,
                fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--accent)',
              }}>
                {editMode ? 'Done' : <><Pencil size={14} color="var(--accent)" /> Edit</>}
              </button>
            </div>

        <div className="no-scrollbar" style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 8 }}>
              {subjects.length === 0 && !editMode && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '16px 0', width: '100%' }}>
                  <BookOpen size={40} color="var(--text-muted)" />
                  <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: 'var(--text-muted)', marginTop: 8 }}>
                    No subjects yet. Add your first one.
                  </p>
                </div>
              )}

              {subjects.map(s => {
                const pct = s.total > 0 ? Math.round((s.attended / s.total) * 100) : 0
                const isDeleting = deletingId === s.id
                if (isDeleting) return (
                  <div key={s.id} style={{
                    minWidth: 200, background: 'var(--surface)', borderRadius: 16,
                    border: '1px solid var(--border)', padding: '8px 0',
                    display: 'flex', alignItems: 'center',
                  }}>
                    <DeleteConfirm onCancel={() => setDeletingId(null)} onConfirm={() => deleteSubject(s.id)} />
                  </div>
                )
                return (
                  <div key={s.id} onClick={() => !editMode && setAttendanceModal(s)}
                    className="subject-card"
                    style={{
                    background: 'var(--surface)', borderRadius: 16,
                    border: '1px solid var(--border)', padding: 12,
                    cursor: editMode ? 'default' : 'pointer', flexShrink: 0,
                    position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                  }}>
                    {editMode && (
                      <button onClick={() => setDeletingId(s.id)} style={{
                        position: 'absolute', top: 6, right: 6,
                        background: 'none', border: 'none', cursor: 'pointer', padding: 2,
                      }}>
                        <Trash2 size={14} color="var(--danger)" />
                      </button>
                    )}
                    <div>
                      {editMode && editingName[s.id] !== undefined ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <input
                            value={editingName[s.id]}
                            onChange={e => setEditingName(p => ({ ...p, [s.id]: e.target.value }))}
                            style={{
                              background: 'none', border: 'none', borderBottom: '1px solid var(--accent)',
                              color: 'var(--text)', fontFamily: 'Inter, sans-serif', fontSize: 13,
                              outline: 'none', width: '100%',
                            }}
                          />
                          <button onClick={() => saveSubjectName(s.id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                            <Check size={14} color="var(--accent)" />
                          </button>
                        </div>
                      ) : (
                        <p
                          onClick={editMode ? () => setEditingName(p => ({ ...p, [s.id]: s.name })) : undefined}
                          style={{
                            fontFamily: 'Inter, sans-serif', fontSize: 14, color: 'var(--text)',
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                            cursor: editMode ? 'text' : 'pointer',
                          }}
                        >{s.name}</p>
                      )}
                      <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, color: 'var(--accent)', marginTop: 4 }}>
                        {pct}%
                      </p>
                    </div>
                    <div style={{ height: 3, background: 'var(--border)', borderRadius: 2 }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: 'var(--accent)', borderRadius: 2 }} />
                    </div>
                  </div>
                )
              })}

              {/* Add subject card */}
              <div onClick={() => setAddSubjectOpen(true)} className="subject-card" style={{
                border: '1px dashed var(--accent)', borderRadius: 16,
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', gap: 6, cursor: 'pointer', flexShrink: 0,
              }}>
                <Plus size={20} color="var(--accent)" />
                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--text-muted)' }}>
                  Add subject
                </span>
              </div>
            </div>
          </section>

          {/* ── ASSIGNMENTS ── */}
          <section style={{ marginTop: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={sectionLabel}>Assignments</span>
              <button onClick={() => setViewAllAssignments(p => !p)} style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--accent)',
              }}>{viewAllAssignments ? 'Show less' : 'View all'}</button>
            </div>

            {assignments.length === 0 && (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <CheckCircle2 size={40} color="var(--text-muted)" />
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: 'var(--text-muted)', marginTop: 8 }}>
                  No assignments yet.
                </p>
              </div>
            )}

            {(viewAllAssignments ? assignments : assignments.filter(a => !a.completed)).map(a => {
              if (deletingAssignId === a.id) return (
                <div key={a.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <DeleteConfirm onCancel={() => setDeletingAssignId(null)} onConfirm={() => deleteAssignment(a.id)} />
                </div>
              )
              const overdue = isOverdue(a.due_date) && !a.completed
              return (
                <div key={a.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  minHeight: 56, padding: '12px 0',
                  borderBottom: '1px solid var(--border)',
                }}>
                  <button onClick={() => toggleAssignment(a)} style={{ background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0 }}>
                    {a.completed
                      ? <CheckCircle size={18} color="var(--accent)" />
                      : <Circle size={18} color="var(--accent)" />}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{
                      fontFamily: 'Inter, sans-serif', fontSize: 15,
                      color: a.completed ? 'var(--text-muted)' : 'var(--text)',
                      textDecoration: a.completed ? 'line-through' : 'none',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>{a.title}</p>
                    {a.due_date && (
                      <p style={{
                        fontFamily: 'Inter, sans-serif', fontSize: 11,
                        color: overdue ? 'var(--danger)' : 'var(--text-muted)', marginTop: 2,
                      }}>Due {fmt(a.due_date)}</p>
                    )}
                  </div>
                  <button onClick={() => openEditAssignment(a)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                    <Pencil size={15} color="var(--text-muted)" />
                  </button>
                  <button onClick={() => setDeletingAssignId(a.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                    <Trash2 size={15} color="var(--text-muted)" />
                  </button>
                </div>
              )
            })}

            {/* Inline add row */}
            <div onClick={openAddAssignment} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              minHeight: 56, padding: '12px 0', cursor: 'pointer',
            }}>
              <Plus size={18} color="var(--accent)" />
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: 'var(--text-muted)', textDecoration: 'none' }}>
                Add an assignment...
              </span>
            </div>
          </section>

          {/* ── NOTES ── */}
          <NotesGrid notes={notes} onNew={newNote} loading={false} navigate={navigate}
            onDelete={deleteNote} deletingNoteId={deletingNoteId} onCancelDelete={() => setDeletingNoteId(null)} />
        </>
      )}

      {/* ── ADD SUBJECT MODAL ── */}
      <Modal open={addSubjectOpen} onClose={() => { setAddSubjectOpen(false); setSubjectName('') }} title="Add subject">
        <Label text="Subject name" />
        <FI value={subjectName} onChange={e => setSubjectName(e.target.value)} placeholder="e.g. Mathematics" />
        <button
          onClick={saveSubject}
          disabled={subjectSubmitting}
          style={{ ...primaryBtn, opacity: subjectSubmitting ? 0.5 : 1, cursor: subjectSubmitting ? 'not-allowed' : 'pointer' }}
        >
          {subjectSubmitting ? 'Saving...' : 'Save'}
        </button>
      </Modal>

      {/* ── ATTENDANCE MODAL ── */}
      <Modal open={!!attendanceModal} onClose={() => setAttendanceModal(null)} title={attendanceModal?.name}>
        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <button onClick={() => markAttendance(true)} disabled={attendanceSubmitting} style={{
            flex: 1, height: 56, borderRadius: 12, border: 'none',
            background: 'var(--accent)', color: '#000',
            fontFamily: 'Inter, sans-serif', fontSize: 15, fontWeight: 600,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            opacity: attendanceSubmitting ? 0.5 : 1,
          }}>
            <CheckCircle size={20} color="#000" /> Present
          </button>
          <button onClick={() => markAttendance(false)} disabled={attendanceSubmitting} style={{
            flex: 1, height: 56, borderRadius: 12, border: 'none',
            background: 'var(--border)', color: 'var(--text)',
            fontFamily: 'Inter, sans-serif', fontSize: 15, fontWeight: 600,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            opacity: attendanceSubmitting ? 0.5 : 1,
          }}>
            <XCircle size={20} color="var(--text)" /> Absent
          </button>
        </div>
      </Modal>

      {/* ── ADD/EDIT ASSIGNMENT MODAL ── */}
      <Modal
        open={!!assignmentModal}
        onClose={() => setAssignmentModal(null)}
        title={assignmentModal === 'add' ? 'Add assignment' : 'Edit assignment'}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <Label text="Assignment title" />
            <FI value={aTitle} onChange={e => setATitle(e.target.value)} placeholder="e.g. Chapter 5 essay" />
          </div>
          <div>
            <Label text="Subject" />
            <select
              value={aSubject}
              onChange={e => setASubject(e.target.value)}
              style={{ ...inputStyle, borderColor: 'var(--border)' }}
            >
              <option value="">No subject</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <Label text="Deadline (optional)" />
            <FI type="date" value={aDue} onChange={e => setADue(e.target.value)} placeholder="No deadline" />
          </div>
        </div>
        <button
          onClick={saveAssignment}
          disabled={aSubmitting}
          style={{ ...primaryBtn, opacity: aSubmitting ? 0.5 : 1, cursor: aSubmitting ? 'not-allowed' : 'pointer' }}
        >
          {aSubmitting ? 'Saving...' : 'Save'}
        </button>
      </Modal>

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
      </div>
    </div>
  )
}
