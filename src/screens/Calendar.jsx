import React, { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, BookOpen, User, Loader2, AlertCircle } from 'lucide-react'
import { supabase } from '../supabase'
import { useUser } from '../hooks/useUser'
import { sectionLabel } from '../styles/shared'

function ErrorCard({ onRetry }) {
  return (
    <div style={{ background: 'var(--surface)', borderRadius: 16, padding: 20, textAlign: 'center', margin: '48px 0' }}>
      <AlertCircle size={24} color="var(--danger)" style={{ marginBottom: 8 }} />
      <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: 'var(--text)', marginBottom: 16 }}>Something went wrong.</p>
      <button onClick={onRetry} style={{ height: 36, padding: '0 20px', borderRadius: 8, background: 'var(--accent)', border: 'none', color: '#000', fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Try again</button>
    </div>
  )
}

function toDateStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function todayStr() { return toDateStr(new Date()) }
function fmtDue(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}
function isOverdue(dateStr) {
  if (!dateStr) return false
  return dateStr < todayStr()
}

function buildGrid(year, month) {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startPad = (firstDay.getDay() + 6) % 7
  const cells = []
  for (let i = 0; i < startPad; i++) cells.push(null)
  for (let d = 1; d <= lastDay.getDate(); d++) cells.push(new Date(year, month, d))
  return cells
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December']

export default function Calendar() {
  const navigate = useNavigate()
  const user = useUser()

  const now = new Date()
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())
  const [filter, setFilter] = useState('All')
  const [selectedDate, setSelectedDate] = useState(null)
  const [assignments, setAssignments] = useState([])
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  async function load() {
    if (!user) return
    setLoading(true)
    setError(false)
    try {
      const [{ data: a, error: e1 }, { data: t, error: e2 }] = await Promise.all([
        supabase.from('assignments').select('id,title,due_date,completed,subject_id').eq('user_id', user.id),
        supabase.from('tasks').select('id,title,due_date,completed').eq('user_id', user.id),
      ])
      if (e1 || e2) throw new Error()
      setAssignments(a || [])
      setTasks(t || [])
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [user])

  const allItems = useMemo(() => {
    const a = (filter !== 'Personal' ? assignments : []).filter(x => x.due_date).map(x => ({ ...x, workspace: 'study' }))
    const t = (filter !== 'Study' ? tasks : []).filter(x => x.due_date).map(x => ({ ...x, workspace: 'personal' }))
    return [...a, ...t].sort((x, y) => x.due_date.localeCompare(y.due_date))
  }, [assignments, tasks, filter])

  const dottedDates = useMemo(() => new Set(allItems.map(x => x.due_date)), [allItems])

  const upcomingItems = useMemo(() => {
    if (!selectedDate) return allItems
    return allItems.filter(x => x.due_date === selectedDate)
  }, [allItems, selectedDate])

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
  }

  const grid = buildGrid(viewYear, viewMonth)
  const today = todayStr()

  return (
    <div className="screen-pad" style={{ paddingBottom: 80 }}>

      {/* Header */}
      <div style={{ padding: '48px 0 16px', textAlign: 'center' }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: 'var(--text)' }}>
          Calendar
        </h1>
      </div>
      <div style={{ height: 1, background: 'var(--border)', marginBottom: 20 }} />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
          <Loader2 size={32} color="var(--accent)" className="spin" />
        </div>
      ) : error ? (
        <ErrorCard onRetry={load} />
      ) : (
        <>
          {/* Filter toggle */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {['All', 'Study', 'Personal'].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                height: 32, padding: '0 16px', borderRadius: 8, cursor: 'pointer',
                fontFamily: 'Inter, sans-serif', fontSize: 13,
                background: filter === f ? 'var(--accent)' : 'transparent',
                border: filter === f ? 'none' : '1px solid var(--accent)',
                color: filter === f ? '#000' : 'var(--accent)',
                fontWeight: filter === f ? 600 : 400,
              }}>{f}</button>
            ))}
          </div>

          <div className="calendar-layout">
          <div className="calendar-col-left">
          {/* Month nav */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <button onClick={prevMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
              <ChevronLeft size={20} color="var(--accent)" />
            </button>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: 'var(--text)' }}>
              {MONTHS[viewMonth]} {viewYear}
            </h2>
            <button onClick={nextMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
              <ChevronRight size={20} color="var(--accent)" />
            </button>
          </div>

          {/* Day headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 4 }}>
            {DAYS.map(d => (
              <div key={d} style={{
                textAlign: 'center', fontFamily: 'Inter, sans-serif',
                fontSize: 11, color: 'var(--text-muted)', padding: '4px 0',
              }}>{d}</div>
            ))}
          </div>

          {/* Date grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px 0' }}>
            {grid.map((date, i) => {
              if (!date) return <div key={`pad-${i}`} />
              const ds = toDateStr(date)
              const isToday = ds === today
              const isPast = ds < today
              const isSelected = ds === selectedDate
              const hasDot = dottedDates.has(ds)
              return (
                <div key={ds} onClick={() => setSelectedDate(isSelected ? null : ds)} style={{
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center',
                  height: 48, cursor: 'pointer', gap: 3,
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: isToday ? 'var(--accent)' : 'transparent',
                    border: isSelected && !isToday ? '2px solid var(--accent)' : 'none',
                  }}>
                    <span style={{
                      fontFamily: 'Inter, sans-serif', fontSize: 14,
                      fontWeight: isToday ? 700 : 400,
                      color: isToday ? '#000' : isPast ? 'var(--text-muted)' : 'var(--text)',
                    }}>{date.getDate()}</span>
                  </div>
                  {hasDot && <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--accent)' }} />}
                </div>
              )
            })}
          </div>
          </div>

          {/* Upcoming */}
          <div className="calendar-col-right">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={sectionLabel}>Upcoming</span>
              {selectedDate && (
                <button onClick={() => setSelectedDate(null)} style={{
                  background: 'transparent', border: '1px solid var(--accent)',
                  borderRadius: 8, padding: '2px 8px', cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif', fontSize: 11, color: 'var(--accent)',
                }}>Clear</button>
              )}
            </div>

            {upcomingItems.length === 0 ? (
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: '24px 0' }}>
                Nothing scheduled.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {upcomingItems.map(item => {
                  const overdue = isOverdue(item.due_date) && !item.completed
                  return (
                    <div key={item.id} style={{
                      display: 'flex', alignItems: 'center', gap: 12,
                      padding: '12px 0', borderBottom: '1px solid var(--border)',
                    }}>
                      <div style={{ width: 3, alignSelf: 'stretch', background: 'var(--accent)', borderRadius: 2, flexShrink: 0 }} />
                      {item.workspace === 'study'
                        ? <BookOpen size={16} color="var(--text-muted)" />
                        : <User size={16} color="var(--text-muted)" />}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{
                          fontFamily: 'Inter, sans-serif', fontSize: 14,
                          color: item.completed ? 'var(--text-muted)' : 'var(--text)',
                          textDecoration: item.completed ? 'line-through' : 'none',
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>{item.title}</p>
                        <p style={{
                          fontFamily: 'Inter, sans-serif', fontSize: 11,
                          color: overdue ? 'var(--danger)' : 'var(--text-muted)', marginTop: 2,
                        }}>{fmtDue(item.due_date)}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
          </div>
        </>
      )}
    </div>
  )
}
