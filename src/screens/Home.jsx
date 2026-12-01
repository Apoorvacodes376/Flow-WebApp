import React, { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell, Menu, Flame, Check, BookOpen, User,
  ArrowRight, Timer, Plus, FileText, CalendarDays, X,
  Loader2, AlertCircle, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { supabase } from '../supabase'
import Toast from '../components/Toast'

// ─── helpers ────────────────────────────────────────────────────────────────

function greeting(name) {
  const h = new Date().getHours()
  const part = h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'
  return `Good ${part}${name ? `, ${name.split(' ')[0]}` : ''}`
}

function formatDate(d) {
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
}

function toDateStr(d) {
  return d.toISOString().split('T')[0]
}

function daysBetween(a, b) {
  return Math.round((b - a) / 86400000)
}

// ─── Error card ──────────────────────────────────────────────────────────────

function ErrorCard({ onRetry }) {
  return (
    <div style={{
      background: 'var(--surface)', borderRadius: 16, padding: 20,
      textAlign: 'center', margin: '48px 20px',
    }}>
      <AlertCircle size={24} color="var(--danger)" style={{ marginBottom: 8 }} />
      <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: 'var(--text)', marginBottom: 16 }}>
        Something went wrong.
      </p>
      <button onClick={onRetry} style={{
        height: 36, padding: '0 20px', borderRadius: 8,
        background: 'var(--accent)', border: 'none',
        color: '#000', fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, cursor: 'pointer',
      }}>Try again</button>
    </div>
  )
}

// ─── 7-day circles ──────────────────────────────────────────────────────────

