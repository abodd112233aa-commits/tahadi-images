import Avatar, { avatarIds } from '../Avatar';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../Logo';
import { useTvScale } from '../components';
import { createState, defaultTeams, saveState } from '../lib/game';
import { unlockAudio } from '../lib/sounds';
import type { Team } from '../types';

const colors = ['#1B8E63', '#E8894F', '#2F3E4E'];
const steps = ['افتحوا الشاشة على التلفزيون', 'امسحوا الباركود بجوالاتكم', 'اضغطوا الجرس وجاوبوا!'];
const newRoomCode = () =>
  Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

export default function Setup() {
  useTvScale();
  const navigate = useNavigate();
  const [teams, setTeams] = useState<[Team, Team]>([{ ...defaultTeams[0], name: '' }, { ...defaultTeams[1], name: '' }]);
  const update = (i: number, patch: Partial<Team>) =>
    setTeams((list) => list.map((t, j) => (j === i ? { ...t, ...patch } : t)) as [Team, Team]);

  const start = () => {
    unlockAudio();
    const room = newRoomCode();
    const named = teams.map((t, i) => ({ ...t, name: t.name.trim() || defaultTeams[i].name })) as [Team, Team];
    saveState(room, createState(named));
    navigate(`/lobby/${room}`);
  };

  return (
    <main className="stage relative flex h-screen flex-col items-center justify-evenly overflow-hidden px-10">
      <button onClick={() => navigate('/')} className="absolute right-6 top-4 text-lg font-bold text-brand">→ الرئيسية</button>
      <header className="text-center">
        <h1 className="mb-3 text-6xl font-black"><Logo className="me-3 inline-block h-20 w-20 align-middle" />تخمين الصور</h1>
        <p className="card inline-block !rounded-full px-6 py-1 text-xl font-bold">شاشة التلفزيون</p>
      </header>

      <section className="grid w-full max-w-[62rem] grid-cols-2 gap-8">
        {/* الفريق الأول على اليسار كما في التصميم */}
        {[1, 0].map((i) => (
          <div key={i} className="card space-y-3 !rounded-[2rem] border-t-[0.75rem] p-5" style={{ borderTopColor: teams[i].color }}>
            <div className="flex items-center gap-3">
              <span className="grid h-20 w-20 place-items-center rounded-full text-5xl" style={{ background: `${teams[i].color}22` }}><Avatar id={teams[i].avatar} team={i} className="h-14 w-14" /></span>
              <span className="rounded-full px-4 py-1 font-bold text-white" style={{ background: teams[i].color }}>
                {defaultTeams[i].name}
              </span>
            </div>
            <input value={teams[i].name} maxLength={18} onChange={(e) => update(i, { name: e.target.value })}
              placeholder={`اسم ${defaultTeams[i].name}`} aria-label={`اسم ${defaultTeams[i].name}`}
              className="w-full rounded-xl border border-black/10 px-4 py-2 text-2xl font-bold outline-brand" />
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                {avatarIds.map((a) => (
                  <button key={a} onClick={() => update(i, { avatar: a })} aria-pressed={teams[i].avatar === a} aria-label={`أفاتار ${a}`}
                    className={`rounded-lg p-0.5 ${teams[i].avatar === a ? 'bg-brand/15 ring-2 ring-brand' : ''}`}>
                    <Avatar id={a} team={i} className="h-8 w-8" />
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                {colors.map((c) => (
                  <button key={c} onClick={() => update(i, { color: c })} aria-label={`لون ${c}`}
                    className={`h-7 w-7 rounded-full ${teams[i].color === c ? 'ring-2 ring-ink ring-offset-2' : ''}`}
                    style={{ background: c }} />
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>

      <ol className="card flex items-center gap-5 px-8 py-4 text-xl font-bold">
        {steps.map((step, i) => (
          <li key={step} className="flex items-center gap-3">
            {i > 0 && <span className="text-2xl text-brand">←</span>}
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-white">{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>

      <button onClick={start} className="btn w-[28rem] bg-brand py-3 text-3xl">ابدأ التجربة 🚀</button>
    </main>
  );
}
