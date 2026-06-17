import type { TireStatus } from '../types';
import { statusLabels, statusColors } from '../utils/helpers';
import { cn } from '../lib/utils';

interface StatusBadgeProps {
  status: TireStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 text-xs font-medium border rounded',
        statusColors[status],
        className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full mr-1.5', {
        'bg-accent-green': status === 'WAREHOUSED' || status === 'FINAL_INSPECTED' || status === 'VULCANIZED',
        'bg-accent-orange': status === 'VULCANIZING',
        'bg-accent-yellow': status === 'INSPECTED' || status === 'GROUND' || status === 'REPAIRED' || status === 'TREAD_APPLIED',
        'bg-accent-blue': status === 'PURCHASED' || status === 'GRINDING' || status === 'REPAIRING',
        'bg-accent-red': status === 'INSPECTION_FAILED',
        'bg-gray-400': status === 'SCRAPPED',
      })} />
      {statusLabels[status]}
    </span>
  );
}
