'use client';

/** Welcome screen with the sample logo; it closes as a shrinking circle. */
export default function Splash() {
  return (
    <section className="splash" aria-label="ولوفان">
      <span className="splash-blob a" aria-hidden="true" />
      <span className="splash-blob b" aria-hidden="true" />
      <div className="splash-mark">
        <svg width="84" height="84" viewBox="0 0 40 40" role="img" aria-label="نشان نمونهٔ ولوفان">
          <path d="M10 12l10 17 10-17" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className="splash-v" />
          <circle cx="20" cy="9.5" r="3" className="splash-dot" />
        </svg>
      </div>
      <h1 className="splash-name">ولوفان</h1>
      <p className="splash-hello">کلاس تموم شد؟ بریم یه جای تازه.</p>
      <span className="splash-demo">نسخهٔ نمایشی · لوگوی نمونه</span>
    </section>
  );
}
