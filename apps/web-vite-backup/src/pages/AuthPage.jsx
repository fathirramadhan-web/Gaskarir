import React from 'react';
import { Link } from 'react-router-dom';

export default function AuthPage() {
  return (
    <div className="font-body text-on-surface min-h-screen flex items-center justify-center p-4 bg-auth-pattern">
      {/* Decorative Sticker Layer */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0">
        <div className="absolute top-[10%] left-[5%] w-32 h-32 bg-tertiary-fixed border-[4px] border-black rotate-12 opacity-20"></div>
        <div className="absolute bottom-[15%] right-[8%] w-40 h-40 bg-secondary-fixed border-[4px] border-black -rotate-12 opacity-20"></div>
        <div className="absolute top-[60%] left-[-5%] w-24 h-24 bg-primary-fixed border-[4px] border-black rotate-45 opacity-20"></div>
      </div>

      {/* Main Auth Container */}
      <main className="relative z-10 w-full max-w-[480px]">
        {/* Brand Header */}
        <div className="mb-8 text-center">
          <h1 className="font-headline font-[900] text-5xl tracking-tighter text-on-surface uppercase italic">
            LATVIEW
          </h1>
          <p className="font-label font-medium text-primary tracking-widest uppercase mt-2">AI Interviewing Platform</p>
        </div>

        {/* Login Card */}
        <div className="bg-white border-[6px] border-black neo-brutalist-shadow p-8 md:p-12 relative">
          
          {/* Contextual Header */}
          <div className="mb-10">
            <h2 className="font-headline font-bold text-3xl leading-none text-on-surface mb-2">
              Masuk ke Akunmu
            </h2>
            <div className="h-1.5 w-24 bg-tertiary-fixed border-2 border-black"></div>
          </div>

          {/* Social Login Cluster */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <button className="flex items-center justify-center gap-3 py-3 border-[4px] border-black bg-surface-container-lowest font-headline font-bold text-sm uppercase neo-brutalist-shadow-sm hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all push-effect">
              {/* Google icon representation via text or span */}
              <span className="font-black font-headline">G</span>
              Google
            </button>
            <button className="flex items-center justify-center gap-3 py-3 border-[4px] border-black bg-surface-container-lowest font-headline font-bold text-sm uppercase neo-brutalist-shadow-sm hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all push-effect">
              <span className="font-black font-headline">GH</span>
              GitHub
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-4 mb-8">
            <div className="flex-grow h-[4px] bg-black"></div>
            <span className="font-label font-bold text-xs uppercase text-on-surface-variant">atau</span>
            <div className="flex-grow h-[4px] bg-black"></div>
          </div>

          {/* Auth Form */}
          <form className="space-y-6">
            {/* Email Input */}
            <div className="space-y-2">
              <label className="font-label font-bold text-xs uppercase tracking-wider block" htmlFor="email">Alamat Email</label>
              <div className="relative">
                <input 
                  className="w-full bg-surface-container-lowest border-[4px] border-black p-4 font-body text-base outline-none focus:bg-tertiary-fixed transition-colors focus:translate-x-[-2px] focus:translate-y-[-2px] focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" 
                  id="email" 
                  name="email" 
                  placeholder="name@company.com" 
                  required 
                  type="email" 
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="font-label font-bold text-xs uppercase tracking-wider" htmlFor="password">Kata Sandi</label>
                <a className="text-[10px] font-bold uppercase text-primary hover:underline" href="#">Lupa?</a>
              </div>
              <div className="relative">
                <input 
                  className="w-full bg-surface-container-lowest border-[4px] border-black p-4 font-body text-base outline-none focus:bg-tertiary-fixed transition-colors focus:translate-x-[-2px] focus:translate-y-[-2px] focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" 
                  id="password" 
                  name="password" 
                  placeholder="••••••••" 
                  required 
                  type="password" 
                />
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-3">
              <input 
                className="w-6 h-6 border-[3px] border-black text-primary-container focus:ring-0 rounded-none cursor-pointer" 
                id="remember" 
                type="checkbox" 
              />
              <label className="font-label font-bold text-xs uppercase select-none cursor-pointer" htmlFor="remember">Ingat saya</label>
            </div>

            {/* CTA Button */}
            <Link 
              to="/dashboard"
              className="w-full bg-primary-container text-black border-[4px] border-black py-5 font-headline font-[900] text-xl uppercase tracking-tighter neo-brutalist-shadow flex items-center justify-center gap-3 hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] transition-all push-effect mt-8"
            >
              MASUK 
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'wght' 700" }}>arrow_forward</span>
            </Link>
          </form>

          {/* Bottom Link */}
          <div className="mt-10 text-center border-t-[4px] border-black pt-6">
            <p className="font-label text-sm">
              Belum punya akun? 
              <a className="font-black text-primary hover:bg-secondary-container px-1 transition-colors ml-1" href="#">Daftar Sekarang</a>
            </p>
          </div>
        </div>

        {/* System Status Sticker */}
        <div className="mt-8 flex justify-center pb-8">
          <div className="bg-black text-white px-4 py-2 border-[2px] border-black flex items-center gap-2">
            <div className="w-2 h-2 bg-[#00FF00] rounded-full"></div>
            <span className="font-label font-bold text-[10px] uppercase tracking-widest">Sistem Operasional: AI Aktif</span>
          </div>
        </div>
      </main>
    </div>
  );
}
