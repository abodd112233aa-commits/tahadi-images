import { useEffect, useLayoutEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import type { Puzzle } from './types';
import { unlockAudio } from './lib/sounds';
import Logo from './Logo';

/** يكبّر كل شيء بنسبة حجم التلفزيون، فلا يظهر سكرول على أي مقاس */
export function useTvScale() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const fit = () => { root.style.fontSize = `${Math.min(window.innerWidth / 80, window.innerHeight / 45)}px`; };
    fit();
    window.addEventListener('resize', fit);
    return () => { window.removeEventListener('resize', fit); root.style.fontSize = ''; };
  }, []);
}

export function useAudioUnlock() {
  useEffect(() => {
    window.addEventListener('pointerdown', unlockAudio);
    window.addEventListener('keydown', unlockAudio);
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);
}

export function Qr({ path, className }: { path: string; className: string }) {
  return (
    <QRCodeSVG value={`${window.location.origin}/#${path}`} size={256} marginSize={1}
      className={className} data-path={path} />
  );
}

export function TopBar({ children }: { children?: React.ReactNode }) {
  return (
    <header className="topbar flex h-[5.5rem] shrink-0 items-center gap-4 px-8 text-white">
      <Logo className="h-16 w-16" />
      <h1 className="text-3xl font-black">تخمين <span className="text-[#FFD77A]">الصور</span></h1>
      {children}
    </header>
  );
}

/** المؤقت على شكل حلقة تتناقص */
export function TimerRing({ left, total, label }: { left: number; total: number; label: string }) {
  const danger = left <= 5;
  return (
    <div className={`relative grid h-[5rem] w-[5rem] place-items-center rounded-full bg-white ${danger ? 'ringing' : ''}`}>
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="18" cy="18" r="16" fill="none" stroke="#E6EFEA" strokeWidth="3" />
        <circle cx="18" cy="18" r="16" fill="none" stroke={danger ? '#E76F51' : '#D9A441'} strokeWidth="3"
          strokeLinecap="round" pathLength="100" strokeDasharray={`${(left / total) * 100} 100`} />
      </svg>
      <span className={`text-xl font-black tabular-nums ${danger ? 'text-alert' : 'text-ink'}`}><bdi>{label}</bdi></span>
    </div>
  );
}

export function PuzzleView({ puzzle, labels, compact }: { puzzle: Puzzle; labels: boolean; compact?: boolean }) {
  return (
    <div className="flex w-full items-center justify-center gap-4">
      {puzzle.parts.map((part, i) => (
        <div key={i} className="contents">
          {i > 0 && (
            <span aria-label="زائد" className={`grid shrink-0 place-items-center rounded-full bg-alert font-black leading-none text-white shadow-soft ${compact ? 'h-9 w-9 text-2xl' : 'h-24 w-24 text-7xl'}`}>+</span>
          )}
          <figure className={`pop flex min-w-0 flex-col items-center rounded-3xl border border-black/5 bg-gradient-to-b from-white to-[#F1F5EF] ${compact ? 'p-1 px-3' : 'max-w-[22rem] flex-1 p-4 shadow-soft'}`}>
            <img src={part.image} alt={labels ? part.label : `الصورة ${i + 1}`}
              className={`object-contain ${compact ? 'h-14 w-14' : 'h-[16rem] w-full'}`} />
            {labels && <figcaption className={compact ? 'font-bold' : 'mt-3 w-full rounded-2xl bg-brand/10 text-center text-4xl font-black'}>{part.label}</figcaption>}
          </figure>
        </div>
      ))}
    </div>
  );
}
