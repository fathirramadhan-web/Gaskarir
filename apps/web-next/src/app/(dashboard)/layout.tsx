import { Sidebar, TopBar, BottomNav, Ticker } from '@/components/layout'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', overflowX: 'hidden', background: 'var(--bg-primary)' }}>
      <Sidebar />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, background: 'var(--bg-primary)' }}>
        <TopBar />
        <Ticker />
        {children}
        <BottomNav />
      </main>
    </div>
  )
}
