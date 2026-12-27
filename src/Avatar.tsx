/** أفاتار مرسومة بـ SVG: تظهر متطابقة على كل جهاز ولا تعتمد على خطوط الإيموجي */
const ink = '#1F3B36';
const eyes = (y: number) => (<><circle cx="24" cy={y} r="3" fill={ink} /><circle cx="40" cy={y} r="3" fill={ink} /></>);

const art = {
  lion: (<>
    <circle cx="32" cy="33" r="27" fill="#C9822B" /><circle cx="32" cy="34" r="18" fill="#FFD27A" />{eyes(30)}
    <path d="M28 37h8l-4 5z" fill={ink} /><path d="M32 42q-3 5-8 2M32 42q3 5 8 2" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />
  </>),
  eagle: (<>
    <circle cx="32" cy="32" r="27" fill="#6B4A32" /><path d="M13 30a19 19 0 0 1 38 0v12a19 14 0 0 1-38 0z" fill="#FDFBF7" />{eyes(29)}
    <path d="M25 36h14q0 9-7 16-7-7-7-16z" fill="#F2B632" />
  </>),
  fox: (<>
    <path d="M7 8l17 11h16L57 8l-3 29-22 22-22-22z" fill="#E87F3A" /><path d="M11 37l14-1 7 9 7-9 14 1-21 22z" fill="#FDFBF7" />{eyes(31)}
    <circle cx="32" cy="50" r="4" fill={ink} />
  </>),
  panda: (<>
    <circle cx="14" cy="14" r="10" fill={ink} /><circle cx="50" cy="14" r="10" fill={ink} /><circle cx="32" cy="34" r="25" fill="#fff" stroke={ink} strokeWidth="2" />
    <ellipse cx="22" cy="31" rx="7" ry="8" fill={ink} /><ellipse cx="42" cy="31" rx="7" ry="8" fill={ink} />
    <circle cx="23" cy="30" r="2.5" fill="#fff" /><circle cx="41" cy="30" r="2.5" fill="#fff" /><ellipse cx="32" cy="43" rx="5" ry="3.5" fill={ink} />
  </>),
  rocket: (<>
    <path d="M32 4c11 9 14 22 10 38H22C18 26 21 13 32 4z" fill="#E6EDF2" stroke={ink} strokeWidth="2" /><circle cx="32" cy="23" r="6" fill="#4AA8E0" stroke={ink} strokeWidth="2" />
    <path d="M22 30L11 47l12-4zM42 30l11 17-12-4z" fill="#E76F51" /><path d="M26 44h12l-6 17z" fill="#F4A261" />
  </>),
  star: (<path d="M32 4l8.5 18 19.5 2.5-14.5 13.5 4 19.500L32 48l-17.500 9.500 4-19.500L4 24.500 23.500 22z" fill="#F2B632" stroke="#A87718" strokeWidth="2.5" strokeLinejoin="round" />),
};

export type AvatarId = keyof typeof art;
export const avatarIds = Object.keys(art) as AvatarId[];

export default function Avatar({ id, team, className }: { id: string; team: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      {art[id as AvatarId] ?? art[team === 0 ? 'lion' : 'eagle']}
    </svg>
  );
}
