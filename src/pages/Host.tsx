import Avatar from '../Avatar';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { PuzzleView, useAudioUnlock } from '../components';
import { formatTime, puzzles, useClient } from '../lib/game';
import { sounds, unlockAudio } from '../lib/sounds';
import type { TeamId } from '../types';

export default function Host() {
  const { roomCode = '' } = useParams();
  const { state, online, send } = useClient(roomCode, 'host', null);
  const [settings, setSettings] = useState(false);
  useAudioUnlock();

  if (!state) {
    return (
      <main className="grid min-h-dvh place-items-center p-8 text-center text-2xl font-bold">
        جارٍ الاتصال بشاشة التلفزيون...<br />تأكد أن شاشة الربط مفتوحة
      </main>
    );
  }

  const puzzle = puzzles[state.index];
  const awarded = state.awards[state.index];
  const award = (team: TeamId) => { unlockAudio(); sounds.correct(); send({ type: 'award', team }); };
  const confirmSend = (question: string, type: 'restart' | 'resetScores') => {
    if (window.confirm(question)) { send({ type }); setSettings(false); }
  };

  return (
    <main className="stage mx-auto flex min-h-dvh max-w-md flex-col">
      <header className="topbar sticky top-0 z-10 px-4 py-2 text-white">
        <h1 className="text-center text-lg font-black">تخمين الصور • تحكم المقدم</h1>
        <div className="flex items-center justify-between font-bold">
          <span>الجولة {state.index + 1} / {puzzles.length}</span>
          <button onClick={() => send({ type: 'timer' })} aria-label="تشغيل أو إيقاف المؤقت"
            className="rounded-full bg-white px-4 text-xl font-black text-brand">
            {state.running ? '⏸' : '▶'} <bdi>{formatTime(state.timeLeft)}</bdi>
          </button>
          <span>{online ? '🟢 متصل' : '🔴 منقطع'}</span>
        </div>
      </header>

      <fieldset disabled={!online} className="flex-1 space-y-2 p-3">
        <div className="grid grid-cols-2 gap-3">
          {state.teams.map((t, i) => (
            <div key={i} className={`card border-2 p-2 text-center ${state.winner === i ? 'ringing' : ''}`}
              style={{ borderColor: t.color, background: state.winner === i ? `${t.color}33` : undefined }}>
              <p className="flex items-center justify-center gap-2 font-bold"><Avatar id={t.avatar} team={i} className="h-7 w-7 shrink-0" /><span className="truncate">{t.name}</span></p>
              <p className="text-3xl font-black tabular-nums">{t.score}</p>
              {state.winner === i && <p className="font-black">🔔 ضغط أولاً</p>}
            </div>
          ))}
        </div>

        <div className="card space-y-2 p-3 text-center">
          <PuzzleView puzzle={puzzle} labels compact />
          <p className="rounded-xl border border-amber-300 bg-amber-100 py-1 text-xl font-bold">
            الإجابة: <b className="font-black">{puzzle.answer}</b>
          </p>
        </div>

        <button onClick={() => send({ type: 'hint' })} className="btn w-full bg-sky-600 py-2.5 text-lg">
          💡 {state.hint ? 'إخفاء التلميح' : 'عرض التلميح'} على التلفزيون
        </button>
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => send({ type: 'resetBell' })} className="btn bg-alert py-2.5 text-lg">↺ تصفير الجرس</button>
          <button onClick={() => send({ type: 'openBell' })} disabled={awarded !== undefined}
            className="btn bg-warm py-2.5 text-lg">🔔 {state.bellOpen ? 'الجرس مفتوح' : 'تفعيل الجرس'}</button>
        </div>
        <h2 className="pt-1 text-center text-xl font-black">من أجاب الإجابة الصحيحة؟</h2>
        <div className="grid grid-cols-2 gap-3">
          {state.teams.map((t, i) => (
            <button key={i} onClick={() => award(i as TeamId)} disabled={awarded !== undefined}
              className="btn bg-brand px-2 py-2.5 text-lg">
              ✅ {t.name}<span className="block text-base">(+10 نقاط)</span>
            </button>
          ))}
        </div>
        {state.winner !== null && (
          <button onClick={() => send({ type: 'wrong' })} className="btn w-full bg-ink py-2.5 text-lg">
            ❌ إجابة خاطئة (افتح للفريق الآخر)
          </button>
        )}

        {awarded !== undefined && (
          <button onClick={() => send({ type: 'undo' })} className="w-full py-1 font-bold text-alert underline">
            تراجع عن نقاط {state.teams[awarded].name}
          </button>
        )}
      </fieldset>

      <nav className="sticky bottom-0 grid grid-cols-3 gap-2 border-t bg-white p-3 font-bold">
        <button className="rounded-xl border py-3 disabled:opacity-30" disabled={state.index === 0}
          onClick={() => send({ type: 'go', step: -1 })}>→ السابق</button>
        <button className="rounded-xl border py-3" onClick={() => setSettings(true)}>⚙️ إعدادات الجلسة</button>
        <button className="rounded-xl border py-3 disabled:opacity-30" disabled={state.index === puzzles.length - 1}
          onClick={() => send({ type: 'go', step: 1 })}>التالي ←</button>
      </nav>

      {settings && (
        <div className="fixed inset-0 z-20 flex items-end bg-black/40" onClick={() => setSettings(false)}>
          <div role="dialog" aria-label="إعدادات الجلسة" onClick={(e) => e.stopPropagation()}
            className="mx-auto w-full max-w-md space-y-3 rounded-t-3xl bg-cream p-5 text-lg font-bold">
            <div className="flex items-center justify-between">
              <span>مدة المؤقت</span>
              <span className="flex items-center gap-3">
                <button className="btn h-11 w-11 bg-brand" aria-label="زيادة"
                  onClick={() => send({ type: 'duration', seconds: state.duration + 5 })}>+</button>
                <span>{state.duration} ث</span>
                <button className="btn h-11 w-11 bg-brand" aria-label="إنقاص"
                  onClick={() => send({ type: 'duration', seconds: state.duration - 5 })}>−</button>
              </span>
            </div>
            <label className="flex items-center justify-between">
              إظهار النص تحت الصور على التلفزيون
              <input type="checkbox" className="h-6 w-6 accent-brand" checked={state.labels}
                onChange={() => send({ type: 'labels' })} />
            </label>
            <button className="btn w-full bg-warm py-3" onClick={() => confirmSend('تصفير النقاط؟', 'resetScores')}>تصفير النقاط</button>
            <button className="btn w-full bg-alert py-3" onClick={() => confirmSend('إعادة اللعبة من البداية؟', 'restart')}>إعادة ضبط الجلسة</button>
            <button className="w-full py-2" onClick={() => setSettings(false)}>إغلاق</button>
          </div>
        </div>
      )}
    </main>
  );
}
