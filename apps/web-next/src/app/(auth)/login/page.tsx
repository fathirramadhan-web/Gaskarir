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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register'
      const body = isLogin
        ? { email, password }
        : { email, password, fullName }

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
    </div>
  )
}
