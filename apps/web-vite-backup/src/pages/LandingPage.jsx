import React from 'react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FFFBF0] text-on-background font-body selection:bg-tertiary-container selection:text-black">
      {/* Top Navigation */}
      <nav className="bg-[#FFFBF0] flex justify-between items-center w-full px-6 py-4 border-b-[6px] border-black sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-[900] text-black font-headline tracking-tighter">LATVIEW</span>
        </div>
        <div className="hidden md:flex gap-8 items-center font-headline font-bold uppercase text-sm">
          <a className="text-on-background hover:text-primary transition-colors" href="#">How it works</a>
          <a className="text-on-background hover:text-primary transition-colors" href="#">Pricing</a>
          <a className="text-on-background hover:text-primary transition-colors" href="#">Company</a>
        </div>
        <div className="flex items-center gap-4">
          <button className="material-symbols-outlined text-2xl">notifications</button>
          <Link to="/auth" className="bg-primary-container text-black border-[4px] border-black px-6 py-2 font-headline font-bold uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all">
            Login
          </Link>
        </div>
      </nav>

      <main className="relative overflow-hidden">
        {/* Floating Stickers Decorative Layer */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute top-20 left-[10%] w-16 h-16 border-[4px] border-black bg-secondary-container rotate-12 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"></div>
          <div className="absolute top-40 right-[5%] w-20 h-20 border-[4px] border-black bg-tertiary-container rounded-full -rotate-12 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"></div>
          <div className="absolute bottom-40 left-[5%] w-24 h-12 border-[4px] border-black bg-primary-container rotate-45 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"></div>
          <div className="absolute top-[60%] right-[15%] w-12 h-12 border-[4px] border-black bg-green-400 rotate-12 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"></div>
        </div>

        {/* Hero Section */}
        <section className="relative z-10 px-6 pt-20 pb-32 max-w-7xl mx-auto flex flex-col items-start md:items-center text-left md:text-center">
          <div className="inline-block bg-secondary-container border-[3px] border-black px-4 py-1 font-headline font-black uppercase text-xs mb-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            AI Career Co-Pilot — Semua Bidang
          </div>
          <h1 className="font-headline font-[900] text-5xl md:text-[5rem] leading-[0.9] text-on-background mb-8 max-w-4xl tracking-tighter">
            LATIHAN WAWANCARA DENGAN AI YANG <span className="text-primary italic">NGERTI</span> KAMU. 🎯
          </h1>
          <p className="text-xl md:text-2xl font-medium text-on-surface-variant max-w-2xl mb-12 font-body">
            Siapkan diri untuk karir impian di bidang apapun — teknologi, keuangan, kesehatan, pendidikan, kreatif, dan lainnya — dengan simulasi interview berbasis AI yang real-time dan mendalam.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto">
            <Link to="/setup" className="text-center bg-primary-container text-black border-[6px] border-black px-10 py-5 text-2xl font-headline font-[900] uppercase shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all">
              Mulai Latihan Sekarang
            </Link>
            <Link to="/dashboard" className="text-center bg-white text-black border-[6px] border-black px-10 py-5 text-2xl font-headline font-[900] uppercase shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all">
              Lihat Demo
            </Link>
          </div>
        </section>

        {/* Stats Section */}
        <section className="px-6 py-16 bg-black text-white border-y-[6px] border-black overflow-hidden">
          <div className="max-w-7xl mx-auto flex flex-wrap justify-center gap-12 md:gap-24">
            <div className="flex flex-col items-center">
              <span className="text-5xl font-headline font-[900] text-secondary-container">500+</span>
              <span className="font-headline font-bold uppercase tracking-widest text-sm">Active Users</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-5xl font-headline font-[900] text-tertiary-container">4.8</span>
              <span className="font-headline font-bold uppercase tracking-widest text-sm">Rating Kepuasan</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-5xl font-headline font-[900] text-primary-container">92%</span>
              <span className="font-headline font-bold uppercase tracking-widest text-sm">Puas & Diterima</span>
            </div>
          </div>
        </section>

        {/* Feature Cards Section */}
        <section className="px-6 py-32 max-w-7xl mx-auto">
          <div className="flex flex-col mb-16">
            <h2 className="font-headline font-[900] text-4xl md:text-6xl uppercase tracking-tighter mb-4">Fitur Unggulan</h2>
            <div className="w-32 h-[10px] bg-black"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {/* Card 1: Pink */}
            <div className="bg-primary-container border-[6px] border-black p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-6 group hover:translate-x-[-4px] hover:translate-y-[-4px] transition-all">
              <div className="w-16 h-16 bg-white border-[4px] border-black flex items-center justify-center">
                <span className="material-symbols-outlined text-4xl" data-weight="fill">video_chat</span>
              </div>
              <h3 className="font-headline font-[900] text-3xl leading-none uppercase">AI Interviewer Real-time</h3>
              <p className="font-body font-semibold text-on-primary-container">Interaksi suara langsung dengan AI pewawancara yang menyesuaikan pertanyaan dengan bidang dan posisi yang kamu lamar.</p>
            </div>
            {/* Card 2: Yellow */}
            <div className="bg-secondary-container border-[6px] border-black p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-6 hover:translate-x-[-4px] hover:translate-y-[-4px] transition-all">
              <div className="w-16 h-16 bg-white border-[4px] border-black flex items-center justify-center">
                <span className="material-symbols-outlined text-4xl" data-weight="fill">analytics</span>
              </div>
              <h3 className="font-headline font-[900] text-3xl leading-none uppercase">STAR Method Analysis</h3>
              <p className="font-body font-semibold text-on-secondary-container">Feedback instan untuk memastikan jawaban kamu terstruktur menggunakan metode Situation, Task, Action, Result.</p>
            </div>
            {/* Card 3: Blue */}
            <div className="bg-tertiary-container border-[6px] border-black p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-6 hover:translate-x-[-4px] hover:translate-y-[-4px] transition-all">
              <div className="w-16 h-16 bg-white border-[4px] border-black flex items-center justify-center">
                <span className="material-symbols-outlined text-4xl" data-weight="fill">trending_up</span>
              </div>
              <h3 className="font-headline font-[900] text-3xl leading-none uppercase">Progress Tracking</h3>
              <p className="font-body font-semibold text-on-tertiary-container">Pantau peningkatan performa kamu dari setiap sesi latihan dengan dashboard statistik yang komprehensif.</p>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="px-6 py-32 bg-surface-container-low border-y-[6px] border-black">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-24">
              <h2 className="font-headline font-[900] text-5xl md:text-7xl uppercase tracking-tighter italic">Cara Kerjanya</h2>
            </div>
            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-8">
              {/* Dashed Connection Line (Desktop) */}
              <div className="hidden md:block absolute top-20 left-[15%] right-[15%] h-[4px] border-t-[4px] border-dashed border-black z-0"></div>
              {/* Step 1 */}
              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="w-32 h-32 bg-white border-[6px] border-black flex items-center justify-center mb-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                  <span className="text-6xl font-headline font-[900]">1</span>
                </div>
                <h4 className="font-headline font-[900] text-2xl uppercase mb-4">Pilih Bidang & Peran</h4>
                <p className="font-body font-medium text-on-surface-variant px-4">Unggah CV, pilih bidang industri, dan posisi pekerjaan yang ingin kamu lamar.</p>
              </div>
              {/* Step 2 */}
              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="w-32 h-32 bg-white border-[6px] border-black flex items-center justify-center mb-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                  <span className="text-6xl font-headline font-[900]">2</span>
                </div>
                <h4 className="font-headline font-[900] text-2xl uppercase mb-4">Simulasi Live</h4>
                <p className="font-body font-medium text-on-surface-variant px-4">Lakukan interview suara langsung dengan AI yang paham konteks industri kamu selama 15-20 menit.</p>
              </div>
              {/* Step 3 */}
              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="w-32 h-32 bg-white border-[6px] border-black flex items-center justify-center mb-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                  <span className="text-6xl font-headline font-[900]">3</span>
                </div>
                <h4 className="font-headline font-[900] text-2xl uppercase mb-4">Analisa & Skor</h4>
                <p className="font-body font-medium text-on-surface-variant px-4">Dapatkan raport detail mengenai kelebihan dan area yang perlu ditingkatkan.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Grid Insights Section */}
        <section className="px-6 py-32 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-6 h-auto md:h-[600px]">
            <div className="md:col-span-2 md:row-span-2 bg-[#00FF00] border-[6px] border-black p-10 flex flex-col justify-end relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4">
                <span className="material-symbols-outlined text-[120px] opacity-20 -rotate-12 transition-transform group-hover:rotate-0">psychology</span>
              </div>
              <h3 className="font-headline font-[900] text-5xl uppercase leading-none mb-4">AI Insight Engine</h3>
              <p className="text-xl font-body font-bold mb-6">AI kami menganalisa nada bicara, kecepatan, dan substansi jawaban kamu untuk memberikan skor akurasi yang objektif.</p>
              <img className="w-full h-48 object-cover border-[4px] border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]" alt="AI Engine" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAyHJmfBsq1Y77GL-cNdEU12AWdM7OoMpxzj7YiYVCkck8fM9zr4Zh41DAB_Zdb8F4hgfLsGYvJP2qyCHxWsRcM00Op6PA4a6UvQHNNb6jLrbz2cMN6G1nH4std3JFPBi5wF_YSf44YRMNEw5nh2Haut7BE6Wxi9bYoaZ6Rd9MAnnCGRz8hYVi2AnGdxlCSWsyBYYKRGWXBw8A5zvS2YqZhl1DaTA4-_U_S4VijVElVr1M7LZuVbb15LQfZ2DOttIuljb-C4jTkSxot"/>
            </div>
            <div className="md:col-span-2 bg-secondary-container border-[6px] border-black p-8 flex items-center gap-6">
              <div className="flex-1">
                <h4 className="font-headline font-[900] text-3xl uppercase">10,000+ Pertanyaan</h4>
                <p className="font-body font-bold">Database pertanyaan dari berbagai industri — teknologi, keuangan, kesehatan, pendidikan, hukum, kreatif, dan banyak lagi.</p>
              </div>
              <div className="w-24 h-24 bg-white border-[4px] border-black flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-5xl">database</span>
              </div>
            </div>
            <div className="md:col-span-1 bg-white border-[6px] border-black p-6 flex flex-col justify-between">
              <span className="material-symbols-outlined text-4xl text-primary">verified</span>
              <p className="font-headline font-bold uppercase text-lg leading-tight">Multi-Industri & Multi-Peran</p>
            </div>
            <div className="md:col-span-1 bg-black text-white border-[6px] border-black p-6 flex flex-col justify-between">
              <span className="material-symbols-outlined text-4xl text-tertiary-container">history_edu</span>
              <p className="font-headline font-bold uppercase text-lg leading-tight">Laporan PDF Lengkap</p>
            </div>
          </div>
        </section>

        {/* Footer CTA */}
        <section className="px-6 py-20 bg-[#FFFBF0]">
          <div className="max-w-7xl mx-auto bg-primary border-[8px] border-black p-12 md:p-20 flex flex-col md:flex-row items-center justify-between gap-12 shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary-container rounded-full border-[4px] border-black opacity-50"></div>
            <div className="relative z-10 text-center md:text-left">
              <h2 className="font-headline font-[900] text-5xl md:text-7xl text-white uppercase tracking-tighter mb-4">Siap Diterima?</h2>
              <p className="text-white text-xl font-headline font-bold uppercase tracking-widest">Gabung dengan ribuan kandidat sukses lainnya.</p>
            </div>
            <div className="relative z-10 w-full md:w-auto">
              <Link to="/auth" className="block text-center w-full md:w-auto bg-secondary-container text-black border-[6px] border-black px-12 py-6 text-3xl font-headline font-[900] uppercase shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all">
                Coba Sekarang
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Information */}
      <footer className="bg-black text-white px-6 py-16 border-t-[6px] border-black">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-1">
            <h3 className="font-headline font-[900] text-3xl tracking-tighter mb-6 text-primary-container">LATVIEW</h3>
            <p className="font-body text-surface-variant mb-6">Membantu kandidat di seluruh Indonesia dari berbagai bidang untuk menaklukkan wawancara kerja dengan AI.</p>
            <div className="flex gap-4">
              <div className="w-10 h-10 bg-white border-[2px] border-black flex items-center justify-center">
                <span className="material-symbols-outlined text-black text-xl">share</span>
              </div>
              <div className="w-10 h-10 bg-white border-[2px] border-black flex items-center justify-center">
                <span className="material-symbols-outlined text-black text-xl">alternate_email</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-headline font-black uppercase mb-6 text-secondary-container">Platform</h4>
            <ul className="flex flex-col gap-4 font-headline font-bold text-sm uppercase">
              <li><a className="hover:text-tertiary-container transition-colors" href="#">Simulasi Interview</a></li>
              <li><a className="hover:text-tertiary-container transition-colors" href="#">Bank Pertanyaan</a></li>
              <li><a className="hover:text-tertiary-container transition-colors" href="#">Analisa CV</a></li>
              <li><a className="hover:text-tertiary-container transition-colors" href="#">Pricing</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-headline font-black uppercase mb-6 text-tertiary-container">Resources</h4>
            <ul className="flex flex-col gap-4 font-headline font-bold text-sm uppercase">
              <li><a className="hover:text-secondary-container transition-colors" href="#">Blog Karir</a></li>
              <li><a className="hover:text-secondary-container transition-colors" href="#">Panduan STAR</a></li>
              <li><a className="hover:text-secondary-container transition-colors" href="#">Community</a></li>
              <li><a className="hover:text-secondary-container transition-colors" href="#">Affiliate</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-headline font-black uppercase mb-6 text-primary-container">Company</h4>
            <ul className="flex flex-col gap-4 font-headline font-bold text-sm uppercase">
              <li><a className="hover:text-white/50 transition-colors" href="#">About Us</a></li>
              <li><a className="hover:text-white/50 transition-colors" href="#">Careers</a></li>
              <li><a className="hover:text-white/50 transition-colors" href="#">Contact</a></li>
              <li><a className="hover:text-white/50 transition-colors" href="#">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t-[1px] border-white/20 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="font-label text-xs uppercase tracking-widest text-white/50">© 2024 LATVIEW AI INTERVIEWING. ALL RIGHTS RESERVED.</p>
          <p className="font-label text-xs uppercase tracking-widest text-white/50">BUILT FOR THE FUTURE OF HIRING.</p>
        </div>
      </footer>
    </div>
  );
}
