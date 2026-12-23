import { useCrossingState } from '../../hooks/useCrossingState';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { NextTrainCard } from '../../components/shared/NextTrainCard';
import { VoteToggle } from '../../components/shared/VoteToggle';
import { RefreshCw, Loader2, AlertCircle, Info } from 'lucide-react';
import { formatDisplayTime, getRelativeTime } from '../../utils/schedule';

export function StatusView() {
  const {
    currentStatus,
    nextTrains,
    confidence,
    lastUpdated,
    userVote,
    isLoading,
    error,
    refresh,
    submitVote
  } = useCrossingState();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="mt-4 text-gray-600 dark:text-gray-400">Loading crossing status...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-red-800 dark:text-red-200">Failed to load schedule</h3>
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        </div>
        <button
          onClick={refresh}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  const statusColors = {
    open: 'bg-green-500',
    closed: 'bg-red-500',
    'closing-soon': 'bg-yellow-500',
  };

  return (
    <div className="space-y-6">
      {/* Status Hero */}
      <div className="relative overflow-hidden rounded-2xl p-6"
        style={{ background: `linear-gradient(135deg, ${statusColors[currentStatus]}15, ${statusColors[currentStatus]}05)` }}>
        <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${statusColors[currentStatus]}20, transparent)` }} />
        <div className="relative flex flex-col items-center gap-4">
          <StatusBadge status={currentStatus} confidence={confidence} />

          {currentStatus !== 'open' && nextTrains.length > 0 && (
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {currentStatus === 'closed' ? 'Crossing closed until' : 'Crossing closes in'}
              </p>
              <p className="text-3xl font-mono font-bold text-gray-900 dark:text-gray-100">
                {formatDisplayTime(
                  currentStatus === 'closed'
                    ? nextTrains[0].estimatedClosureEnd
                    : nextTrains[0].estimatedCrossing
                )}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {getRelativeTime(
                  currentStatus === 'closed'
                    ? nextTrains[0].estimatedClosureEnd
                    : nextTrains[0].estimatedCrossing
                )}
              </p>
            </div>
          )}

          {currentStatus === 'open' && nextTrains.length > 0 && (
            <div className="text-center text-gray-600 dark:text-gray-400">
              <p>Next crossing in {getRelativeTime(nextTrains[0].estimatedCrossing)}</p>
              <p className="text-lg font-mono font-semibold text-gray-900 dark:text-gray-100 mt-1">
                {formatDisplayTime(nextTrains[0].estimatedCrossing)}
              </p>
            </div>
          )}

          {nextTrains.length === 0 && (
            <p className="text-gray-600 dark:text-gray-400">No scheduled crossings today</p>
          )}
        </div>
      </div>

      {/* Next Trains */}
      {nextTrains.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
            Upcoming Trains
            <span className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 rounded-full text-gray-600 dark:text-gray-300">
              {nextTrains.length}
            </span>
          </h2>
          <div className="space-y-3">
            {nextTrains.map((train, index) => (
              <NextTrainCard key={`${train.train.number}-${train.train.scheduledCrossingTime}`} train={train} index={index} />
            ))}
          </div>
        </div>
      )}

      {/* Vote Toggle */}
      <VoteToggle
        currentVote={userVote}
        onVote={submitVote}
        disabled={nextTrains.length === 0}
      />

      {/* Last Updated */}
      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-1">
          <Info className="w-3 h-3" />
          <span>Schedule-based predictions with historical delay estimates</span>
        </div>
        <div className="flex items-center gap-1">
          <span>Last updated: {lastUpdated ? formatDisplayTime(lastUpdated) : '—'}</span>
          <button
            onClick={refresh}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
            aria-label="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}