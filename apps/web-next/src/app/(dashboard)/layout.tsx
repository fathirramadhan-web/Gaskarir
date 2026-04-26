import { TopBar, BottomNav, Ticker } from '@/components/layout'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <TopBar />
      <Ticker />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%', maxWidth: '1280px', margin: '0 auto' }}>
        {children}
      </main>
      <BottomNav />
    </div>
  )
}
