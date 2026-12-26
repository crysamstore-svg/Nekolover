import React, { useEffect, useState } from 'react';
import { Crown, Clock } from 'lucide-react';
import { vipManager } from '../utils/vipManager';

function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (days > 0) {
    return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
  }
  return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

export const VipOpenPromoBanner: React.FC = () => {
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    vipManager.getGlobalVipPromoRemainingMs()
  );

  useEffect(() => {
    const tick = () => {
      const next = vipManager.getGlobalVipPromoRemainingMs();
      setRemainingMs(next);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (remainingMs <= 0) return null;

  return (
    <div
      role="status"
      aria-live="off"
      className="relative z-30 border-b border-amber-300/35 bg-gradient-to-r from-[#281529] via-[#3a1d28] to-[#1a2726] px-3 py-1.5 text-center shadow-md"
    >
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs font-semibold text-amber-100">
        <span className="inline-flex items-center gap-1.5 text-amber-300">
          <Crown className="h-3.5 w-3.5 shrink-0" />
          <span>VIP abierto gratis para todos hasta el 31 de diciembre</span>
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-[10.5px] sm:text-[11px] text-amber-200/95 bg-black/30 px-2 py-0.5 rounded-md border border-amber-300/25">
          <Clock className="h-3 w-3 shrink-0" />
          <span>{formatRemaining(remainingMs)}</span>
        </span>
        <span className="hidden sm:inline text-purple-100/75 font-normal">
          Al terminar volverá automáticamente al plan anterior
        </span>
      </div>
    </div>
  );
};
