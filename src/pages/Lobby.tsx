import { useNavigate, useOutletContext } from 'react-router-dom';
import Icon from '../Icons';
import { Qr, TopBar } from '../components';
import { isLocalMode } from '../lib/sync';
import { unlockAudio } from '../lib/sounds';
import type { TvContext } from './TvRoom';

export default function Lobby() {
  const { room, state, presence, connected } = useOutletContext<TvContext>();
  const navigate = useNavigate();

  return (
    <main className="stage flex h-screen flex-col overflow-hidden">
      <TopBar>
        <span className="me-auto rounded-full bg-gold px-5 py-1 text-lg font-black text-ink">الجولة: التجهيز</span>
        <span className="rounded-full border border-white/30 bg-black/15 px-5 py-1 text-lg font-bold">
          رمز الغرفة <bdi className="font-black tracking-widest text-[#FFD77A]">{room}</bdi> • {isLocalMode ? 'وضع محلي' : connected ? 'الخادم متصل' : 'جارٍ الاتصال...'}
        </span>
      </TopBar>

      <div className="flex flex-1 flex-col items-center justify-evenly px-10">
        {isLocalMode && (
          <p className="rounded-full border border-alert/40 bg-alert/10 px-5 py-1 font-bold text-ink">
            وضع التجربة المحلي: الجوالات لن تتصل قبل إضافة مفاتيح Supabase (راجع README)
          </p>
        )}
        <section className="grid grid-cols-2 gap-12">
          <ConnectCard icon="phone" color="#1B8E63" title="ربط جهاز المقدم" text="امسح الكود بجوال المقدم لإدارة اللعبة" path={`/host/${room}`}>
            <p role="status" className={`flex items-center justify-center gap-3 text-xl font-black ${presence.host ? 'text-brand' : 'text-ink/60'}`}>
              <span className="live-dot" />{presence.host ? 'المقدم متصل ✅' : 'بانتظار اتصال المقدم...'}
            </p>
          </ConnectCard>
          <ConnectCard icon="bell" color="#D9A441" title="ربط جرس اللاعبين" text="امسح الكود، اختر فريقك، واستعد للجرس" path={`/buzzer/${room}`}>
            <p role="status" className="flex justify-center gap-3 text-lg font-bold">
              {state.teams.map((t, i) => (
                <span key={i} className="rounded-full px-4" style={{ color: t.color, background: `${t.color}1c` }}>
                  {presence.players[i] ? `✅ ${t.name} (${presence.players[i]})` : `⏳ ${t.name}`}
                </span>
              ))}
            </p>
          </ConnectCard>
        </section>
        <button className="btn bg-brand px-16 py-3 text-2xl" onClick={() => { unlockAudio(); navigate(`/tv/${room}`); }}>
          متابعة إلى شاشة العرض ←
        </button>
      </div>
    </main>
  );
}

function ConnectCard(props: {
  icon: 'phone' | 'bell'; color: string; title: string; text: string; path: string; children: React.ReactNode;
}) {
  return (
    <div className="card flex w-[31rem] flex-col items-center overflow-hidden !rounded-[2rem] pb-5 text-center">
      <div className="h-3 w-full" style={{ background: props.color }} />
      <h2 className="mt-4 flex items-center gap-3 text-3xl font-black">
        <span className="grid h-12 w-12 place-items-center rounded-2xl text-white" style={{ background: props.color }}>
          <Icon name={props.icon} className="h-8 w-8" />
        </span>
        {props.title}
      </h2>
      <p className="mb-4 mt-1 text-ink/70">{props.text}</p>
      {/* زوايا إطار المسح */}
      <div className="relative p-4">
        {['left-0 top-0 border-l-4 border-t-4 rounded-tl-2xl', 'right-0 top-0 border-r-4 border-t-4 rounded-tr-2xl',
          'left-0 bottom-0 border-b-4 border-l-4 rounded-bl-2xl', 'right-0 bottom-0 border-b-4 border-r-4 rounded-br-2xl'].map((c) => (
          <span key={c} aria-hidden className={`absolute h-10 w-10 ${c}`} style={{ borderColor: props.color }} />
        ))}
        <Qr path={props.path} className="h-[14rem] w-[14rem]" />
      </div>
      <div className="mt-4 w-full">{props.children}</div>
    </div>
  );
}
