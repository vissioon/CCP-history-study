import { getPeriodById } from '../data';
import type { PeriodId } from '../types/history';

interface PeriodBadgeProps {
  periodId: PeriodId;
  compact?: boolean;
}

export function PeriodBadge({ periodId, compact = false }: PeriodBadgeProps) {
  const period = getPeriodById(periodId);
  if (!period) return null;

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-medium tracking-wide"
      style={{
        borderColor: `${period.accentColor}40`,
        backgroundColor: `${period.accentColor}0D`,
        color: period.accentColor,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: period.accentColor }}
      />
      <span>{compact ? period.shortName : period.name}</span>
    </span>
  );
}
