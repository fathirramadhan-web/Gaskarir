import React from 'react';
import { Link } from 'react-router-dom';

export default function InterviewSession() {
  return (
    <div className="bg-[#FFFBF0] font-body text-on-background min-h-screen overflow-hidden flex flex-col">
      {/* Top Navigation Bar (Custom Immersive Header) */}
      <header className="bg-[#FFFBF0] border-b-[6px] border-black flex flex-col w-full z-50">
        <div className="flex justify-between items-center px-6 py-4">
          <Link to="/setup" className="bg-secondary-container border-[4px] border-black px-4 py-1 font-label font-bold uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all">
            Keluar
          </Link>
          <div className="flex flex-col items-center">
            <span className="font-headline font-black text-2xl tracking-tighter">Q 3/10</span>
            <span className="font-mono text-primary font-bold text-lg">12:34</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="material-symbols-outlined text-3xl" data-icon="settings">settings</span>
            <div className="w-12 h-12 bg-tertiary-container border-[4px] border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center">
              <span className="material-symbols-outlined" data-icon="person">person</span>
            </div>
          </div>
        </div>
        {/* Segmented Yellow Progress Bar */}
        <div className="flex w-full h-4 border-t-[4px] border-black bg-black gap-1">
          <div className="flex-1 bg-secondary-container"></div>
          <div className="flex-1 bg-secondary-container"></div>
          <div className="flex-1 bg-secondary-container"></div>
          <div className="flex-1 bg-surface-container-highest opacity-30"></div>
          <div className="flex-1 bg-surface-container-highest opacity-30"></div>
          <div className="flex-1 bg-surface-container-highest opacity-30"></div>
          <div className="flex-1 bg-surface-container-highest opacity-30"></div>
          <div className="flex-1 bg-surface-container-highest opacity-30"></div>
          <div className="flex-1 bg-surface-container-highest opacity-30"></div>
          <div className="flex-1 bg-surface-container-highest opacity-30"></div>
        </div>
      </header>

      <main className="flex-1 relative flex flex-col items-center justify-center p-6 gap-8 overflow-y-auto">
        {/* Decorative Sticker Layer (Brutalist Elements) */}
        <div className="absolute top-10 left-10 w-24 h-24 bg-tertiary-container border-[4px] border-black rotate-12 -z-10 opacity-20"></div>
        <div className="absolute bottom-20 right-20 w-32 h-32 bg-primary-container border-[4px] border-black -rotate-12 -z-10 opacity-20"></div>
        <div className="absolute top-1/2 left-[-20px] w-40 h-10 bg-secondary-container border-[4px] border-black rotate-90 -z-10 flex items-center justify-center font-label font-black tracking-widest opacity-30">LATVIEW</div>

        {/* AI Bubble: Interview Question */}
        <div className="w-full max-w-4xl bg-tertiary-container border-[6px] border-black p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] relative">
          <div className="absolute -top-6 -left-6 bg-black text-white px-4 py-1 font-label font-bold rotate-[-2deg] border-[3px] border-white">
            INTERVIEWER AI
          </div>
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <div className="shrink-0 w-20 h-20 bg-white border-[4px] border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center">
              <span className="material-symbols-outlined text-5xl" data-icon="smart_toy">smart_toy</span>
            </div>
            <div className="flex-1">
              <h2 className="font-headline text-2xl sm:text-3xl font-black mb-4 leading-tight text-black">
                Ceritakan pengalaman Anda saat harus menyelesaikan masalah di bawah tekanan. Langkah apa yang Anda ambil dan apa hasilnya?
              </h2>
              <div className="flex items-center gap-2">
                <button className="bg-white border-[3px] border-black p-2 hover:bg-secondary-container transition-colors active:translate-y-1 active:shadow-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <span className="material-symbols-outlined" data-icon="volume_up">volume_up</span>
                </button>
                <span className="font-label font-bold uppercase text-sm px-2 bg-black text-white">Audio Aktif</span>
              </div>
            </div>
          </div>
        </div>

        {/* User Transcript Card */}
        <div className="w-full max-w-3xl bg-white border-[6px] border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative">
          <div className="absolute -top-4 right-6 bg-primary-container border-[3px] border-black px-4 py-1 font-label font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            TRANSKRIPSI LIVE
          </div>
          <div className="min-h-[160px] flex flex-col">
            <p className="text-xl sm:text-2xl font-body leading-relaxed text-on-surface">
              Tentu, pada pekerjaan terakhir saya, ada situasi di mana kami menghadapi deadline ketat dengan sumber daya terbatas. Saya mengambil inisiatif untuk memprioritaskan tugas, membagi peran tim secara jelas, dan berkomunikasi langsung dengan stakeholder... <span className="blinking-cursor"></span>
            </p>
            <div className="mt-auto pt-6 border-t-[4px] border-dashed border-black">
              <div className="flex justify-between items-center">
                <span className="text-sm font-label font-bold text-on-surface-variant italic">Mendeteksi suara...</span>
                <div className="flex gap-1">
                  <div className="w-1 h-4 bg-primary animate-pulse"></div>
                  <div className="w-1 h-6 bg-primary animate-pulse" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-1 h-8 bg-primary animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-1 h-5 bg-primary animate-pulse" style={{ animationDelay: '0.3s' }}></div>
                  <div className="w-1 h-7 bg-primary animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Controls & Mic Area */}
      <footer className="p-10 flex flex-col items-center bg-[#FFFBF0] relative">
        {/* Floating Hints */}
        <div className="mb-8 flex gap-4">
          <div className="bg-surface-container border-[2px] border-black px-3 py-1 text-xs font-label font-bold uppercase">Tekan Spasi untuk Bicara</div>
          <div className="bg-surface-container border-[2px] border-black px-3 py-1 text-xs font-label font-bold uppercase hidden sm:block">AI sedang menyimak</div>
        </div>

        {/* Large Mic Button */}
        <div className="relative group">
          {/* Pulsing Rings (Decorative) */}
          <div className="absolute inset-0 bg-primary-container opacity-20 rounded-full scale-150 animate-ping"></div>
          
          <Link to="/result" className="relative w-32 h-32 bg-primary-container border-[6px] border-black rounded-full flex items-center justify-center shadow-[0px_10px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[4px] hover:shadow-[0px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-[10px] active:shadow-none transition-all z-10">
            <span className="material-symbols-outlined text-6xl text-white font-black" style={{ fontVariationSettings: "'FILL' 1" }}>mic</span>
          </Link>
        </div>

        {/* Side Actions (Desktop Only / Floated) */}
        <div className="absolute bottom-10 right-10 hidden sm:flex flex-col gap-4">
          <button className="bg-white border-[4px] border-black w-14 h-14 flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-tertiary-container transition-all">
            <span className="material-symbols-outlined" data-icon="note_alt">note_alt</span>
          </button>
          <button className="bg-white border-[4px] border-black w-14 h-14 flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-secondary-container transition-all">
            <span className="material-symbols-outlined" data-icon="help_outline">help_outline</span>
          </button>
        </div>
      </footer>

      {/* Camera Preview Overlay (Small Brutalist Card) */}
      <div className="fixed bottom-10 left-10 w-32 h-24 sm:w-48 sm:h-36 bg-black border-[4px] border-black shadow-[8px_8px_0px_0px_rgba(179,0,179,1)] overflow-hidden group">
        <img className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" alt="Camera Preview" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAcpe4C1JlsChmvxynC5v8m3XALIYGZShlZJ1wqT0YX8qA3BteaWO1NV5S4mGpon3JXlO_UuJNv-ZU-Aym1NOdeo-XB9GYZUDoe8YLoddpqY3WXlqqOA4UGvY6hCTM7x8b56L-hHwC3Nz_8gb2WSD2DW7ru44FLV2jO0PK5EKE69UU4uq2vdGHX_bN_W6YjbIkYme-lby6d_J7QHBtRbb2RaLF-SSjG99wAgrHKsq5xqvvwPpcrK81OHvrnHyn35GG5OqWXbnRBL-kK" />
        <div className="absolute top-2 left-2 flex items-center gap-1">
          <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
          <span className="text-[10px] font-label font-bold text-white uppercase bg-black/50 px-1">REC</span>
        </div>
        <div className="absolute bottom-0 right-0 bg-black text-white px-2 py-0.5 text-[10px] font-label font-bold uppercase">
          SAYA
        </div>
      </div>
    </div>
  );
}
