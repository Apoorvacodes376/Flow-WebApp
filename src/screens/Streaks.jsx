import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Flame, Check, Trophy, Loader2, AlertCircle } from 'lucide-react'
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

function toDateStr(d) { return d.toISOString().split('T')[0] }

function buildWeek() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - 6 + i)
    return d
  })
}

function buildMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startPad = (firstDay.getDay() + 6) % 7
  const cells = []
  for (let i = 0; i < startPad; i++) cells.push(null)
  for (let d = 1; d <= lastDay.getDate(); d++) cells.push(new Date(year, month, d))
  return cells
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December']

export default function Streaks() {
  const navigate = useNavigate()
  const user = useUser()

  const now = new Date()
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())
  const [streakData, setStreakData] = useState(null)
  const [activeDates, setActiveDates] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  async function load() {
    if (!user) return
    setLoading(true)
    setError(false)
    try {
      const [{ data: streak }, { data: logs }, { data: tasks }] = await Promise.all([
        supabase.from('streaks').select('*').eq('user_id', user.id).single(),
        supabase.from('habit_logs').select('logged_date').eq('user_id', user.id),
        supabase.from('tasks').select('updated_at').eq('user_id', user.id).eq('completed', true),
      ])
      setStreakData(streak)
      const dates = new Set()
      ;(logs || []).forEach(l => dates.add(l.logged_date))
      ;(tasks || []).forEach(t => { if (t.updated_at) dates.add(t.updated_at.split('T')[0]) })
      setActiveDates(dates)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [user])

  const week = buildWeek()
  const today = toDateStr(new Date())

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
  }

  const monthGrid = buildMonthGrid(viewYear, viewMonth)
  const current = streakData?.current_streak ?? 0
  const longest = streakData?.longest_streak ?? 0

  return (
    <div className="screen-pad content-narrow" style={{ paddingBottom: 80 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '48px 0 16px' }}>
        <button onClick={() => navigate('/home')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
          <ChevronLeft size={24} color="var(--text)" />
        </button>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: 'var(--text)' }}>
          Your streak
        </h1>
        <div style={{ width: 32 }} />
      </div>
      <div style={{ height: 1, background: 'var(--border)', marginBottom: 32 }} />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
          <Loader2 size={32} color="var(--accent)" className="spin" />
        </div>
      ) : error ? (
        <ErrorCard onRetry={load} />
      ) : (
        <>
          {/* Hero */}
          <div style={{ textAlign: 'center', paddingTop: 8, marginBottom: 40 }}>
            <Flame size={64} color="var(--accent)" />
            <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 64, color: 'var(--accent)', lineHeight: 1.1, marginTop: 8 }}>
              {current}
            </p>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 18, color: 'var(--text-muted)', marginTop: 4 }}>
              day streak
            </p>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>
              Longest streak: {longest} days
            </p>
          </div>

          {/* Weekly view */}
          <section style={{ marginBottom: 32 }}>
            <p style={{ ...sectionLabel, marginBottom: 16 }}>This week</p>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              {week.map((d, i) => {
                const ds = toDateStr(d)
                const isToday = ds === today
                const isFuture = ds > today
                const done = activeDates.has(ds)

                let bg = 'var(--border)'
                let border = 'none'
                let icon = null

                if (isFuture) { bg = 'var(--surface)'; border = '1px solid var(--border)' }
                else if (isToday && done) { bg = 'var(--accent)'; icon = <Flame size={16} color="#000" /> }
                else if (isToday && !done) { bg = 'transparent'; border = '2px solid var(--accent)' }
                else if (done) { bg = 'var(--accent)'; icon = <Check size={16} color="#000" strokeWidth={3} /> }

                return (
                  <div key={ds} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: 'var(--text-muted)' }}>
                      {DAY_LABELS[i]}
                    </span>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: bg, border, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {icon}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Monthly grid */}
          <section style={{ marginBottom: 32 }}>
            <p style={{ ...sectionLabel, marginBottom: 16 }}>This month</p>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <button onClick={prevMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                <ChevronLeft size={20} color="var(--accent)" />
              </button>
              <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, color: 'var(--text)' }}>
                {MONTHS[viewMonth]} {viewYear}
              </span>
              <button onClick={nextMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                <ChevronRight size={20} color="var(--accent)" />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 4 }}>
              {DAY_LABELS.map(d => (
                <div key={d} style={{ textAlign: 'center', fontFamily: 'Inter, sans-serif', fontSize: 11, color: 'var(--text-muted)', padding: '4px 0' }}>{d}</div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px 0' }}>
              {monthGrid.map((date, i) => {
                if (!date) return <div key={`pad-${i}`} />
                const ds = toDateStr(date)
                const isToday = ds === today
                const isFuture = ds > today
                const done = activeDates.has(ds)

                let bg = 'transparent'
                let border = 'none'
                if (!isFuture) {
                  if (isToday) { bg = 'transparent'; border = '2px solid var(--accent)' }
                  else if (done) { bg = 'var(--accent)' }
                  else { bg = 'var(--border)' }
                }

                return (
                  <div key={ds} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 40 }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: bg, border, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {!isFuture && (
                        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: done && !isToday ? '#000' : isToday ? 'var(--accent)' : 'var(--text-muted)' }}>
                          {date.getDate()}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Motivation card */}
          <div style={{ background: 'var(--surface)', borderRadius: 16, padding: 20, display: 'flex', alignItems: 'flex-start', gap: 16 }}>
            <Trophy size={24} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, color: 'var(--text)' }}>Keep it up</p>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                You're on a {current} day streak. Keep showing up every day.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
