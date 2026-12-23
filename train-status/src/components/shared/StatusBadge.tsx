import type { CrossingStatus, ConfidenceLevel } from '../../types/crossing';

interface StatusBadgeProps {
  status: CrossingStatus;
  confidence: ConfidenceLevel;
}

const statusConfig = {
  open: {
    label: 'OPEN',
    bg: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    icon: '✓',
  },
  closed: {
    label: 'CLOSED',
    bg: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    icon: '✕',
  },
  'closing-soon': {
    label: 'CLOSING SOON',
    bg: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    icon: '⚠',
  },
};

const confidenceConfig = {
  high: { label: 'High', bg: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
  medium: { label: 'Medium', bg: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' },
  low: { label: 'Low', bg: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' },
};

export function StatusBadge({ status, confidence }: StatusBadgeProps) {
  const s = statusConfig[status];
  const c = confidenceConfig[confidence];

  return (
    <div className="flex flex-col items-center gap-2">
      <span className={`px-6 py-3 rounded-xl text-2xl font-bold ${s.bg} animate-pulse`}>
        {s.icon} {s.label}
      </span>
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${c.bg}`}>
        Confidence: {c.label}
      </span>
    </div>
  );
}