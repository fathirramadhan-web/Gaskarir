'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import styles from './login.module.css'

export default function LoginPage() {
  const router = useRouter()
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForgot, setShowForgot] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotMessage, setForgotMessage] = useState('')
  const [forgotLoading, setForgotLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Client-side validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError('Format email tidak valid')
      return
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter')
      return
    }
    if (password.length > 128) {
      setError('Password maksimal 128 karakter')
      return
    }
    if (!isLogin && fullName.trim().length < 2) {
      setError('Nama lengkap minimal 2 karakter')
      return
    }
    if (!isLogin && fullName.trim().length > 100) {
      setError('Nama lengkap maksimal 100 karakter')
      return
    }

    setLoading(true)

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register'
      const body = isLogin
        ? { email, password }
        : { email, password, fullName: fullName.trim() }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Authentication failed')

      if (isLogin) {
        router.push('/dashboard')
      } else {
        router.push('/onboarding')
      }
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setForgotLoading(true)
    setForgotMessage('')
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      })
      const data = await res.json()
      setForgotMessage(data.message || 'Link reset password telah dikirim ke email Anda.')
    } catch {
      setForgotMessage('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setForgotLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      {/* ─── Left Branding Panel ─── */}
      <div className={styles.leftPanel}>
        <span className={styles.brandName}>LATVIEW</span>
        <h1 className={styles.brandDesc}>
          WAWANCARA <span className={styles.brandAccent}>AI</span> UNTUK SEMUA{' '}
          <span className={styles.brandAccent}>PROFESI.</span>
        </h1>
        <div className={styles.panelShape1} />
        <div className={styles.panelShape2} />
      </div>

      {/* ─── Right Form Panel ─── */}
      <div className={styles.rightPanel}>
        <span className={styles.mobileBrand}>LATVIEW</span>
        <div className={styles.formBox}>
          <div className={styles.formHeader}>
            <h2 className={styles.formTitle}>
              {isLogin ? 'Masuk' : 'Daftar'}
            </h2>
            <p className={styles.formSubtitle}>
              {isLogin
                ? 'Silakan masuk untuk mulai latihan wawancara.'
                : 'Buat akun baru dan mulai latihan hari ini!'}
            </p>
          </div>

          {/* Tabs */}
          <div className={styles.tabs}>
            <button
              className={isLogin ? styles.tabActive : styles.tabInactive}
              onClick={() => { setIsLogin(true); setError('') }}
            >
              Login
            </button>
            <button
              className={!isLogin ? styles.tabActive : styles.tabInactive}
              onClick={() => { setIsLogin(false); setError('') }}
            >
              Register
            </button>
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            {!isLogin && (
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Nama Lengkap</label>
                <span className={`material-symbols-outlined ${styles.inputIcon}`}>person</span>
                <input
                  className={styles.input}
                  type="text"
                  placeholder="Nama kamu..."
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required={!isLogin}
                  minLength={2}
                  maxLength={100}
                />
              </div>
            )}

            <div className={styles.inputGroup}>
              <label className={styles.inputLabel}>Email</label>
              <span className={`material-symbols-outlined ${styles.inputIcon}`}>email</span>
              <input
                className={styles.input}
                type="email"
                placeholder="email@contoh.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.inputLabel}>Password</label>
              <span className={`material-symbols-outlined ${styles.inputIcon}`}>lock</span>
              <input
                className={styles.input}
                type="password"
                placeholder="Password kamu..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                maxLength={128}
              />
            </div>

            <button
              type="submit"
              className={styles.submitBtn}
              disabled={loading}
            >
              {loading
                ? 'Loading...'
                : isLogin
                  ? 'Masuk Sekarang →'
                  : 'Daftar Sekarang →'}
            </button>

            <div className={styles.divider}>
              <div className={styles.dividerLine} />
              <span className={styles.dividerText}>atau</span>
              <div className={styles.dividerLine} />
            </div>

            <div className={styles.socialBtns}>
              <button type="button" className={styles.socialBtn} onClick={async () => {
                const { createClient } = await import('@/lib/supabase/client')
                const supabase = createClient()
                await supabase.auth.signInWithOAuth({
                  provider: 'google',
                  options: { redirectTo: `${window.location.origin}/api/auth/callback` },
                })
              }}>
                <span className="material-symbols-outlined">public</span>
                Google
              </button>
            </div>

            {isLogin && (
              <p style={{ textAlign: 'center', marginBottom: '1rem' }}>
                <a
                  href="#"
                  onClick={(e) => { e.preventDefault(); setShowForgot(true); setForgotEmail(email) }}
                  style={{ fontSize: '0.875rem', color: 'var(--color-on-surface-variant)' }}
                >
                  Lupa Password?
                </a>
              </p>
            )}

            <p className={styles.footerLink}>
              {isLogin ? (
                <>Belum punya akun? <a href="#" onClick={(e) => { e.preventDefault(); setIsLogin(false) }}>Daftar</a></>
              ) : (
                <>Sudah punya akun? <a href="#" onClick={(e) => { e.preventDefault(); setIsLogin(true) }}>Login</a></>
              )}
            </p>
          </form>
        </div>
      </div>

      {/* ─── Forgot Password Modal ─── */}
      {showForgot && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem',
        }}>
          <div style={{
            background: '#fff', borderRadius: '12px', padding: '2rem', maxWidth: '400px',
            width: '100%', border: '3px solid #000', boxShadow: '6px 6px 0 #000',
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>Reset Password</h3>
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1.5rem' }}>
              Masukkan email Anda. Kami akan mengirimkan link untuk reset password.
            </p>

            {forgotMessage ? (
              <div style={{ background: '#ecfdf5', border: '2px solid #10b981', borderRadius: '8px', padding: '1rem', marginBottom: '1.5rem', fontSize: '0.875rem', color: '#047857' }}>
                {forgotMessage}
              </div>
            ) : (
              <form onSubmit={handleForgotPassword}>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="email@contoh.com"
                  required
                  style={{ width: '100%', padding: '0.75rem', border: '2px solid #000', borderRadius: '4px', fontFamily: 'inherit', marginBottom: '1rem' }}
                />
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className={styles.submitBtn}
                  style={{ width: '100%' }}
                >
                  {forgotLoading ? 'Mengirim...' : 'Kirim Link Reset'}
                </button>
              </form>
            )}

            <button
              onClick={() => { setShowForgot(false); setForgotMessage('') }}
              style={{ width: '100%', marginTop: '0.75rem', padding: '0.75rem', background: 'transparent', border: '2px solid #d1d5db', borderRadius: '4px', cursor: 'pointer', fontWeight: 700 }}
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
