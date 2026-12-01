import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Play, Pause, RotateCcw, SkipForward, Pencil, Check } from 'lucide-react'

// ─── constants ────────────────────────────────────────────────────────────────

const LS = { focus: 'flow_focus_duration', short: 'flow_short_break', long: 'flow_long_break' }
const DEFAULTS = { focus: 25, short: 5, long: 15 }

const SESSION_TYPES = ['focus', 'short', 'focus', 'short', 'focus', 'short', 'focus', 'long']
const SESSION_LABELS = { focus: 'Focus session', short: 'Short break', long: 'Long break' }

function loadDurations() {
  return {
    focus: parseInt(localStorage.getItem(LS.focus)) || DEFAULTS.focus,
    short: parseInt(localStorage.getItem(LS.short)) || DEFAULTS.short,
    long:  parseInt(localStorage.getItem(LS.long))  || DEFAULTS.long,
  }
}

function pad(n) { return String(n).padStart(2, '0') }

function beep() {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.5)
  } catch (_) {}
}

function notify(msg) {
  if (Notification.permission === 'granted') {
    new Notification('Fl\u014dw', { body: msg })
  }
}

// ─── SVG ring ─────────────────────────────────────────────────────────────────

const R = 120
const CIRC = 2 * Math.PI * R

function TimerRing({ remaining, total, label }) {
  const progress = total > 0 ? remaining / total : 1
  const offset = CIRC * (1 - progress)
  const mm = Math.floor(remaining / 60)
  const ss = remaining % 60

  return (
    <div style={{ position: 'relative', width: 280, height: 280, margin: '0 auto' }}>
      <svg width="280" height="280" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="140" cy="140" r={R} fill="none" stroke="var(--border)" strokeWidth="10" />
        <circle
          cx="140" cy="140" r={R} fill="none"
          stroke="var(--accent)" strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.5s linear' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 4,
      }}>
        <span style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: 52, color: 'var(--text)', lineHeight: 1,
        }}>
          {pad(mm)}:{pad(ss)}
        </span>
        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'var(--text-muted)' }}>
          {label}
        </span>
      </div>
    </div>
  )
}

// ─── Duration chip ────────────────────────────────────────────────────────────

function DurationChip({ label, value, onSave }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(String(value))

  function confirm() {
    const n = parseInt(draft)
    if (n > 0) onSave(n)
    setEditing(false)
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      height: 36, padding: '0 12px', borderRadius: 12,
      background: 'var(--surface)', border: '1px solid var(--accent)',
      flexShrink: 0,
    }}>
      {editing ? (
        <>
          <input
            type="number"
            value={draft}
            onChange={e => setDraft(e.target.value)}
            style={{
              width: 40, background: 'none', border: 'none',
              borderBottom: '1px solid var(--accent)',
              color: 'var(--text)', fontFamily: 'Inter, sans-serif',
              fontSize: 14, outline: 'none', textAlign: 'center',
            }}
            autoFocus
          />
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'var(--text-muted)' }}>
            min
          </span>
          <button onMouseDown={confirm} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            <Check size={14} color="var(--accent)" />
          </button>
        </>
      ) : (
        <>
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'var(--text)' }}>
            {label} · {value} min
          </span>
          <button onClick={() => setEditing(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            <Pencil size={12} color="var(--accent)" />
          </button>
        </>
      )}
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function Timer() {
  const navigate = useNavigate()
  const [durations, setDurations] = useState(loadDurations)
  const [sessionIdx, setSessionIdx] = useState(0)
  const [completedSessions, setCompletedSessions] = useState(0)
  const [playing, setPlaying] = useState(false)

  const sessionType = SESSION_TYPES[sessionIdx % SESSION_TYPES.length]
  const totalSecs = durations[sessionType] * 60
  const [remaining, setRemaining] = useState(totalSecs)

  const intervalRef = useRef(null)
  const remainingRef = useRef(remaining)
  remainingRef.current = remaining

  // reset remaining when session type or durations change
  useEffect(() => {
    setRemaining(durations[sessionType] * 60)
    setPlaying(false)
    clearInterval(intervalRef.current)
  }, [sessionIdx, durations])

  const advance = useCallback(() => {
    beep()
    notify(`${SESSION_LABELS[sessionType]} complete!`)
    setCompletedSessions(p => p + 1)
    setSessionIdx(p => p + 1)
  }, [sessionType])

  useEffect(() => {
    if (playing) {
      intervalRef.current = setInterval(() => {
        const next = remainingRef.current - 1
        if (next <= 0) {
          clearInterval(intervalRef.current)
          setRemaining(0)
          setPlaying(false)
          advance()
        } else {
          setRemaining(next)
        }
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [playing, advance])

  function handlePlay() {
    if (!playing && Notification.permission === 'default') {
      Notification.requestPermission()
    }
    setPlaying(p => !p)
  }

  function handleReset() {
    setPlaying(false)
    setRemaining(durations[sessionType] * 60)
  }

  function handleSkip() {
    setPlaying(false)
    setSessionIdx(p => p + 1)
  }

  function saveDuration(key, val) {
    localStorage.setItem(LS[key], val)
    setDurations(p => ({ ...p, [key]: val }))
  }

  const circleBtn = (size, bg, onClick, children) => (
    <button onClick={onClick} style={{
      width: size, height: size, borderRadius: '50%',
      background: bg, border: 'none', cursor: 'pointer',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      {children}
    </button>
  )

  return (
    <div className="screen-pad content-timer" style={{ paddingBottom: 80 }}>

      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '48px 0 16px',
      }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
          <ChevronLeft size={24} color="var(--text)" />
        </button>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: 'var(--text)' }}>
          Focus timer
        </h1>
        <div style={{ width: 32 }} />
      </div>
      <div style={{ height: 1, background: 'var(--border)', marginBottom: 40 }} />

      {/* Ring */}
      <TimerRing
        remaining={remaining}
        total={durations[sessionType] * 60}
        label={SESSION_LABELS[sessionType]}
      />

      {/* Session dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
        {Array.from({ length: 4 }, (_, i) => {
          const done = i < completedSessions
          const current = i === completedSessions % 4
          return (
            <div key={i} style={{
              width: 10, height: 10, borderRadius: '50%',
              background: done ? 'var(--accent)' : 'var(--border)',
              border: current && !done ? '2px solid var(--accent)' : 'none',
            }} />
          )
        })}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, marginTop: 40 }}>
        {circleBtn(48, 'var(--surface)', handleReset, <RotateCcw size={20} color="var(--accent)" />)}
        {circleBtn(68, 'var(--accent)', handlePlay,
          playing
            ? <Pause size={28} color="#000" />
            : <Play size={28} color="#000" style={{ marginLeft: 3 }} />
        )}
        {circleBtn(48, 'var(--surface)', handleSkip, <SkipForward size={20} color="var(--accent)" />)}
      </div>

      {/* Duration chips */}
      <div className="no-scrollbar" style={{
        display: 'flex', gap: 8, marginTop: 40,
        overflowX: 'auto', justifyContent: 'center',
      }}>
        <DurationChip label="Focus"      value={durations.focus} onSave={v => saveDuration('focus', v)} />
        <DurationChip label="Short break" value={durations.short} onSave={v => saveDuration('short', v)} />
        <DurationChip label="Long break"  value={durations.long}  onSave={v => saveDuration('long', v)}  />
      </div>
    </div>
  )
}
