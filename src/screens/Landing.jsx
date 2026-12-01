import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flame, Check, BookOpen, User } from 'lucide-react'

// ─── SVG Timer Ring ───────────────────────────────────────────────────────────

const R = 110
const CIRC = 2 * Math.PI * R

function TimerRingVisual() {
  const offset = CIRC * (1 - 0.65)
  return (
    <div style={{ position: 'relative', width: 240, height: 240, margin: '0 auto' }}>
      <svg width="240" height="240" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="120" cy="120" r={R} fill="none" stroke="var(--border)" strokeWidth="10" />
        <circle
          cx="120" cy="120" r={R} fill="none"
          stroke="var(--accent)" strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 4,
      }}>
        <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 44, color: 'var(--text)', lineHeight: 1 }}>
          18:42
        </span>
        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--text-muted)' }}>
          Focus session
        </span>
      </div>
    </div>
  )
}

// ─── Streak Demo Card ─────────────────────────────────────────────────────────

function StreakCard() {
  const states = [true, true, true, true, true, 'today', false]
  return (
    <div style={{
      background: 'var(--bg)', borderRadius: 20, padding: 28,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <Flame size={28} color="var(--accent)" />
        <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: 'var(--accent)' }}>
          14 day streak
        </span>
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {states.map((s, i) => (
          <div key={i} style={{
            width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
            background: s === true ? 'var(--accent)' : s === 'today' ? 'transparent' : '#3D1A1A',
            border: s === 'today' ? '2px solid var(--accent)' : 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {s === true && <Check size={14} color="#000" strokeWidth={3} />}
          </div>
        ))}
      </div>
      <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'var(--text-muted)' }}>
        Keep going — don't break your streak
      </p>
    </div>
  )
}

// ─── Feature list item ────────────────────────────────────────────────────────

