import React from 'react';
import { Link } from 'react-router-dom';

export default function SetupWizard() {
  return (
    <div className="bg-[#FFFBF0] font-body text-on-background min-h-screen overflow-x-hidden flex flex-col">
      {/* Top Navigation Bar */}
      <header className="bg-[#FFFBF0] border-b-[6px] border-black flex flex-col w-full z-50 sticky top-0">
        <div className="flex justify-between items-center px-6 py-4">
          <Link to="/dashboard" className="bg-secondary-container text-black border-[4px] border-black px-4 py-1 font-label font-bold uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all">
            Keluar
          </Link>
          <div className="flex flex-col items-center">
            <span className="font-headline font-black text-2xl tracking-tighter">SETUP</span>
            <span className="font-mono text-primary font-bold text-lg">LV-9928-TX</span>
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
          <div className="flex-1 bg-surface-container-highest opacity-30"></div>
          <div className="flex-1 bg-surface-container-highest opacity-30"></div>
          <div className="flex-1 bg-surface-container-highest opacity-30"></div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-grow p-4 md:p-10 relative overflow-hidden flex flex-col items-center max-w-7xl mx-auto w-full">
        {/* Decorative "Stickers" Layer */}
        <div className="absolute top-10 right-10 w-40 h-40 bg-secondary-container border-[6px] border-black rotate-12 opacity-20 pointer-events-none"></div>
        <div className="absolute bottom-20 left-10 w-24 h-24 bg-primary border-[4px] border-black -rotate-45 opacity-10 pointer-events-none"></div>

        {/* Top Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 w-full">
          <div>
            <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-none mb-2 font-headline">INTERVIEW<br/>SETUP</h1>
            <p className="text-lg font-bold bg-tertiary-container inline-block px-2 border-2 border-black">GENERATE AI EVALUATION — SEMUA BIDANG</p>
          </div>
        </header>

        {/* Stepper: Four horizontal boxes */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 w-full">
          <div className="bg-[#FFFF00] border-[6px] border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] translate-x-[-2px] translate-y-[-2px]">
            <p className="font-headline font-black text-2xl leading-none italic">01</p>
            <p className="font-headline font-bold uppercase text-sm">Docs</p>
          </div>
          <div className="bg-surface border-[6px] border-black p-4 opacity-40">
            <p className="font-headline font-black text-2xl leading-none italic">02</p>
            <p className="font-headline font-bold uppercase text-sm">Config</p>
          </div>
          <div className="bg-surface border-[6px] border-black p-4 opacity-40">
            <p className="font-headline font-black text-2xl leading-none italic">03</p>
            <p className="font-headline font-bold uppercase text-sm">ATS</p>
          </div>
          <div className="bg-surface border-[6px] border-black p-4 opacity-40">
            <p className="font-headline font-black text-2xl leading-none italic">04</p>
            <p className="font-headline font-bold uppercase text-sm">Ready</p>
          </div>
        </div>

        {/* Content Area: Large card with thick border */}
        <div className="bg-surface border-[6px] border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] relative w-full mb-10">
          {/* Tonal Header Block */}
          <div className="bg-surface-container-highest border-b-[6px] border-black p-6 flex justify-between items-center">
            <h2 className="text-2xl font-black uppercase font-headline">PHASE 1: DOCUMENT INGESTION</h2>
            <span className="bg-black text-white px-3 py-1 font-headline font-bold text-xs uppercase tracking-widest hidden sm:inline-block">Mandatory</span>
          </div>

          <div className="p-6 md:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              {/* Step 1: Lavender dropzone card */}
              <div className="space-y-4">
                <label className="font-headline font-black uppercase text-lg tracking-tight flex items-center gap-2">
                  <span className="bg-primary text-white w-8 h-8 flex items-center justify-center border-2 border-black">1</span>
                  UPLOAD SAMPLE CVS
                </label>
                <div className="group cursor-pointer bg-[#E6E6FA] border-[4px] border-dashed border-black p-12 h-80 flex flex-col items-center justify-center text-center transition-all hover:bg-[#D8D8FF]">
                  <div className="w-20 h-20 bg-white border-[4px] border-black flex items-center justify-center mb-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] group-hover:translate-x-[-2px] group-hover:translate-y-[-2px] transition-transform">
                    <span className="material-symbols-outlined text-4xl">upload_file</span>
                  </div>
                  <p className="font-headline font-black text-xl uppercase leading-tight mb-2">DRAG & DROP<br/>CV KAMU</p>
                  <p className="text-sm font-bold opacity-70">PDF, DOCX up to 5MB</p>
                </div>
                <div className="flex items-center gap-3 p-4 bg-surface-container-high border-[4px] border-black">
                  <span className="material-symbols-outlined text-green-600 font-bold">check_circle</span>
                  <p className="text-xs font-bold uppercase">AI will extract key skills & experience from your CV</p>
                </div>
              </div>

              {/* Step 2: JD textarea */}
              <div className="space-y-4">
                <label className="font-headline font-black uppercase text-lg tracking-tight flex items-center gap-2">
                  <span className="bg-tertiary text-white w-8 h-8 flex items-center justify-center border-2 border-black">2</span>
                  JOB DESCRIPTION
                </label>
                <div className="relative">
                  <textarea 
                    className="w-full h-80 bg-white border-[6px] border-black p-6 font-body font-medium text-lg focus:outline-none focus:ring-0 focus:bg-tertiary-fixed transition-colors resize-none placeholder:text-gray-400" 
                    placeholder="Paste deskripsi pekerjaan lengkap dari posisi yang kamu lamar di sini — bidang apapun: teknologi, keuangan, kesehatan, pendidikan, kreatif, dll."
                  ></textarea>
                  <div className="absolute bottom-4 right-4">
                    <button className="bg-black text-white px-4 py-2 font-headline font-bold text-xs uppercase hover:bg-primary transition-colors hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none">
                      Import from URL
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-secondary-container border-[3px] border-black p-2 text-center">
                    <p className="font-headline font-black text-[10px] uppercase">Keywords</p>
                    <p className="font-bold text-sm">Detecting...</p>
                  </div>
                  <div className="bg-tertiary-container border-[3px] border-black p-2 text-center">
                    <p className="font-headline font-black text-[10px] uppercase">Seniority</p>
                    <p className="font-bold text-sm">Auto-Scale</p>
                  </div>
                  <div className="bg-surface-container-highest border-[3px] border-black p-2 text-center">
                    <p className="font-headline font-black text-[10px] uppercase">Compliance</p>
                    <p className="font-bold text-sm">GDPR On</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Action Area */}
          <div className="bg-surface-container-highest border-t-[6px] border-black p-8 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <img alt="Avatar" className="w-14 h-14 border-[4px] border-black" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAKhUIabq13fx20WdrP4BNL45RaNEdhDRrm2Rdqa_oOmwQkkly6xhsEQUgKz_8RRQrv1yFg9Zh9YwBgOqqQugPy65TiE4S8cQqiGilbAMZHPtXgDUTgdxrOvvMro0UiSdyb6VdSphwMExAILvyWmaqCx9NWd_KN2CzimPw0mz80lTcLwnqXpxgnbVbHxR-bfXgDkWvSEYLFwXssq0gEPunAjwTtY4ZeLx78y3kRS_93ZayY1qg4YwZY1bcBe576Gnwj3iOp2_Oock7F" />
              <div>
                <p className="font-headline font-bold uppercase text-xs opacity-60">System Operator</p>
                <p className="font-headline font-black text-sm uppercase">Fathi_Admin</p>
              </div>
            </div>
            
            <Link to="/interview" className="w-full md:w-auto bg-[#ff5af9] text-black px-10 py-6 border-[6px] border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all flex items-center justify-center gap-4 group">
              <span className="font-headline font-black text-xl md:text-2xl tracking-tighter uppercase">ANALISIS & LANJUT</span>
              <span className="material-symbols-outlined text-3xl group-hover:translate-x-2 transition-transform">arrow_forward</span>
            </Link>
          </div>
        </div>
        
        {/* Decorative Element: Asymmetric Tag */}
        <div className="absolute top-1/2 -right-12 hidden xl:block">
          <div className="bg-black text-[#00FFFF] font-headline font-black text-4xl p-4 rotate-90 border-[4px] border-black uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)]">
            LATVIEW_V2.0
          </div>
        </div>
      </main>
    </div>
  );
}
