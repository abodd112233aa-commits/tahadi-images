import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../Icons';
import Logo from '../Logo';
import { useTvScale } from '../components';
import { unlockAudio } from '../lib/sounds';

const features = [
  { icon: 'bell', text: 'جرس سريع فوري' },
  { icon: 'phone', text: 'تحكم بالجوال عبر QR' },
  { icon: 'team', text: 'لعب جماعي' },
] as const;

const steps = [
  { icon: 'tv', title: 'شاشة التلفزيون', text: 'اكتبوا اسمي الفريقين وأنشئوا الغرفة. التلفزيون يعرض الصور والنقاط والمؤقت.' },
  { icon: 'phone', title: 'ربط المقدم', text: 'يمسح المقدم رمز QR الخاص به، فيرى الإجابة ويتحكم بالجرس والتلميح والنقاط.' },
  { icon: 'bell', title: 'جرس اللاعبين', text: 'يمسح اللاعبون رمزهم ويختارون فريقهم. أسرع ضغطة تقفل الجرس على الفريق الآخر.' },
] as const;

export default function Home() {
  useTvScale();
  const navigate = useNavigate();
  const [help, setHelp] = useState(false);
  const start = () => { unlockAudio(); navigate('/setup'); };

  useEffect(() => {
    if (!help) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setHelp(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [help]);

  return (
    <main className="stage relative flex h-screen flex-col items-center overflow-hidden">
      <div className="relative flex flex-1 flex-col items-center justify-center gap-5 text-center">
        <Logo className="h-[13rem] w-[13rem] drop-shadow-xl" />
        <h1 className="text-7xl font-black text-brand">
          تخمين <span className="text-gold-dark">الصور</span>
        </h1>
        <p className="rounded-full border-2 border-gold bg-white px-8 py-1 text-2xl font-bold shadow-soft">
          لعبة الذكاء والسرعة الجماعية
        </p>
        <div className="mt-3 flex gap-5">
          <button onClick={start} className="btn w-[20rem] bg-brand py-3 text-3xl">ابدأ اللعبة</button>
          <button onClick={() => setHelp(true)} className="btn w-[16rem] bg-gold py-3 text-3xl !text-ink">شرح اللعبة</button>
        </div>
      </div>

      <ul className="topbar relative flex w-full justify-center gap-16 !border-b-0 border-t-[0.3rem] border-t-gold py-4 text-2xl font-bold text-white">
        {features.map((f) => (
          <li key={f.text} className="flex items-center gap-3"><Icon name={f.icon} className="h-8 w-8 text-[#FFD77A]" />{f.text}</li>
        ))}
      </ul>

      {help && (
        <div className="absolute inset-0 z-10 grid place-items-center bg-ink/60 p-8" onClick={() => setHelp(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[68rem] rounded-3xl bg-cream p-8 text-center shadow-soft">
            <h2 id="help-title" className="text-4xl font-black text-brand">كيف تلعبون؟</h2>
            <ol className="my-6 grid grid-cols-3 gap-5">
              {steps.map((s, i) => (
                <li key={s.title} className="card flex flex-col items-center gap-2 border-t-4 !border-t-gold p-5">
                  <span className="grid h-24 w-24 place-items-center rounded-full bg-brand text-white"><Icon name={s.icon} className="h-14 w-14" /></span>
                  <h3 className="text-2xl font-black">{i + 1}. {s.title}</h3>
                  <p className="text-lg font-bold text-ink/70">{s.text}</p>
                </li>
              ))}
            </ol>
            <p className="mb-6 text-xl font-bold">كل إجابة صحيحة = <span className="text-brand">+10 نقاط</span></p>
            <div className="flex justify-center gap-4">
              <button autoFocus onClick={start} className="btn w-[18rem] bg-brand py-3 text-2xl">ابدأ اللعبة</button>
              <button onClick={() => setHelp(false)} className="btn w-[12rem] bg-gold py-3 text-2xl !text-ink">رجوع</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
