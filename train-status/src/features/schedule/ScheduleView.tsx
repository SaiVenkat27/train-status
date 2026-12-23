import { useCrossingState } from '../../hooks/useCrossingState';
import { formatDisplayTime, getRelativeTime, trainRunsToday } from '../../utils/schedule';
import type { TrainSchedule } from '../../types/crossing';
import { Train, Clock, Calendar } from 'lucide-react';

const typeConfig = {
  express: { label: 'Express', bg: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200', icon: '⚡' },
  passenger: { label: 'Passenger', bg: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200', icon: '🚂' },
  freight: { label: 'Freight', bg: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200', icon: '🚃' },
  suburban: { label: 'Suburban', bg: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200', icon: '🚇' },
  other: { label: 'Other', bg: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200', icon: '🚆' },
};

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface ScheduleRowProps {
  train: TrainSchedule;
  estimatedCrossing: Date;
  estimatedClosureEnd: Date;
  delayMinutes: number;
  isToday: boolean;
}

function ScheduleRow({ train, estimatedCrossing, estimatedClosureEnd, delayMinutes, isToday }: ScheduleRowProps) {
  const type = typeConfig[train.type];
  const now = new Date();
  const isActive = estimatedCrossing <= now && estimatedClosureEnd > now;
  const isPast = estimatedClosureEnd <= now;

  return (
    <tr className={`border-b border-gray-200 dark:border-gray-700 transition-colors ${
      isActive ? 'bg-red-50 dark:bg-red-900/10' : isPast ? 'opacity-50' : ''
    }`}>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{type.icon}</span>
          <div>
            <p className="font-medium text-gray-900 dark:text-gray-100">{train.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">#{train.number}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-center">
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${type.bg}`}>
          {type.label}
        </span>
        {train.isFreight && (
          <span className="ml-1 px-1.5 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
            F
          </span>
        )}
      </td>
      <td className="px-4 py-3 text-center">
        <div className="flex items-center justify-center gap-1 text-sm text-gray-600 dark:text-gray-400">
          <Clock className="w-4 h-4" />
          <span>{train.scheduledCrossingTime}</span>
        </div>
        {delayMinutes > 0 && (
          <div className="text-xs text-orange-600 dark:text-orange-400 mt-0.5">
            ~{delayMinutes} min delay
          </div>
        )}
      </td>
      <td className="px-4 py-3 text-center">
        <div className="text-lg font-mono font-semibold text-gray-900 dark:text-gray-100">
          {formatDisplayTime(estimatedCrossing)}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {getRelativeTime(estimatedCrossing)}
        </div>
      </td>
      <td className="px-4 py-3 text-center">
        <div className="text-sm font-mono text-gray-600 dark:text-gray-400">
          {formatDisplayTime(estimatedClosureEnd)}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          4 min closure
        </div>
      </td>
      <td className="px-4 py-3 text-center">
        <div className="flex items-center justify-center gap-1">
          {train.days.map(d => (
            <span
              key={d}
              className={`w-6 h-6 text-xs font-medium rounded ${d === new Date().getDay() && isToday
                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                : train.days.includes(d)
                  ? 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200'
                  : 'bg-gray-100 text-gray-300 dark:bg-gray-700 dark:text-gray-500'
              }`}
            >
              {dayNames[d]}
            </span>
          ))}
        </div>
      </td>
      <td className="px-4 py-3 text-center">
        {isActive && (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            ACTIVE
          </span>
        )}
        {isPast && (
          <span className="text-xs text-gray-400 dark:text-gray-500">Passed</span>
        )}
        {!isActive && !isPast && (
          <span className="text-xs text-green-600 dark:text-green-400">Scheduled</span>
        )}
      </td>
    </tr>
  );
}

export function ScheduleView() {
  const { events, lastUpdated, isLoading, error, refresh } = useCrossingState();
  const now = new Date();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-gray-600 dark:text-gray-400">Loading schedule...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-center">
        <p className="text-red-800 dark:text-red-200">Failed to load schedule</p>
        <button onClick={refresh} className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
          Retry
        </button>
      </div>
    );
  }

  const todayTrains = events.filter(t => trainRunsToday(t, now));
  const otherTrains = events.filter(t => !trainRunsToday(t, now));

  const renderTrainRows = (trains: TrainSchedule[], isToday: boolean) => {
    if (trains.length === 0) return null;

    return trains
      .map(train => {
        const estimatedCrossing = new Date(now);
        const [hours, minutes] = train.scheduledCrossingTime.split(':').map(Number);
        estimatedCrossing.setHours(hours, minutes, 0, 0);
        estimatedCrossing.setMinutes(estimatedCrossing.getMinutes() + train.typicalDelayMinutes);

        const estimatedClosureEnd = new Date(estimatedCrossing);
        estimatedClosureEnd.setMinutes(estimatedClosureEnd.getMinutes() + 4); // typical closure

        return (
          <ScheduleRow
            key={`${train.number}-${train.scheduledCrossingTime}`}
            train={train}
            estimatedCrossing={estimatedCrossing}
            estimatedClosureEnd={estimatedClosureEnd}
            delayMinutes={train.typicalDelayMinutes}
            isToday={isToday}
          />
        );
      })
      .sort((a, b) => {
        const timeA = a.props.estimatedCrossing.getTime();
        const timeB = b.props.estimatedCrossing.getTime();
        return timeA - timeB;
      });
  };

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="flex items-center justify-between flex-wrap gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {todayTrains.length} trains today
          </span>
          <span className="flex items-center gap-1">
            <Train className="w-4 h-4" />
            {events.length} total in schedule
          </span>
        </div>
        <button
          onClick={refresh}
          className="flex items-center gap-1 px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      {/* Today's Trains */}
      {todayTrains.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
            Today's Schedule
            <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200 rounded-full">
              {todayTrains.length}
            </span>
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">Train</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-300">Type</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-300">Scheduled</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-300">Estimated</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-300">Opens</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-300">Days</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-300">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {renderTrainRows(todayTrains, true)}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Other Days */}
      {otherTrains.length > 0 && (
        <details className="group">
          <summary className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl cursor-pointer list-none">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              Other Days
              <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200 rounded-full">
                {otherTrains.length}
              </span>
            </h2>
            <svg className="w-5 h-5 text-gray-500 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </summary>
          <div className="p-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">Train</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-300">Type</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-300">Scheduled</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-300">Days</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {otherTrains
                  .sort((a, b) => a.scheduledCrossingTime.localeCompare(b.scheduledCrossingTime))
                  .map(train => (
                    <tr key={`${train.number}-${train.scheduledCrossingTime}`} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{typeConfig[train.type].icon}</span>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-gray-100">{train.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">#{train.number}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeConfig[train.type].bg}`}>
                          {typeConfig[train.type].label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                          <Clock className="w-4 h-4" />
                          <span>{train.scheduledCrossingTime}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {train.days.map(d => (
                            <span
                              key={d}
                              className={`w-6 h-6 text-xs font-medium rounded ${
                                train.days.includes(d)
                                  ? 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200'
                                  : 'bg-gray-100 text-gray-300 dark:bg-gray-700 dark:text-gray-500'
                              }`}
                            >
                              {dayNames[d]}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </details>
      )}

      {/* Last Updated */}
      <div className="text-xs text-gray-500 dark:text-gray-400 text-center pt-4 border-t border-gray-200 dark:border-gray-700">
        Schedule last updated: {lastUpdated ? lastUpdated.toLocaleString() : '—'}
        <br />
        Source: Manual seed - South Central Railway timetable
      </div>
    </div>
  );
}