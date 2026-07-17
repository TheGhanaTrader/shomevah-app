export function Logo({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="relative">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 flex items-center justify-center shadow-gold">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-neutral-900">
            <path
              d="M5 11l1.5-4.5A2 2 0 018.4 5h7.2a2 2 0 011.9 1.5L19 11M5 11h14M5 11a2 2 0 00-2 2v3a1 1 0 001 1h1m15-6a2 2 0 012 2v3a1 1 0 01-1 1h-1M7 17h10M7 17v1.5a.5.5 0 01-.5.5h-1a.5.5 0 01-.5-.5V17m12 0v1.5a.5.5 0 00.5.5h1a.5.5 0 00.5-.5V17"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
      <div className="leading-none">
        <p className="font-display font-bold text-base tracking-tight text-neutral-900 dark:text-white">
          Shomevah
        </p>
        <p className="text-[10px] font-medium tracking-[0.15em] uppercase text-gold-500 dark:text-gold-400">
          Auto Deals
        </p>
      </div>
    </div>
  );
}
