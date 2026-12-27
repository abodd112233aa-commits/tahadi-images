/** شعار «تخمين الصور»: صورة + صورة = ؟ */
export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 440 440" className={className} role="img" aria-label="شعار تخمين الصور">
      <circle cx="220" cy="220" r="213" fill="#FDFBF7" stroke="#D9A441" strokeWidth="12" />
      <g transform="translate(10 40)">
        <g transform="rotate(-11 125 170)">
          <rect x="40" y="70" width="170" height="210" rx="28" fill="#1B8E63" />
          <rect x="56" y="86" width="138" height="142" rx="16" fill="#FDFBF7" />
          <circle cx="94" cy="128" r="19" fill="#D9A441" />
          <path d="M56 206 L104 158 L136 194 L158 176 L194 212 Q194 228 178 228 H72 Q56 228 56 212 Z" fill="#1B8E63" />
        </g>
        <g transform="rotate(11 295 170)">
          <rect x="210" y="70" width="170" height="210" rx="28" fill="#D9A441" />
          <rect x="226" y="86" width="138" height="142" rx="16" fill="#FDFBF7" />
          <path d="M295 204 C252 176 250 126 278 126 Q292 126 295 142 Q298 126 312 126 C340 126 338 176 295 204 Z" fill="#E76F51" />
        </g>
        <circle cx="210" cy="240" r="78" fill="#1F3B36" stroke="#FDFBF7" strokeWidth="12" />
        <path d="M184 222 C184 182 240 186 238 222 C237 246 210 242 210 265" fill="none" stroke="#FFD77A" strokeWidth="18" strokeLinecap="round" />
        <circle cx="210" cy="290" r="11" fill="#FFD77A" />
      </g>
    </svg>
  );
}
