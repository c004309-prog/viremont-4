export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-11 w-11 items-center justify-center rounded-md border border-gold/35 bg-[linear-gradient(180deg,rgba(201,162,74,0.18),rgba(201,162,74,0.04))] text-base font-bold text-gold shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_30px_rgba(0,0,0,0.24)]">
        <span className="relative z-10">V</span>
        <span className="absolute inset-[5px] rounded-sm border border-white/10" />
      </div>
      <div>
        <p className="text-lg font-semibold tracking-[0.24em] text-white">VIREMONT</p>
        <p className="text-[10px] uppercase tracking-[0.34em] text-slate-500">Financial systems platform</p>
      </div>
    </div>
  );
}
