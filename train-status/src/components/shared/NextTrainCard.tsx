import type { NextTrain } from '../../types/crossing';
import { formatDisplayTime, getRelativeTime } from '../../utils/schedule';
import { Train, Clock, AlertTriangle } from 'lucide-react';

const typeConfig = {
  express: { label: 'Express', bg: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200', icon: '⚡' },
  passenger: { label: 'Passenger', bg: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200', icon: '🚂' },
  freight: { label: 'Freight', bg: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200', icon: '🚃' },
  suburban: { label: 'Suburban', bg: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200', icon: '🚇' },
  other: { label: 'Other', bg: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200', icon: '🚆' },
};

const confidenceConfig = {
  high: { bg: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200', icon: '✓' },
  medium: { bg: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200', icon: '~' },
  low: { bg: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200', icon: '?' },
};

interface NextTrainCardProps {
  train: NextTrain;
  index: number;
}

export function NextTrainCard({ train, index }: NextTrainCardProps) {
  const { train: t, estimatedCrossing, estimatedClosureStart, estimatedClosureEnd, delayMinutes, confidence } = train;
  const type = typeConfig[t.type];
  const conf = confidenceConfig[confidence];
  const isNext = index === 0;
  const now = new Date();
  const isActive = estimatedClosureStart <= now && estimatedClosureEnd > now;

  return (
    <div className={`relative p-4 rounded-xl border transition-all ${
      isNext ? 'border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
    }`}>
      {isNext && (
        <div className="absolute -top-2 left-4 px-2 py-0.5 text-xs font-bold bg-blue-600 text-white rounded-full">
          NEXT
        </div>
      )}

      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center text-2xl bg-gray-100 dark:bg-gray-700">
          {type.icon}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-lg truncate">{t.name}</h3>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${type.bg}`}>
              {type.label}
            </span>
            {t.isFreight && (
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                Freight
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 flex-wrap">
            <span className="flex items-center gap-1">
              <Train className="w-4 h-4" />
              #{t.number}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              Scheduled: {t.scheduledCrossingTime}
            </span>
            {delayMinutes > 0 && (
              <span className="flex items-center gap-1 text-orange-600 dark:text-orange-400">
                <AlertTriangle className="w-4 h-4" />
                ~{delayMinutes} min delay
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 text-right">
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${conf.bg}`}>
            {conf.icon} {confidence.charAt(0).toUpperCase() + confidence.slice(1)}
          </div>
          <div className="text-lg font-mono font-semibold text-gray-900 dark:text-gray-100">
            {formatDisplayTime(estimatedCrossing)}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {getRelativeTime(estimatedCrossing)}
          </div>
        </div>
      </div>

      {isActive && (
        <div className="mt-3 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2 text-red-800 dark:text-red-200">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">CROSSING CURRENTLY CLOSED</span>
          <span className="ml-auto text-xs">Opens ~{formatDisplayTime(estimatedClosureEnd)}</span>
        </div>
      )}
    </div>
  );
}