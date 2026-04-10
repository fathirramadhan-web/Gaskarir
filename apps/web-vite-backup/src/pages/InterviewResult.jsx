import React from 'react';
import { Link } from 'react-router-dom';

export default function InterviewResult() {
  return (
    <div className="min-h-screen pb-24 md:pb-0 bg-[#FFFBF0] text-on-background font-body">
      {/* TopAppBar */}
      <header className="bg-[#FFFBF0] dark:bg-[#0F0E09] border-b-[6px] border-black flex justify-between items-center w-full px-6 py-4 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-[900] text-black dark:text-white font-headline">LATVIEW</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex bg-surface-container-lowest border-4 border-black px-4 py-2 neo-shadow-small items-center gap-2">
            <span className="material-symbols-outlined text-on-surface">search</span>
            <input className="bg-transparent border-none focus:ring-0 font-label uppercase text-xs" placeholder="Search insights..." type="text" />
          </div>
          <div className="flex gap-3">
            <button className="w-12 h-12 flex items-center justify-center border-4 border-black bg-tertiary-container neo-shadow-small hover:translate-x-[-2px] hover:translate-y-[-2px] hover:neo-shadow-small transition-all">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button className="w-12 h-12 flex items-center justify-center border-4 border-black bg-primary-container neo-shadow-small hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all">
              <span className="material-symbols-outlined">help</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* SideNavBar (Desktop) */}
        <aside className="hidden md:flex flex-col p-4 h-screen w-64 border-r-[6px] border-black bg-[#FFFBF0] dark:bg-[#0F0E09] sticky top-[86px]">
          <nav className="space-y-4">
            <Link to="/dashboard" className="flex items-center gap-3 p-3 text-[#393831] border-[4px] border-transparent font-headline font-bold uppercase tracking-tighter hover:border-black hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all">
              <span className="material-symbols-outlined">dashboard</span> Dashboard
            </Link>
            <Link to="/interview" className="flex items-center gap-3 p-3 bg-[#FFFF00] text-black border-[4px] border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] translate-x-[-2px] translate-y-[-2px] font-headline font-bold uppercase tracking-tighter">
              <span className="material-symbols-outlined">video_chat</span> Interviews
            </Link>
            <a className="flex items-center gap-3 p-3 text-[#393831] border-[4px] border-transparent font-headline font-bold uppercase tracking-tighter hover:border-black hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all" href="#">
              <span className="material-symbols-outlined">groups</span> Candidates
            </a>
            <a className="flex items-center gap-3 p-3 text-[#393831] border-[4px] border-transparent font-headline font-bold uppercase tracking-tighter hover:border-black hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all" href="#">
              <span className="material-symbols-outlined">leaderboard</span> Analytics
            </a>
            <a className="flex items-center gap-3 p-3 text-[#393831] border-[4px] border-transparent font-headline font-bold uppercase tracking-tighter hover:border-black hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all" href="#">
              <span className="material-symbols-outlined">settings</span> Settings
            </a>
          </nav>
          <div className="mt-auto pb-24">
            <Link to="/setup" className="w-full block text-center bg-primary py-4 border-4 border-black text-white font-headline uppercase neo-shadow-small hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all">
              New Interview
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto space-y-12 bg-[#FFFBF0]">
          
          {/* Section 1: Hero Card */}
          <section className="relative">
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-secondary-container border-4 border-black sticker-rotate flex items-center justify-center z-10 neo-shadow-small">
              <span className="font-black text-center leading-tight font-headline">GREAT JOB! 🎉</span>
            </div>
            
            <div className="bg-green-400 border-[6px] border-black p-8 neo-shadow flex flex-col md:flex-row items-center justify-between gap-8 overflow-hidden">
              <div className="space-y-4 text-center md:text-left">
                <h1 className="font-headline text-5xl md:text-7xl font-black text-black leading-none">INTERVIEW<br/>COMPLETE</h1>
                <p className="font-body text-xl font-bold bg-white inline-block px-4 py-1 border-2 border-black">Behavioral Interview — Stage 2</p>
              </div>
              <div className="bg-white border-[6px] border-black p-10 flex flex-col items-center justify-center neo-shadow min-w-[200px]">
                <span className="font-headline text-2xl font-bold uppercase text-gray-500">Overall Score</span>
                <span className="font-headline text-8xl font-black text-primary">85<span className="text-3xl text-black">/100</span></span>
              </div>
            </div>
          </section>

          {/* Section 2: STAR Method Scores */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-green-300 border-4 border-black p-6 neo-shadow-small flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <span className="font-headline font-black text-xl">SITUATION</span>
                <span className="material-symbols-outlined text-4xl">location_on</span>
              </div>
              <div className="bg-white border-2 border-black h-8 w-full relative">
                <div className="bg-black h-full" style={{ width: '90%' }}></div>
              </div>
              <span className="font-label font-bold">SCORE: 90/100</span>
            </div>
            
            <div className="bg-yellow-300 border-4 border-black p-6 neo-shadow-small flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <span className="font-headline font-black text-xl">TASK</span>
                <span className="material-symbols-outlined text-4xl">assignment</span>
              </div>
              <div className="bg-white border-2 border-black h-8 w-full relative">
                <div className="bg-black h-full" style={{ width: '75%' }}></div>
              </div>
              <span className="font-label font-bold">SCORE: 75/100</span>
            </div>
            
            <div className="bg-blue-300 border-4 border-black p-6 neo-shadow-small flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <span className="font-headline font-black text-xl">ACTION</span>
                <span className="material-symbols-outlined text-4xl">directions_run</span>
              </div>
              <div className="bg-white border-2 border-black h-8 w-full relative">
                <div className="bg-black h-full" style={{ width: '82%' }}></div>
              </div>
              <span className="font-label font-bold">SCORE: 82/100</span>
            </div>

            <div className="bg-orange-300 border-4 border-black p-6 neo-shadow-small flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <span className="font-headline font-black text-xl">RESULT</span>
                <span className="material-symbols-outlined text-4xl">emoji_events</span>
              </div>
              <div className="bg-white border-2 border-black h-8 w-full relative">
                <div className="bg-black h-full" style={{ width: '88%' }}></div>
              </div>
              <span className="font-label font-bold">SCORE: 88/100</span>
            </div>
          </section>

          {/* Section 3 & 4: Charts Grid */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Communication Analysis */}
            <div className="bg-surface-container border-[6px] border-black p-8 neo-shadow">
              <h2 className="font-headline text-3xl font-black mb-8 border-b-4 border-black pb-2">COMMUNICATION PULSE</h2>
              <div className="space-y-6">
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between font-label font-bold">
                    <span>FILLER WORDS (UM/AH)</span>
                    <span className="text-error font-black">HIGH ALERT</span>
                  </div>
                  <div className="flex gap-1 h-12">
                    <div className="flex-1 bg-error border-2 border-black"></div>
                    <div className="flex-1 bg-error border-2 border-black"></div>
                    <div className="flex-1 bg-error border-2 border-black"></div>
                    <div className="flex-1 bg-error border-2 border-black"></div>
                    <div className="flex-1 bg-error border-2 border-black"></div>
                    <div className="flex-1 bg-surface-container-highest border-2 border-black"></div>
                    <div className="flex-1 bg-surface-container-highest border-2 border-black"></div>
                    <div className="flex-1 bg-surface-container-highest border-2 border-black"></div>
                  </div>
                </div>
                
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between font-label font-bold">
                    <span>PACING (WORDS/MIN)</span>
                    <span className="text-green-600 font-black">OPTIMAL</span>
                  </div>
                  <div className="flex gap-1 h-12">
                    <div className="flex-1 bg-green-500 border-2 border-black"></div>
                    <div className="flex-1 bg-green-500 border-2 border-black"></div>
                    <div className="flex-1 bg-green-500 border-2 border-black"></div>
                    <div className="flex-1 bg-surface-container-highest border-2 border-black"></div>
                    <div className="flex-1 bg-surface-container-highest border-2 border-black"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Skill Radar */}
            <div className="bg-tertiary-container border-[6px] border-black p-8 neo-shadow relative overflow-hidden">
              <h2 className="font-headline text-3xl font-black mb-8 border-b-4 border-black pb-2">SKILL MAPPING</h2>
              <div className="flex items-center justify-center h-64 relative">
                {/* Abstract Radar Representation */}
                <div className="absolute inset-0 border-2 border-black border-dashed rounded-full opacity-20"></div>
                <div className="absolute inset-8 border-2 border-black border-dashed rounded-full opacity-20"></div>
                <div className="absolute inset-16 border-2 border-black border-dashed rounded-full opacity-20"></div>
                <svg className="w-full h-full transform -rotate-90 z-10" viewBox="0 0 100 100">
                  <polygon fill="#FF00FF" fillOpacity="0.6" points="50,10 80,40 70,80 30,80 20,40" stroke="#000" strokeWidth="2"></polygon>
                </svg>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 font-label text-xs font-bold bg-black text-white px-2">KOMUNIKASI</div>
                <div className="absolute right-0 top-1/2 -translate-y-1/2 font-label text-xs font-bold bg-black text-white px-2">PROBLEM-SOLVING</div>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 font-label text-xs font-bold bg-black text-white px-2">LEADERSHIP</div>
                <div className="absolute left-0 top-1/2 -translate-y-1/2 font-label text-xs font-bold bg-black text-white px-2">ADAPTASI</div>
              </div>
            </div>
          </section>

          {/* Section 5: Priority Items Card */}
          <section className="bg-primary-container border-[6px] border-black p-8 neo-shadow">
            <div className="flex items-center gap-4 mb-8">
              <span className="material-symbols-outlined text-5xl text-white">bolt</span>
              <h2 className="font-headline text-4xl font-black text-white">IMPROVEMENT PLAN</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border-4 border-black p-6 flex gap-4 items-start">
                <div className="bg-error p-2 border-2 border-black text-white font-black">01</div>
                <div>
                  <p className="font-headline font-bold text-xl uppercase">Reduce Filler Words</p>
                  <p className="font-body text-sm">Practice pausing for 2 seconds instead of saying "um" when thinking of your next point.</p>
                </div>
              </div>
              <div className="bg-white border-4 border-black p-6 flex gap-4 items-start">
                <div className="bg-secondary-container p-2 border-2 border-black text-black font-black">02</div>
                <div>
                  <p className="font-headline font-bold text-xl uppercase">Expand on 'Result'</p>
                  <p className="font-body text-sm">Your technical actions were strong, but you need to quantify the impact of your results more clearly.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Action Buttons */}
          <section className="flex flex-col md:flex-row gap-6 pt-10">
            <Link to="/setup" className="flex-1 bg-primary text-white font-headline text-xl sm:text-2xl font-black py-6 border-[6px] border-black neo-shadow hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 transition-all flex items-center justify-center gap-4">
              COBA LAGI <span className="material-symbols-outlined text-3xl">refresh</span>
            </Link>
            <Link to="/dashboard" className="flex-1 bg-secondary-container text-black font-headline text-xl sm:text-2xl font-black py-6 border-[6px] border-black neo-shadow hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 transition-all flex items-center justify-center gap-4">
              KEMBALI KE HOME <span className="material-symbols-outlined text-3xl">home</span>
            </Link>
          </section>
        </main>
      </div>

      {/* BottomNavBar (Mobile) */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 py-3 bg-[#FFFBF0] dark:bg-[#0F0E09] border-t-[6px] border-black shadow-[0_-4px_0px_0px_rgba(0,0,0,1)] md:hidden">
        <Link to="/dashboard" className="flex flex-col items-center justify-center text-[#393831] dark:text-[#FFFBF0] p-1 font-headline text-[10px] font-bold uppercase">
          <span className="material-symbols-outlined">home</span>
          Home
        </Link>
        <Link to="/interview" className="flex flex-col items-center justify-center bg-[#FF00FF] text-white border-[3px] border-black rounded-none p-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-headline text-[10px] font-bold uppercase">
          <span className="material-symbols-outlined">chat_bubble</span>
          Interviews
        </Link>
        <a className="flex flex-col items-center justify-center text-[#393831] dark:text-[#FFFBF0] p-1 font-headline text-[10px] font-bold uppercase" href="#">
          <span className="material-symbols-outlined">bar_chart</span>
          Stats
        </a>
        <a className="flex flex-col items-center justify-center text-[#393831] dark:text-[#FFFBF0] p-1 font-headline text-[10px] font-bold uppercase" href="#">
          <span className="material-symbols-outlined">account_circle</span>
          Profile
        </a>
      </nav>
    </div>
  );
}
