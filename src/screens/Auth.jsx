import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Globe } from 'lucide-react'
import { supabase } from '../supabase'
import Toast from '../components/Toast'

const inputStyle = {
  width: '100%',
  height: 48,
  background: 'var(--bg)',
  border: '1px solid var(--border)',
  borderRadius: 12,
  color: 'var(--text)',
  fontFamily: 'Inter, sans-serif',
  fontSize: 15,
  padding: '0 16px',
  outline: 'none',
}

function Input({ label, type = 'text', value, onChange, placeholder, error, suffix }) {
  const [focused, setFocused] = useState(false)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'var(--text-muted)' }}>
        {label}
      </label>
      <div style={{ position: 'relative' }}>
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            ...inputStyle,
            borderColor: focused ? 'var(--accent)' : error ? 'var(--danger)' : 'var(--border)',
            transition: 'border-color 0.2s',
            paddingRight: suffix ? 48 : 16,
          }}
        />
        {suffix && (
          <div style={{
            position: 'absolute', right: 14, top: '50%',
            transform: 'translateY(-50%)', cursor: 'pointer',
            color: 'var(--text-muted)', display: 'flex',
          }}>
            {suffix}
          </div>
        )}
      </div>
      {error && (
        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--danger)' }}>
          {error}
        </span>
      )}
    </div>
  )
}

export default function Auth() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)

  const handleSignIn = async () => {
    setError('')
    setLoading(true)
    const { error: err } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (err) return setError(err.message)
    navigate('/home', { replace: true })
  }

  const handleSignUp = async () => {
    setError('')
    setLoading(true)
    const { data, error: err } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    })
    if (err) { setLoading(false); return setError(err.message) }
    if (data.user) {
      await supabase.from('profiles').insert({ id: data.user.id, full_name: name })
    }
    setLoading(false)
    setToast('Account created! Check your email to confirm.')
  }

  const handleGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + '/home' },
    })
  }

  const isSignIn = tab === 'signin'

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 50% 0%, rgba(201,168,76,0.06) 0%, transparent 70%), var(--bg)',
    }}>
      {/* Top hero section — full width */}
      <div style={{
        paddingTop: 60,
        paddingBottom: 40,
        textAlign: 'center',
        background: 'var(--bg)',
      }}>
        <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: 52,
          color: 'var(--accent)',
          letterSpacing: 3,
          lineHeight: 1,
        }}>
          Fl&#x14D;w
        </h1>
        <div style={{ width: 60, height: 1, background: 'var(--accent)', margin: '16px auto' }} />
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 16, color: 'var(--text-muted)' }}>
          Your space to do more.
        </p>
      </div>

      {/* Auth card — centred, max 480px */}
      <div style={{
        maxWidth: 480,
        margin: '0 auto',
        padding: '0 16px 60px',
      }}>
        <div style={{
          background: 'var(--surface)',
          borderRadius: 24,
          padding: 40,
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}>
          {/* Tab toggle */}
          <div style={{
            display: 'flex',
            background: 'var(--border)',
            borderRadius: 12,
            padding: 4,
          }}>
            {['signin', 'signup'].map(t => (
              <button
                key={t}
                onClick={() => { setTab(t); setError('') }}
                style={{
                  flex: 1,
                  height: 36,
                  border: 'none',
                  borderRadius: 10,
                  cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 14,
                  fontWeight: 600,
                  background: tab === t ? 'var(--accent)' : 'transparent',
                  color: tab === t ? '#000' : 'var(--text-muted)',
                  transition: 'background 0.2s, color 0.2s',
                }}
              >
                {t === 'signin' ? 'Sign in' : 'Create account'}
              </button>
            ))}
          </div>

          {/* Heading */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <h2 style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 22,
              color: 'var(--text)',
            }}>
              {isSignIn ? 'Welcome back' : 'Create account'}
            </h2>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'var(--text-muted)' }}>
              {isSignIn ? 'Sign in to continue' : 'Start your journey'}
            </p>
          </div>

          {/* Form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {!isSignIn && (
              <Input
                label="Full name"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Your name"
              />
            )}
            <Input
              label="Email address"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <Input
              label="Password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              error={error}
              suffix={
                <span onClick={() => setShowPass(p => !p)}>
                  {showPass
                    ? <EyeOff size={18} color="var(--text-muted)" />
                    : <Eye size={18} color="var(--text-muted)" />}
                </span>
              }
            />
          </div>

          {/* Primary button */}
          <button
            onClick={isSignIn ? handleSignIn : handleSignUp}
            disabled={loading}
            style={{
              width: '100%',
              height: 48,
              background: 'var(--accent)',
              border: 'none',
              borderRadius: 12,
              color: '#000',
              fontFamily: 'Inter, sans-serif',
              fontSize: 15,
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Please wait...' : 'Continue'}
          </button>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'var(--text-muted)' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          {/* Google button */}
          <button
            onClick={handleGoogle}
            style={{
              width: '100%',
              height: 48,
              background: 'var(--surface)',
              border: '1px solid var(--accent)',
              borderRadius: 12,
              color: 'var(--text)',
              fontFamily: 'Inter, sans-serif',
              fontSize: 14,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Globe size={18} color="var(--accent)" />
            Continue with Google
          </button>
        </div>
      </div>

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  )
}