function WeekCircles({ streakData }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - 6 + i)
    return d
  })

  const lastActive = streakData?.last_active_date
    ? new Date(streakData.last_active_date + 'T00:00:00')
    : null
  const streak = streakData?.current_streak ?? 0

  return (
    <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
      {days.map((d, i) => {
        const isToday = d.getTime() === today.getTime()
        const isFuture = d > today

        let completed = false
        if (lastActive && !isFuture) {
          const diffFromLast = daysBetween(d, lastActive)
          completed = diffFromLast >= 0 && diffFromLast < streak
        }

        let bg = 'var(--border)'
        let border = 'none'
        if (isFuture) { bg = 'var(--surface)'; border = '1px solid var(--border)' }
        else if (isToday && completed) { bg = 'var(--accent)'; border = 'none' }
        else if (isToday && !completed) { bg = 'transparent'; border = '2px solid var(--accent)' }
        else if (completed) { bg = 'var(--accent)'; border = 'none' }

        return (
          <div key={i} style={{
            width: 32, height: 32, borderRadius: '50%',
            background: bg, border,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            {isToday && completed && <Check size={14} color="#000" strokeWidth={3} />}
          </div>
        )
      })}
    </div>
  )
}

// ─── Mini calendar panel (same logic as Calendar screen) ────────────────────

const CAL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const CAL_MONTHS = ['January','February','March','April','May','June',
                    'July','August','September','October','November','December']

function buildGrid(year, month) {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startPad = (firstDay.getDay() + 6) % 7
  const cells = []
  for (let i = 0; i < startPad; i++) cells.push(null)
  for (let d = 1; d <= lastDay.getDate(); d++) cells.push(new Date(year, month, d))
  return cells
}

function CalendarPanel({ userId }) {
  const now = new Date()
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())
  const [filter, setFilter] = useState('All')
  const [selectedDate, setSelectedDate] = useState(null)
  const [assignments, setAssignments] = useState([])
  const [tasks, setTasks] = useState([])

  useEffect(() => {
    if (!userId) return
    async function load() {
      const [{ data: a }, { data: t }] = await Promise.all([
        supabase.from('assignments').select('id,title,due_date,completed').eq('user_id', userId),
        supabase.from('tasks').select('id,title,due_date,completed').eq('user_id', userId),
      ])
      setAssignments(a || [])
      setTasks(t || [])
    }
    load()
  }, [userId])

  const allItems = useMemo(() => {
    const a = (filter !== 'Personal' ? assignments : []).filter(x => x.due_date).map(x => ({ ...x, workspace: 'study' }))
    const t = (filter !== 'Study' ? tasks : []).filter(x => x.due_date).map(x => ({ ...x, workspace: 'personal' }))
    return [...a, ...t].sort((x, y) => x.due_date.localeCompare(y.due_date))
  }, [assignments, tasks, filter])

  const dottedDates = useMemo(() => new Set(allItems.map(x => x.due_date)), [allItems])

  const upcomingItems = useMemo(() => {
    if (!selectedDate) return allItems.slice(0, 5)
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
  const today = toDateStr(new Date())

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '0 0 24px' }}>
      {/* Filter toggle */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['All', 'Study', 'Personal'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            height: 30, padding: '0 14px', borderRadius: 8, cursor: 'pointer',
            fontFamily: 'Inter, sans-serif', fontSize: 12,
            background: filter === f ? 'var(--accent)' : 'transparent',
            border: filter === f ? 'none' : '1px solid var(--accent)',
            color: filter === f ? '#000' : 'var(--accent)',
            fontWeight: filter === f ? 600 : 400,
          }}>{f}</button>
        ))}
      </div>

      {/* Month nav */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <button onClick={prevMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
          <ChevronLeft size={18} color="var(--accent)" />
        </button>
        <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, color: 'var(--text)' }}>
          {CAL_MONTHS[viewMonth]} {viewYear}
        </span>
        <button onClick={nextMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
          <ChevronRight size={18} color="var(--accent)" />
        </button>
      </div>

      {/* Day headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 4 }}>
        {CAL_DAYS.map(d => (
          <div key={d} style={{
            textAlign: 'center', fontFamily: 'Inter, sans-serif',
            fontSize: 10, color: 'var(--text-muted)', padding: '2px 0',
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
            <div key={ds} onClick={() => setSelectedDate(isSelected ? null : ds)}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 40, cursor: 'pointer', gap: 2 }}>
              <div style={{
                width: 30, height: 30, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: isToday ? 'var(--accent)' : 'transparent',
                border: isSelected && !isToday ? '2px solid var(--accent)' : 'none',
              }}>
                <span style={{
                  fontFamily: 'Inter, sans-serif', fontSize: 12,
                  fontWeight: isToday ? 700 : 400,
                  color: isToday ? '#000' : isPast ? 'var(--text-muted)' : 'var(--text)',
                }}>{date.getDate()}</span>
              </div>
              {hasDot && <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--accent)' }} />}
            </div>
          )
        })}
      </div>

      {/* Upcoming */}
      {upcomingItems.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            {selectedDate ? selectedDate : 'Upcoming'}
          </p>
          {upcomingItems.map(item => (
            <div key={item.id} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 0', borderBottom: '1px solid var(--border)',
            }}>
              <div style={{ width: 3, alignSelf: 'stretch', background: 'var(--accent)', borderRadius: 2, flexShrink: 0 }} />
              {item.workspace === 'study'
                ? <BookOpen size={14} color="var(--text-muted)" />
                : <User size={14} color="var(--text-muted)" />}
              <p style={{
                fontFamily: 'Inter, sans-serif', fontSize: 13,
                color: item.completed ? 'var(--text-muted)' : 'var(--text)',
                textDecoration: item.completed ? 'line-through' : 'none',
                flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>{item.title}</p>
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>
                {item.due_date}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Slide-in dashboard ──────────────────────────────────────────────────────

function Dashboard({ open, onClose, userId }) {
  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.5)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.28s ease-out',
          zIndex: 200,
        }}
      />
      <div style={{
        position: 'fixed', top: 0, right: 0,
        width: '85vw', maxWidth: 400,
        height: '100vh',
        background: 'var(--surface)',
        borderLeft: '1px solid var(--accent)',
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.28s ease-out',
        zIndex: 201,
        display: 'flex',
        flexDirection: 'column',
        padding: 24,
        gap: 16,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: 'var(--text)' }}>
            Calendar
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={22} color="var(--text-muted)" />
          </button>
        </div>
        {open && <CalendarPanel userId={userId} />}
      </div>
    </>
  )
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function Home() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [streakData, setStreakData] = useState(null)
  const [dashOpen, setDashOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [userId, setUserId] = useState(null)

  async function init() {
    setLoading(true)
    setError(false)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return
      const uid = session.user.id
      setUserId(uid)

      const [{ data: prof }, { data: streak }] = await Promise.all([
        supabase.from('profiles').select('full_name').eq('id', uid).single(),
        supabase.from('streaks').select('*').eq('user_id', uid).single(),
      ])
      setProfile(prof)

      const today = toDateStr(new Date())

      if (!streak) {
        const newStreak = { user_id: uid, current_streak: 1, longest_streak: 1, last_active_date: today }
        await supabase.from('streaks').insert(newStreak)
        setStreakData(newStreak)
      } else {
        const last = streak.last_active_date
        if (last === today) {
          setStreakData(streak)
        } else {
          const yesterday = toDateStr(new Date(Date.now() - 86400000))
          const updated = last === yesterday
            ? { current_streak: streak.current_streak + 1, longest_streak: Math.max(streak.longest_streak, streak.current_streak + 1), last_active_date: today }
            : { current_streak: 1, longest_streak: streak.longest_streak, last_active_date: today }
          await supabase.from('streaks').update(updated).eq('user_id', uid)
          setStreakData({ ...streak, ...updated })
        }
      }
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { init() }, [])

  const chipStyle = {
    display: 'inline-flex', alignItems: 'center', gap: 8,
    height: 36, padding: '0 16px', borderRadius: 8, flexShrink: 0,
    background: 'var(--surface)', border: '1px solid var(--border)',
    color: 'var(--text)', fontFamily: 'Inter, sans-serif', fontSize: 13,
    cursor: 'pointer', whiteSpace: 'nowrap',
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Loader2 size={32} color="var(--accent)" className="spin" />
      </div>
    )
  }

  if (error) {
    return <ErrorCard onRetry={init} />
  }

  return (
    <div className="screen-pad" style={{ paddingTop: 48, minHeight: '100vh' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 22, color: 'var(--text)', lineHeight: 1.2,
          }}>
            {greeting(profile?.full_name)}
          </h1>
          <p style={{
            fontFamily: 'Inter, sans-serif', fontSize: 13,
            color: 'var(--text-muted)', marginTop: 4,
          }}>
            {formatDate(new Date())}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 16, paddingTop: 4 }}>
          <Bell size={24} color="var(--accent)" style={{ cursor: 'pointer' }} />
          <Menu size={24} color="var(--accent)" style={{ cursor: 'pointer' }} onClick={() => setDashOpen(true)} />
        </div>
      </div>

      <div className="content-center">
      {/* Streak banner */}
      <div onClick={() => navigate('/streaks')} style={{
        background: 'var(--surface)', borderRadius: 16,
        padding: 20, marginTop: 20, cursor: 'pointer',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Flame size={28} color="var(--accent)" />
          <span style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 20, color: 'var(--accent)',
          }}>
            {streakData?.current_streak ?? 0} day streak
          </span>
        </div>
        <WeekCircles streakData={streakData} />
        <p style={{
          fontFamily: 'Inter, sans-serif', fontSize: 12,
          color: 'var(--text-muted)', marginTop: 12,
        }}>
          Keep going — don't break your streak
        </p>
      </div>

      {/* Workspace cards */}
      <div className="home-workspace-row" style={{ display: 'flex', gap: 16, marginTop: 16 }}>
        {[
          { icon: BookOpen, title: 'Study', sub: 'Attendance · Assignments · Notes', path: '/study' },
          { icon: User, title: 'Personal', sub: 'Tasks · Habits · Notes', path: '/personal' },
        ].map(({ icon: Icon, title, sub, path }) => (
          <div
            key={path}
            onClick={() => navigate(path)}
            onMouseEnter={e => e.currentTarget.style.border = '1px solid var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.border = '1px solid transparent'}
            style={{
              flex: 1, background: 'var(--surface)', borderRadius: 16,
              padding: 20, minHeight: 160, cursor: 'pointer',
              border: '1px solid transparent', transition: 'border 0.2s',
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            }}
          >
            <div>
              <Icon size={26} color="var(--accent)" />
              <p style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 18, color: 'var(--text)', marginTop: 12,
              }}>{title}</p>
              <p style={{
                fontFamily: 'Inter, sans-serif', fontSize: 12,
                color: 'var(--text-muted)', marginTop: 6,
              }}>{sub}</p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <ArrowRight size={16} color="var(--accent)" />
            </div>
          </div>
        ))}
      </div>

      {/* Focus timer card */}
      <div style={{
        background: 'var(--surface)', borderRadius: 16,
        padding: 20, marginTop: 16,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Timer size={18} color="var(--accent)" />
            <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'var(--text-muted)' }}>
              Focus timer
            </span>
          </div>
          <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: 'var(--text)' }}>
            25 min focus
          </p>
        </div>
        <button
          onClick={() => navigate('/timer')}
          style={{
            width: 80, height: 36, borderRadius: 12,
            background: 'var(--accent)', border: 'none',
            color: '#000', fontFamily: 'Inter, sans-serif',
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
          }}
        >
          Start
        </button>
      </div>

      {/* Quick actions */}
      <div style={{
        display: 'flex', gap: 8, marginTop: 16,
        overflowX: 'auto', paddingBottom: 8,
        scrollbarWidth: 'none',
      }}>
        {[
          {
            label: '+ Add task', icon: Plus,
            action: () => navigate('/personal', { state: { openAddTask: true } }),
          },
          {
            label: 'New note', icon: FileText,
            action: async () => {
              const { data: { session } } = await supabase.auth.getSession()
              if (!session) return
              const { data } = await supabase.from('notes').insert({
                user_id: session.user.id, workspace: 'personal',
                title: 'Untitled note', content: '',
              }).select().single()
              if (data) navigate(`/note/${data.id}`)
            },
          },
          { label: 'Start timer',   icon: Timer,        action: () => navigate('/timer')    },
          { label: 'Open calendar', icon: CalendarDays, action: () => navigate('/calendar') },
        ].map(({ label, icon: Icon, action }) => (
          <button key={label} onClick={action} style={chipStyle}>
            <Icon size={16} color="var(--accent)" />
            {label}
          </button>
        ))}
      </div>

      <Dashboard open={dashOpen} onClose={() => setDashOpen(false)} userId={userId} />
      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
      </div>
    </div>
  )
}
