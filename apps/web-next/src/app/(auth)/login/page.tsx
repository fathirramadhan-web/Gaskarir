'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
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
  const [verifyEmail, setVerifyEmail] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError('Format email tidak valid')
      return
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter')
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
        // Email verification required: no session yet -> show check-email notice
        const hasSession = !!data?.data?.session
        if (hasSession) {
          router.push('/onboarding')
        } else {
          setVerifyEmail(email)
          setIsLogin(true)
        }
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
      {/* Branding Header */}
      <header className={styles.header}>
        <div className={styles.brandLogo}>
          <Image 
            src="/gaskarir-logo.png" 
            alt="GasKarir Logo" 
            width={96} 
            height={96} 
            className={styles.brandLogoImage}
          />
        </div>
        <h1 className={styles.brandName}>GasKarir</h1>
      </header>

      {/* Main Form Card */}
      <main className={styles.formCard}>
        <div className={styles.formHeader}>
          <h2 className={styles.formTitle}>{isLogin ? 'Masuk' : 'Daftar'}</h2>
          <p className={styles.formSubtitle}>
            {isLogin ? 'Masuk dengan akunmu' : 'Daftar akun baru kamu'}
          </p>
        </div>

        {verifyEmail && (
          <div
            role="status"
            style={{
              background: '#fef9c3', border: '2px solid #eab308', borderRadius: '8px',
              padding: '0.75rem 1rem', marginBottom: '1rem', textAlign: 'left',
            }}
          >
            <div style={{ fontWeight: 800, fontSize: '0.875rem', color: '#854d0e', marginBottom: '0.25rem' }}>
              Harap verifikasi email kamu
            </div>
            <div style={{ fontSize: '0.8rem', color: '#854d0e', lineHeight: 1.5 }}>
              Email verifikasi telah dikirim ke <strong>{verifyEmail}</strong>. Klik link di email tersebut untuk mengaktifkan akun, lalu login kembali.
            </div>
          </div>
        )}

        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          {!isLogin && (
            <div className={styles.inputGroup}>
              <label className={styles.inputLabel}>Nama Lengkap</label>
              <div className={styles.inputWrapper}>
                <input
                  className={styles.input}
                  type="text"
                  placeholder="Masukkan nama lengkap kamu"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required={!isLogin}
                />
              </div>
            </div>
          )}

          <div className={styles.inputGroup}>
            <label className={styles.inputLabel}>Email</label>
            <div className={styles.inputWrapper}>
              <input
                className={styles.input}
                type="email"
                placeholder="Masukkan email kamu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.inputLabel}>Password</label>
            <div className={styles.inputWrapper}>
              <input
                className={styles.input}
                type="password"
                placeholder="Masukkan password kamu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>


          <button
            type="submit"
            className={styles.submitBtn}
            disabled={loading}
          >
            {loading ? 'Memproses...' : isLogin ? 'Masuk' : 'Daftar'}
          </button>

          {isLogin && (
            <a
              href="#"
              className={styles.forgotLink}
              onClick={(e) => { e.preventDefault(); setShowForgot(true); setForgotEmail(email) }}
            >
              Lupa password?
            </a>
          )}

          <div className={styles.divider}>
            <div className={styles.dividerLine} />
            <span className={styles.dividerText}>atau</span>
            <div className={styles.dividerLine} />
          </div>

          <button 
            type="button" 
            className={styles.socialBtn} 
            onClick={async () => {
              const { createClient } = await import('@/lib/supabase/client')
              const supabase = createClient()
              await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: { redirectTo: `${window.location.origin}/api/auth/callback` },
              })
            }}
          >
            <Image 
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
              alt="Google" 
              width={18} 
              height={18} 
              className={styles.socialIcon}
            />
            {isLogin ? 'Masuk dengan Google' : 'Daftar dengan Google'}
          </button>

          <div className={styles.footer}>
            <p className={styles.footerText}>
              {isLogin ? 'Baru di GasKarir?' : 'Sudah punya akun?'}
            </p>
            <button
              type="button"
              className={styles.toggleBtn}
              onClick={() => { setIsLogin(!isLogin); setError('') }}
            >
              {isLogin ? 'Buat Akun' : 'Masuk ke Akun'}
            </button>
          </div>
        </form>
      </main>

      {/* Forgot Password Modal */}
      {showForgot && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem',
          backdropFilter: 'blur(4px)'
        }}>
          <div style={{
            background: '#fff', borderRadius: '4px', padding: '32px', maxWidth: '400px',
            width: '100%', border: '4px solid #000', boxShadow: '12px 12px 0px 0px #000'
          }}>
            <h3 style={{ fontSize: '24px', fontWeight: 900, marginBottom: '8px', color: '#000', fontFamily: 'var(--font-headline)', textTransform: 'uppercase' }}>Reset Password</h3>
            <p style={{ fontSize: '14px', color: '#000', marginBottom: '24px', fontWeight: 700 }}>
              Masukkan email Anda untuk menerima link reset password.
            </p>

            {forgotMessage ? (
              <div style={{ background: 'var(--color-green-300)', border: '3px solid #000', borderRadius: '4px', padding: '16px', marginBottom: '24px', fontSize: '14px', color: '#000', fontWeight: 800 }}>
                {forgotMessage}
              </div>
            ) : (
              <form onSubmit={handleForgotPassword} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Email</label>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="email@contoh.com"
                    required
                    className={styles.input}
                  />
                </div>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className={styles.submitBtn}
                >
                  {forgotLoading ? 'Mengirim...' : 'Kirim Link Reset'}
                </button>
              </form>
            )}

            <button
              onClick={() => { setShowForgot(false); setForgotMessage('') }}
              style={{ width: '100%', marginTop: '12px', padding: '12px', background: 'transparent', border: '3px solid #000', borderRadius: '4px', cursor: 'pointer', fontWeight: 900, color: '#000', fontFamily: 'var(--font-headline)', textTransform: 'uppercase' }}
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
