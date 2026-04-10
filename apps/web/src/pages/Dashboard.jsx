import React from 'react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#FFFBF0]">
      {/* SideNavBar (Desktop) */}
      <aside className="hidden md:flex flex-col p-4 h-screen w-64 border-r-[6px] border-black bg-[#FFFBF0] dark:bg-[#0F0E09] shrink-0 sticky top-0 z-40">
        <div className="flex flex-col gap-1 border-b-[6px] border-black mb-4 pb-4">
          <h1 className="text-3xl font-[900] text-[#393831] dark:text-[#FFFBF0] font-headline tracking-tighter uppercase">LATVIEW</h1>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B300B3]">AI Interview — Semua Bidang</span>
        </div>
        <nav className="flex-1 flex flex-col gap-3">
          <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 bg-[#FFFF00] text-black border-[4px] border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] translate-x-[-2px] translate-y-[-2px] font-headline font-bold uppercase tracking-tighter transition-all duration-100">
            <span className="material-symbols-outlined">dashboard</span>
            Dashboard
          </Link>
          <a className="flex items-center gap-3 px-4 py-3 text-[#393831] border-[4px] border-transparent font-headline font-bold uppercase tracking-tighter hover:border-black hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all duration-100" href="#">
            <span className="material-symbols-outlined">video_chat</span>
            Interviews
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-[#393831] border-[4px] border-transparent font-headline font-bold uppercase tracking-tighter hover:border-black hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all duration-100" href="#">
            <span className="material-symbols-outlined">groups</span>
            Candidates
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-[#393831] border-[4px] border-transparent font-headline font-bold uppercase tracking-tighter hover:border-black hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all duration-100" href="#">
            <span className="material-symbols-outlined">leaderboard</span>
            Analytics
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-[#393831] border-[4px] border-transparent font-headline font-bold uppercase tracking-tighter hover:border-black hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all duration-100" href="#">
            <span className="material-symbols-outlined">settings</span>
            Settings
          </a>
        </nav>
        <Link to="/setup" className="mt-auto px-4 py-4 bg-primary text-white border-[4px] border-black neo-brutalist-shadow-sm font-headline font-black uppercase tracking-tighter hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all text-center">
          New Interview
        </Link>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#FFFBF0]">
        
        {/* TopAppBar (Mobile & Global) */}
        <header className="flex justify-between items-center w-full px-6 py-4 bg-[#FFFBF0] dark:bg-[#0F0E09] border-b-[6px] border-black sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <span className="md:hidden material-symbols-outlined text-black text-3xl">menu</span>
            <span className="text-2xl font-[900] text-black dark:text-white font-headline">LATVIEW</span>
          </div>
          <div className="hidden lg:flex items-center bg-white border-[3px] border-black px-3 py-1 neo-brutalist-shadow-sm">
            <span className="material-symbols-outlined text-black mr-2">search</span>
            <input className="bg-transparent border-none focus:ring-0 font-label text-sm w-64" placeholder="Search sessions..." type="text" />
          </div>
          <div className="flex items-center gap-4">
            <span className="material-symbols-outlined text-black hidden sm:block">notifications</span>
            <span className="material-symbols-outlined text-black hidden sm:block">help</span>
            <div className="flex items-center gap-2 border-[3px] border-black bg-white px-3 py-1">
              <img alt="Fathi" className="w-8 h-8 rounded-full border-2 border-black object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAeMDnojKdmD2KQC0nXTRFIZVPMmUKOulsVcNCXz8Nc9FXQXSez7fd1cebAeP3lPC85g9BZIFajQiQUt6wFBhdHwtADqL_xYJlUrkb2esSuvoQalrjaZWh8j8cpUZ8awhLlVeYVvGLIRKoQ6g-JnYVg4Q8Ru0zR20_IKLyyeViv-S6uR8yeHdFkK8prm6lpBBREIoI2-_j7AKGwInh-wb3jk9-d7HE4e-Wr9ZBHrt-IrMzRYNKDPu9wV-_tzK9MYYpkn8vy19CEYDAy" />
              <span className="font-bold font-headline text-sm hidden sm:inline">Fathi</span>
            </div>
          </div>
        </header>

        {/* Tips Ticker */}
        <div className="ticker-wrap py-2 border-b-[6px] border-black">
          <div className="ticker-move">
            <span className="font-headline font-bold text-lg uppercase px-4 inline-flex items-center">
              💡 Tips: Gunakan metode STAR (Situation, Task, Action, Result) untuk semua jenis wawancara. &nbsp;&nbsp;&nbsp;&nbsp; 🏥 Kesehatan: Tunjukkan empati dan pengalaman klinis. &nbsp;&nbsp;&nbsp;&nbsp; 💼 Bisnis: Fokus pada dampak dan metrik yang terukur. &nbsp;&nbsp;&nbsp;&nbsp; 📚 Pendidikan: Ceritakan pendekatan mengajar yang inovatif. &nbsp;&nbsp;&nbsp;&nbsp; 🎨 Kreatif: Siapkan portofolio dan cerita di balik karyamu.
            </span>
          </div>
        </div>

        <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
          
          {/* Welcome Banner */}
          <section className="bg-secondary-container p-8 border-[6px] border-black neo-brutalist-shadow flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
            {/* Decorative background elements */}
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-tertiary-container border-[4px] border-black rotate-12 opacity-50 pointer-events-none"></div>
            <div className="absolute -bottom-6 -left-6 w-16 h-16 bg-primary border-[4px] border-black -rotate-12 opacity-50 pointer-events-none"></div>
            
            <div className="relative z-10 space-y-2 text-center md:text-left">
              <h2 className="text-4xl md:text-5xl font-[900] font-headline tracking-tighter uppercase text-on-background">Halo, Fathi!</h2>
              <p className="text-xl md:text-2xl font-bold font-headline text-on-background opacity-80">Sudah latihan hari ini?</p>
            </div>
            
            <Link to="/setup" className="relative z-10 px-8 py-5 bg-primary-container text-black border-[4px] border-black neo-brutalist-shadow-sm font-headline font-[900] text-xl uppercase tracking-tighter hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all active:translate-x-2 active:translate-y-2 inline-block">
              MULAI LATIHAN BARU →
            </Link>
          </section>

          {/* Quick Stats */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-primary-container p-6 border-[4px] border-black neo-brutalist-shadow-sm">
              <span className="font-headline font-bold uppercase text-xs tracking-widest text-on-primary-container mb-2 block">Total Sesi</span>
              <div className="text-5xl font-[900] font-headline text-on-primary-container">12</div>
              <span className="text-sm font-bold opacity-75">Sesi</span>
            </div>
            <div className="bg-secondary-container p-6 border-[4px] border-black neo-brutalist-shadow-sm">
              <span className="font-headline font-bold uppercase text-xs tracking-widest text-on-secondary-container mb-2 block">Skor Rata-Rata</span>
              <div className="text-5xl font-[900] font-headline text-on-secondary-container">78<span className="text-2xl">/100</span></div>
              <span className="text-sm font-bold opacity-75">Skor</span>
            </div>
            <div className="bg-tertiary-container p-6 border-[4px] border-black neo-brutalist-shadow-sm">
              <span className="font-headline font-bold uppercase text-xs tracking-widest text-on-tertiary-container mb-2 block">Streak</span>
              <div className="text-5xl font-[900] font-headline text-on-tertiary-container">5</div>
              <span className="text-sm font-bold opacity-75">Hari Berturut</span>
            </div>
            <div className="bg-green-400 p-6 border-[4px] border-black neo-brutalist-shadow-sm">
              <span className="font-headline font-bold uppercase text-xs tracking-widest text-[#004949] mb-2 block">Progress</span>
              <div className="text-5xl font-[900] font-headline text-[#004949]">+23%</div>
              <span className="text-sm font-bold opacity-75">Bulan Ini</span>
            </div>
          </section>

          {/* Grid Layout for Tables and Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Recent Sessions Table */}
            <section className="lg:col-span-2 bg-white border-[6px] border-black neo-brutalist-shadow">
              <div className="bg-surface-container-highest p-4 border-b-[4px] border-black flex justify-between items-center">
                <h3 className="font-headline font-[900] text-2xl uppercase">Sesi Terbaru</h3>
                <button className="font-headline font-bold text-sm underline">Lihat Semua</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-body">
                  <thead>
                    <tr className="border-b-[4px] border-black">
                      <th className="p-4 font-headline uppercase font-bold text-sm">Posisi</th>
                      <th className="p-4 font-headline uppercase font-bold text-sm">Tanggal</th>
                      <th className="p-4 font-headline uppercase font-bold text-sm">Skor</th>
                      <th className="p-4 font-headline uppercase font-bold text-sm">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b-[2px] border-black bg-white hover:bg-[#F0FFFF] transition-colors">
                      <td className="p-4 font-bold">Perawat ICU — RS Siloam</td>
                      <td className="p-4">12 Okt 2023</td>
                      <td className="p-4">
                        <span className="bg-[#00FF00] px-3 py-1 border-[2px] border-black font-headline font-bold text-xs uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                          85/100
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="material-symbols-outlined cursor-pointer hover:scale-125 transition-transform">visibility</span>
                      </td>
                    </tr>
                    <tr className="border-b-[2px] border-black bg-[#fdf9ed] hover:bg-[#F0FFFF] transition-colors">
                      <td className="p-4 font-bold">Marketing Manager — Unilever</td>
                      <td className="p-4">10 Okt 2023</td>
                      <td className="p-4">
                        <span className="bg-secondary-container px-3 py-1 border-[2px] border-black font-headline font-bold text-xs uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                          72/100
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="material-symbols-outlined cursor-pointer hover:scale-125 transition-transform">visibility</span>
                      </td>
                    </tr>
                    <tr className="border-b-[2px] border-black bg-white hover:bg-[#F0FFFF] transition-colors">
                      <td className="p-4 font-bold">Akuntan Junior — Deloitte</td>
                      <td className="p-4">08 Okt 2023</td>
                      <td className="p-4">
                        <span className="bg-error-container px-3 py-1 border-[2px] border-black font-headline font-bold text-xs uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                          58/100
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="material-symbols-outlined cursor-pointer hover:scale-125 transition-transform">visibility</span>
                      </td>
                    </tr>
                    <tr className="bg-[#fdf9ed] hover:bg-[#F0FFFF] transition-colors">
                      <td className="p-4 font-bold">Guru Bahasa Inggris — SMA</td>
                      <td className="p-4">05 Okt 2023</td>
                      <td className="p-4">
                        <span className="bg-[#00FF00] px-3 py-1 border-[2px] border-black font-headline font-bold text-xs uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                          92/100
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="material-symbols-outlined cursor-pointer hover:scale-125 transition-transform">visibility</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Mini Progress Chart */}
            <section className="bg-white border-[6px] border-black neo-brutalist-shadow flex flex-col">
              <div className="bg-surface-container-highest p-4 border-b-[4px] border-black">
                <h3 className="font-headline font-[900] text-2xl uppercase">Statistik</h3>
              </div>
              <div className="p-6 space-y-6">
                <div className="h-48 w-full border-[3px] border-black relative flex items-end justify-between p-4 bg-[#fdf9ed]">
                  {/* Mock chart lines */}
                  <div className="absolute inset-x-0 bottom-12 h-[2px] bg-black/10"></div>
                  <div className="absolute inset-x-0 bottom-24 h-[2px] bg-black/10"></div>
                  <div className="absolute inset-x-0 bottom-36 h-[2px] bg-black/10"></div>
                  {/* Mock columns for progress chart */}
                  <div className="w-8 bg-primary-container border-[2px] border-black h-[40%]" title="Day 1"></div>
                  <div className="w-8 bg-secondary-container border-[2px] border-black h-[60%]" title="Day 2"></div>
                  <div className="w-8 bg-tertiary-container border-[2px] border-black h-[55%]" title="Day 3"></div>
                  <div className="w-8 bg-green-400 border-[2px] border-black h-[85%]" title="Day 4"></div>
                  <div className="w-8 bg-primary border-[2px] border-black h-[95%]" title="Day 5"></div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm">Key Performance</span>
                    <span className="bg-black text-white text-xs px-2 py-1 uppercase font-bold">Active</span>
                  </div>
                  <p className="text-sm font-body italic opacity-75">"Keep pushing! Your score on technical articulation has improved by 15% this week."</p>
                </div>
              </div>
            </section>
          </div>

          {/* Bento style extra section */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-[#0F0E09] text-white p-8 border-[4px] border-black neo-brutalist-shadow flex flex-col justify-center items-start gap-4">
              <h4 className="text-3xl font-[900] font-headline uppercase leading-tight">Mastering<br/>Soft Skills</h4>
              <p className="text-sm opacity-80 max-w-xs font-body">Pelajari cara menjawab pertanyaan sulit tentang kepemimpinan, teamwork, dan manajemen konflik — berlaku untuk semua bidang.</p>
              <button className="bg-[#00FFFF] text-black px-4 py-2 border-[3px] border-white font-headline font-bold uppercase hover:bg-white transition-colors">Buka Kursus</button>
            </div>
            <div className="bg-[#FFFBF0] border-[4px] border-black neo-brutalist-shadow relative p-8 group cursor-pointer overflow-hidden">
              <img alt="Mock Interview" className="absolute inset-0 w-full h-full object-cover opacity-20 grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-500" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBtENWJZZTjhyUASH-cLonjM2NOZGvNRGEqXUMSvQFKka067bz9SX0bn3tZqVpBu_Vtb8DYaaFdaUUa3jFLLUGXtTgn8IsMZTHR1kaEmE7sQqB2lZD12wWPbehTV1yhiBoCjozuRfVlXrGb7sfuYC3gxBUS8DUjSlQ9lzGrx18zZArsxDKdvZyUJxqu-ju2RTdXfo07vX7mOramItY4BFWA89IjRN2tiWJUM-nsdN1R555Y85aZ1-ckECwB4ceGzJ2YFFXiVOj49qOg" />
              <div className="relative z-10 flex flex-col h-full justify-between">
                <span className="bg-primary text-white font-bold text-xs px-3 py-1 self-start border-[2px] border-black">LIVE NOW</span>
                <div>
                  <h4 className="text-2xl font-[900] font-headline uppercase">Sesi Komunitas</h4>
                  <p className="text-sm font-bold opacity-75">Bergabunglah dengan 42 orang lainnya dalam sesi latihan bareng sore ini.</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* BottomNavBar (Mobile) */}
        <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 py-3 md:hidden bg-[#FFFBF0] dark:bg-[#0F0E09] border-t-[6px] border-black shadow-[0_-4px_0px_0px_rgba(0,0,0,1)]">
          <a className="flex flex-col items-center justify-center bg-[#FF00FF] text-white border-[3px] border-black rounded-none p-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-headline text-[10px] font-bold uppercase" href="#">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>home</span>
            Home
          </a>
          <a className="flex flex-col items-center justify-center text-[#393831] dark:text-[#FFFBF0] p-1 font-headline text-[10px] font-bold uppercase hover:bg-[#00FFFF]" href="#">
            <span className="material-symbols-outlined">chat_bubble</span>
            Interviews
          </a>
          <a className="flex flex-col items-center justify-center text-[#393831] dark:text-[#FFFBF0] p-1 font-headline text-[10px] font-bold uppercase hover:bg-[#00FFFF]" href="#">
            <span className="material-symbols-outlined">bar_chart</span>
            Stats
          </a>
          <a className="flex flex-col items-center justify-center text-[#393831] dark:text-[#FFFBF0] p-1 font-headline text-[10px] font-bold uppercase hover:bg-[#00FFFF]" href="#">
            <span className="material-symbols-outlined">account_circle</span>
            Profile
          </a>
        </nav>
        
        {/* Push container for mobile nav */}
        <div className="h-20 md:hidden"></div>
      </main>
    </div>
  );
}