function Feature({ text }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
      <Check size={16} color="var(--accent)" style={{ flexShrink: 0 }} />
      <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: 'var(--text)' }}>{text}</span>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function Landing() {
  const navigate = useNavigate()
  const section2Ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80)
    return () => clearTimeout(t)
  }, [])

  function scrollToSection2() {
    section2Ref.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const fadeBase = {
    transition: 'opacity 0.5s ease, transform 0.5s ease',
  }
  const fadeIn = (delay = 0) => ({
    ...fadeBase,
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateY(0)' : 'translateY(16px)',
    transitionDelay: `${delay}ms`,
  })

  return (
    <div style={{ background: 'var(--bg)', overflowX: 'hidden' }}>

      {/* ── NAV ── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
        height: 64,
        background: 'rgba(26,0,0,0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(201,168,76,0.1)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 48px',
      }}>
        <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: 'var(--accent)' }}>
          Fl&#x14D;w
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <button
            onClick={() => navigate('/auth')}
            className="nav-signin"
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontFamily: 'Inter, sans-serif', fontSize: 14, color: 'var(--text-muted)',
            }}
          >
            Sign in
          </button>
          <button
            onClick={() => navigate('/auth')}
            style={{
              height: 40, width: 120, borderRadius: 10,
              background: 'var(--accent)', border: 'none', cursor: 'pointer',
              fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, color: '#000',
            }}
          >
            Get started
          </button>
        </div>
      </nav>

      {/* ── SECTION 1: HERO ── */}
      <section style={{
        minHeight: '100vh',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        textAlign: 'center',
        padding: '80px 24px 60px',
        background: 'radial-gradient(ellipse at 50% 40%, rgba(201,168,76,0.08) 0%, transparent 65%), var(--bg)',
      }}>
        <h1 style={{ ...fadeIn(0), fontFamily: "'Playfair Display', serif", fontSize: 72, color: 'var(--accent)', letterSpacing: 4, lineHeight: 1 }}>
          Fl&#x14D;w
        </h1>
        <div style={{ ...fadeIn(120), width: 80, height: 1, background: 'var(--accent)', margin: '20px auto 0' }} />
        <p style={{ ...fadeIn(240), fontFamily: 'Inter, sans-serif', fontSize: 20, color: 'var(--text-muted)', marginTop: 16 }}>
          Your space to do more.
        </p>
        <p style={{ ...fadeIn(300), fontFamily: 'Inter, sans-serif', fontSize: 16, color: 'var(--text-muted)', opacity: 0.7, marginTop: 8 }}>
          One workspace for students who mean it.
        </p>
        <div style={{ ...fadeIn(420), display: 'flex', gap: 16, marginTop: 40, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            onClick={() => navigate('/auth')}
            style={{
              height: 52, width: 180, borderRadius: 12,
              background: 'var(--accent)', border: 'none', cursor: 'pointer',
              fontFamily: 'Inter, sans-serif', fontSize: 15, fontWeight: 600, color: '#000',
            }}
          >
            Get started free
          </button>
          <button
            onClick={scrollToSection2}
            style={{
              height: 52, width: 180, borderRadius: 12,
              background: 'transparent', border: '1px solid var(--accent)', cursor: 'pointer',
              fontFamily: 'Inter, sans-serif', fontSize: 15, color: 'var(--accent)',
            }}
          >
            See how it works
          </button>
        </div>
        <p style={{ ...fadeIn(480), fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--text-muted)', opacity: 0.6, marginTop: 16 }}>
          No credit card required · Free forever
        </p>
      </section>

      {/* ── SECTION 2: STREAK ── */}
      <section ref={section2Ref} style={{
        background: 'var(--surface)',
        padding: '80px 48px',
      }}>
        <div style={{
          maxWidth: 960, margin: '0 auto',
          display: 'flex', gap: 64, alignItems: 'center',
          flexWrap: 'wrap',
        }}>
          <div style={{ flex: '1 1 300px' }}>
            <p style={{
              fontFamily: 'Inter, sans-serif', fontSize: 11, color: 'var(--accent)',
              letterSpacing: 2, textTransform: 'uppercase',
            }}>
              Stay consistent
            </p>
            <h2 style={{
              fontFamily: "'Playfair Display', serif", fontSize: 40, color: 'var(--text)',
              marginTop: 12, lineHeight: 1.2,
            }}>
              Build habits that stick.
            </h2>
            <p style={{
              fontFamily: 'Inter, sans-serif', fontSize: 16, color: 'var(--text-muted)',
              marginTop: 16, lineHeight: '26px',
            }}>
              Flōw tracks your daily streak just like Duolingo — keeping you accountable without the pressure.
            </p>
          </div>
          <div style={{ flex: '1 1 280px' }}>
            <StreakCard />
          </div>
        </div>
      </section>

      {/* ── SECTION 3: TWO WORKSPACES ── */}
      <section style={{ background: 'var(--bg)', padding: '80px 48px' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 40, color: 'var(--text)' }}>
            Everything in one place.
          </h2>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 16, color: 'var(--text-muted)', marginTop: 8 }}>
            Two workspaces. Zero clutter.
          </p>
        </div>
        <div style={{
          maxWidth: 900, margin: '0 auto',
          display: 'flex', gap: 24, flexWrap: 'wrap',
        }}>
          {/* Study card */}
          <div style={{
            flex: '1 1 300px',
            background: 'var(--surface)', borderRadius: 20, padding: 36,
            borderTop: '3px solid var(--accent)',
          }}>
            <BookOpen size={36} color="var(--accent)" />
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: 'var(--text)', marginTop: 16 }}>
              Study
            </h3>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: 'var(--text-muted)', marginTop: 8 }}>
              Built for students who want to stay on top.
            </p>
            <div style={{ marginTop: 24 }}>
              <Feature text="Attendance tracking with percentage" />
              <Feature text="Assignment deadlines that actually remind you" />
              <Feature text="Built-in Pomodoro focus timer" />
              <Feature text="Subject-wise notes" />
            </div>
          </div>
          {/* Personal card */}
          <div style={{
            flex: '1 1 300px',
            background: 'var(--surface)', borderRadius: 20, padding: 36,
            borderTop: '3px solid var(--accent)',
          }}>
            <User size={36} color="var(--accent)" />
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: 'var(--text)', marginTop: 16 }}>
              Personal
            </h3>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: 'var(--text-muted)', marginTop: 8 }}>
              For the life outside the classroom.
            </p>
            <div style={{ marginTop: 24 }}>
              <Feature text="Daily task list with deadlines" />
              <Feature text="Habit tracking with streaks" />
              <Feature text="Personal reminders" />
              <Feature text="Private notes" />
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 4: FOCUS TIMER ── */}
      <section style={{ background: 'var(--surface)', padding: '80px 48px' }}>
        <div style={{
          maxWidth: 1000, margin: '0 auto',
          display: 'flex', gap: 64, alignItems: 'center',
          flexWrap: 'wrap',
        }}>
          <div style={{ flex: '55 1 280px' }}>
            <p style={{
              fontFamily: 'Inter, sans-serif', fontSize: 11, color: 'var(--accent)',
              letterSpacing: 2, textTransform: 'uppercase',
            }}>
              Deep work
            </p>
            <h2 style={{
              fontFamily: "'Playfair Display', serif", fontSize: 40, color: 'var(--text)',
              marginTop: 12, lineHeight: 1.2,
            }}>
              Focus without the friction.
            </h2>
            <p style={{
              fontFamily: 'Inter, sans-serif', fontSize: 16, color: 'var(--text-muted)',
              marginTop: 16, lineHeight: '26px',
            }}>
              The built-in Pomodoro timer keeps you in flow. No app-switching, no distractions.
            </p>
            <button
              onClick={() => navigate('/auth')}
              style={{
                marginTop: 32, height: 48, width: 160, borderRadius: 12,
                background: 'var(--accent)', border: 'none', cursor: 'pointer',
                fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, color: '#000',
              }}
            >
              Try the timer
            </button>
          </div>
          <div style={{ flex: '45 1 240px', display: 'flex', justifyContent: 'center' }}>
            <TimerRingVisual />
          </div>
        </div>
      </section>

      {/* ── SECTION 5: CTA ── */}
      <section style={{
        background: 'radial-gradient(ellipse at 50% 0%, rgba(201,168,76,0.08) 0%, transparent 65%), var(--bg)',
        padding: '100px 48px',
        textAlign: 'center',
      }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 48, color: 'var(--text)' }}>
          Ready to get in flow?
        </h2>
        <p style={{
          fontFamily: 'Inter, sans-serif', fontSize: 17, color: 'var(--text-muted)',
          marginTop: 16, maxWidth: 480, margin: '16px auto 0',
        }}>
          Join students who use Flōw to study smarter and live better.
        </p>
        <button
          onClick={() => navigate('/auth')}
          style={{
            marginTop: 40, height: 52, width: 180, borderRadius: 12,
            background: 'var(--accent)', border: 'none', cursor: 'pointer',
            fontFamily: 'Inter, sans-serif', fontSize: 15, fontWeight: 600, color: '#000',
            display: 'inline-block',
          }}
        >
          Get started free
        </button>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{
        background: 'var(--surface)',
        borderTop: '1px solid var(--border)',
        padding: '32px 48px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexWrap: 'wrap', gap: 16,
      }}>
        <div>
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: 'var(--accent)' }}>
            Fl&#x14D;w
          </span>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            Built for the Embarko Student Challenge
          </p>
        </div>
        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--accent)' }}>
          #DeployWithEmbarko
        </span>
      </footer>

      {/* Mobile nav styles */}
      <style>{`
        @media (max-width: 600px) {
          .nav-signin { display: none !important; }
          nav { padding: 0 20px !important; }
        }
      `}</style>
    </div>
  )
}
