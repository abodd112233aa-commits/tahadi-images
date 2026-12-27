import Avatar from '../Avatar';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Icon from '../Icons';
import Logo from '../Logo';
import { useAudioUnlock } from '../components';
import { useClient } from '../lib/game';
import { sounds, unlockAudio } from '../lib/sounds';
import type { TeamId } from '../types';

export default function Buzzer() {
  const { roomCode = '' } = useParams();
  const storageKey = `tahadi-team-${roomCode}`;
  const [team, setTeam] = useState<TeamId | null>(() => {
    const saved = sessionStorage.getItem(storageKey);
    return saved === '0' ? 0 : saved === '1' ? 1 : null;
  });
  const { state, online, send } = useClient(roomCode, 'player', team);
  const winner = state?.winner ?? null;
  useAudioUnlock();

  useEffect(() => {
    if (winner === null) return;
    navigator.vibrate?.(winner === team ? [200, 80, 200] : 120);
    if (winner === team) sounds.buzz();
  }, [winner, team]);

  const choose = (id: TeamId | null) => {
    unlockAudio();
    if (id === null) sessionStorage.removeItem(storageKey);
    else sessionStorage.setItem(storageKey, String(id));
    setTeam(id);
  };

  if (!state) {
    return (
      <main className="grid min-h-dvh place-items-center p-8 text-center text-2xl font-bold">
        جارٍ الاتصال بالغرفة...<br />تأكد أن شاشة التلفزيون مفتوحة
      </main>
    );
  }

  if (team === null) {
    return (
      <main className="stage mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 p-6">
        <Logo className="mx-auto h-32 w-32" />
        <h1 className="text-center text-3xl font-black">اختر فريقك</h1>
        {state.teams.map((t, i) => (
          <button key={i} onClick={() => choose(i as TeamId)} className="btn py-8 text-3xl" style={{ background: t.color }}>
            <Avatar id={t.avatar} team={i} className="me-3 inline-block h-14 w-14 rounded-full bg-white p-1 align-middle" />{t.name}
          </button>
        ))}
      </main>
    );
  }

  const mine = state.teams[team];
  const canBuzz = online && state.bellOpen && winner === null && state.blocked !== team;
  let message = 'انتظر فتح الجرس';
  if (canBuzz) message = 'اضغط الآن!';
  if (state.blocked === team) message = 'الدور للفريق الآخر';
  if (winner !== null) message = winner === team ? '🎉 فريقكم الأسرع!' : `سبقكم ${state.teams[winner].name}`;
  if (!online) message = 'انقطع الاتصال بالتلفزيون...';

  return (
    <main key={winner ?? 'none'} style={{ backgroundImage: `radial-gradient(circle at 50% 50%, ${mine.color}2e, transparent 70%)` }}
      className={`stage flex h-dvh flex-col items-center justify-between overflow-hidden p-5 ${winner !== null ? 'shake' : ''}`}>
      <header className="card flex w-full items-center justify-between !rounded-2xl px-4 py-2 text-xl font-black">
        <span className="flex items-center gap-2" style={{ color: mine.color }}><Avatar id={mine.avatar} team={team} className="h-9 w-9" />{mine.name}</span>
        <button onClick={() => choose(null)} className="text-base underline">تغيير الفريق</button>
      </header>
      <button aria-label="الجرس" disabled={!canBuzz}
        onPointerDown={() => canBuzz && send({ type: 'buzz', team, index: state.index })}
        onClick={(e) => { if (e.detail === 0 && canBuzz) send({ type: 'buzz', team, index: state.index }); }}
        className={`aspect-square w-[min(80vw,55dvh)] touch-manipulation select-none rounded-full border-[14px] border-white grid place-items-center text-white transition active:translate-y-2 active:scale-95 disabled:opacity-40 ${canBuzz ? 'glow' : ''}`}
        style={{
          background: `radial-gradient(circle at 35% 30%, #ffffff55, transparent 45%), ${mine.color}`,
          boxShadow: `0 0 0 1rem ${mine.color}33, 0 0 0 2rem ${mine.color}18, inset 0 -1rem 0 #00000030`,
        }}>
        <Icon name="bell" className="w-1/2" />
      </button>
      <p role="status" className="pb-4 text-center text-3xl font-black">{message}</p>
    </main>
  );
}
