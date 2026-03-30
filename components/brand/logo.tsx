export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-11 w-11 items-center justify-center rounded-[1.35rem] border border-gold/40 bg-[radial-gradient(circle_at_top,rgba(201,162,74,0.35),rgba(201,162,74,0.08)_55%,rgba(0,0,0,0)_80%)] text-lg font-bold text-gold shadow-[0_0_0_1px_rgba(201,162,74,0.14)]">
        <span className="relative z-10">V</span>
        <span className="absolute inset-[5px] rounded-[1rem] border border-white/10" />
      </div>
      <div>
        <p className="font-serif text-lg tracking-[0.28em] text-white">VIREMONT</p>
        <p className="text-[10px] uppercase tracking-[0.34em] text-slate-400">Capital intelligence suite</p>
      </div>
    </div>
  );
}
