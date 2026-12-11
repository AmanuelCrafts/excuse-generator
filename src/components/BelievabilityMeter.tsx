'use client';

import type { RiskLabel } from '@/types/excuse';

interface BelievabilityMeterProps {
  score: number;
  riskLabel: RiskLabel;
  alibiTip: string;
}

const RISK_STYLES: Record<RiskLabel, { badge: string; bar: string; dot: string }> = {
  'Low risk': {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    bar: 'bg-gradient-to-r from-emerald-400 to-emerald-500',
    dot: 'bg-emerald-500',
  },
  'Medium risk': {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    bar: 'bg-gradient-to-r from-amber-400 to-amber-500',
    dot: 'bg-amber-500',
  },
  'High risk': {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    bar: 'bg-gradient-to-r from-rose-400 to-rose-500',
    dot: 'bg-rose-500',
  },
};

export function BelievabilityMeter({ score, riskLabel, alibiTip }: BelievabilityMeterProps) {
  const styles = RISK_STYLES[riskLabel];

  return (
    <div className="rounded-xl border border-zinc-200/90 bg-zinc-50/70 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            [ Believability ]
          </span>
          <span className="text-sm font-bold text-zinc-900 tabular-nums">{score}%</span>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles.badge}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
          {riskLabel}
        </span>
      </div>

      <div
        className="h-2 w-full overflow-hidden rounded-full bg-zinc-200/80"
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Believability score"
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${styles.bar}`}
          style={{ width: `${score}%` }}
        />
      </div>

      <p className="text-xs leading-relaxed text-zinc-600">
        <span className="font-semibold text-zinc-800">Alibi tip:</span> {alibiTip}
      </p>
    </div>
  );
}
