import Avatar from '../Avatar';
import Logo from '../Logo';
import { useOutletContext } from 'react-router-dom';
import Icon from '../Icons';
import { PuzzleView, Qr, TimerRing } from '../components';
import { formatTime, puzzles } from '../lib/game';
import type { TeamId } from '../types';
import type { TvContext } from './TvRoom';

export default function Tv() {
  const { room, state, presence } = useOutletContext<TvContext>();
  const puzzle = puzzles[state.index];
  const awarded = state.awards[state.index];

  const teamCard = (id: TeamId) => {
    const t = state.teams[id];
    const active = state.winner === id;
    return (
      <aside className={`card flex w-[clamp(9rem,20.3vw,260px)] shrink-0 flex-col items-center self-stretch overflow-hidden border-4 text-center ${active ? 'ringing' : ''}`}
        style={{ borderColor: active ? t.color : 'white', boxShadow: active ? `0 0 3rem ${t.color}` : undefined }}>
        <div className="h-24 w-full shrink-0" style={{ background: `linear-gradient(160deg, ${t.color}, ${t.color}cc)` }} />
        <span className="-mt-14 grid h-28 w-28 shrink-0 place-items-center rounded-full border-4 border-white bg-cream shadow-soft">
          <Avatar id={t.avatar} team={id} className="h-20 w-20" />
        </span>
        <h2 className="mt-2 w-full break-words px-2 text-2xl font-black">{t.name}</h2>
        <div className="my-auto">
          <p key={t.score} className="pop text-7xl font-black tabular-nums" style={{ color: t.color }}>{t.score}</p>
          <p className="font-bold text-ink/50">نقطة</p>
        </div>
        <p className="mb-4 w-[85%] rounded-full py-1 text-lg font-bold"
          style={{ background: active ? t.color : `${t.color}1c`, color: active ? 'white' : t.color }}>
          {active ? <><Icon name="bell" className="me-2 inline h-6 w-6" />جرس نشط</> : state.blocked === id ? 'انتظروا دوركم' : 'بانتظار الجرس'}
        </p>
      </aside>
    );
  };

  let status = 'انتظروا المقدم لفتح الجرس';
  let tone = 'bg-brand/10 text-ink';
  if (state.bellOpen) { status = 'جرس نشط! اضغطوا للإجابة'; tone = 'bg-warm text-ink'; }
  if (state.winner !== null) { status = `الأسرع: ${state.teams[state.winner].name}`; tone = 'bg-brand text-white'; }
  if (state.timeLeft === 0) { status = 'انتهى الوقت'; tone = 'bg-alert text-white'; }
  if (awarded !== undefined) { status = `إجابة صحيحة لـ ${state.teams[awarded].name}`; tone = 'bg-brand text-white'; }
  const statusIcon = awarded !== undefined ? 'check' : state.timeLeft === 0 ? 'clock' : 'bell';

  return (
    <main className="stage flex h-screen w-screen flex-col overflow-hidden">
      {/* ترتيب العناصر من اليمين إلى اليسار: اللوغو، العنوان، المؤقت */}
      <header className="topbar h-[5.5rem] shrink-0 text-white">
        <div className="mx-auto grid h-full w-full max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-6">
          <Logo className="h-16 w-16 justify-self-start" />
          <div className="flex items-center gap-5">
            <h1 className="text-3xl font-black">تخمين <span className="text-[#FFD77A]">الصور</span></h1>
            <span className="rounded-full border border-white/30 bg-black/15 px-5 py-1 text-xl font-bold">الجولة {state.index + 1} / {puzzles.length}</span>
          </div>
          <div className="justify-self-end">
            <TimerRing left={state.timeLeft} total={state.duration} label={formatTime(state.timeLeft)} />
          </div>
        </div>
      </header>

      <div className="mx-auto flex min-h-0 w-full max-w-[1600px] flex-1 gap-4 px-6 py-4">
        {teamCard(1)}
        <section className="card flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center !rounded-[2rem] border-2 !border-gold/40 p-4">
          <div className="flex w-full flex-1 items-center">
            <PuzzleView key={state.index} puzzle={puzzle} labels={state.labels} />
          </div>
          {/* مساحة محجوزة للتلميح حتى لا تقفز الصور */}
          <div className="flex h-[4.5rem] shrink-0 items-center">
            {awarded !== undefined ? (
              <p className="pop flex items-center gap-3 rounded-full bg-brand px-10 py-1 text-3xl font-black text-white shadow-soft">
                <Icon name="check" className="h-8 w-8" />{puzzle.answer}
              </p>
            ) : state.hint && (
              <p className="pop flex items-center gap-3 rounded-full bg-gradient-to-l from-warm to-alert px-8 py-2 text-2xl font-black text-white shadow-soft">
                <Icon name="bulb" className="h-8 w-8" />التلميح: {puzzle.hint}
              </p>
            )}
          </div>
        </section>
        {teamCard(0)}
      </div>

      {/* من اليمين إلى اليسار: رمز QR، حالة الجرس، حالة الاتصال */}
      <footer className="h-[6.5rem] shrink-0 border-t-2 border-gold/30 bg-white/90">
        <div className="mx-auto grid h-full w-full max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-6">
          <div className="flex items-center gap-3 font-bold">
            <Qr path={`/buzzer/${room}`} className="h-[5.25rem] w-[5.25rem] rounded-lg border-2 border-brand/30" />
            <span>امسح للمشاركة<br /><span className="text-brand">بالجرس</span></span>
          </div>
          <p role="status" className={`flex items-center gap-3 rounded-full px-10 py-2 text-3xl font-black ${tone}`}>
            <Icon name={statusIcon} className="h-9 w-9" />{status}
          </p>
          <p className={`flex items-center gap-3 justify-self-end text-xl font-bold ${presence.host ? 'text-brand' : 'text-alert'}`}>
            <span className="live-dot" />{presence.host ? 'المقدم متصل' : 'المقدم غير متصل'}
          </p>
        </div>
      </footer>
    </main>
  );
}
