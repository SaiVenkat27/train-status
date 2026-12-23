import type { TrainSchedule, NextTrain, CrossingStatus, ConfidenceLevel, CrossingConfig } from '../types/crossing';
import { addDays, addMinutes, isAfter, format } from 'date-fns';

const CLOSING_SOON_MINUTES = 10;

/**
 * Check if a train is in the timetable on a date, whatever its running days
 */
export function isTrainValidOn(train: TrainSchedule, date: Date): boolean {
  const day = format(date, 'yyyy-MM-dd');
  return (!train.validFrom || day >= train.validFrom) && (!train.validUntil || day <= train.validUntil);
}

/**
 * Check if a train passes the crossing on a given day
 */
export function trainRunsToday(train: TrainSchedule, date: Date = new Date()): boolean {
  return train.days.includes(date.getDay()) && isTrainValidOn(train, date);
}

/**
 * Parse HH:mm time string to Date object for today
 */
export function parseTimeToDate(timeStr: string, baseDate: Date = new Date()): Date {
  const [hours, minutes] = timeStr.split(':').map(Number);
  const date = new Date(baseDate);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

/**
 * Get estimated crossing time with historical delay applied
 */
export function getEstimatedCrossing(train: TrainSchedule, baseDate: Date = new Date()): Date {
  const scheduled = parseTimeToDate(train.scheduledCrossingTime, baseDate);
  return addMinutes(scheduled, train.typicalDelayMinutes);
}

/**
 * Get the time the gate is expected to be down for a train.
 * It closes before the train arrives, not when the train arrives.
 */
export function getClosureWindow(
  train: TrainSchedule,
  crossing: CrossingConfig,
  baseDate: Date = new Date()
): { estimatedCrossing: Date; estimatedClosureStart: Date; estimatedClosureEnd: Date } {
  const estimatedCrossing = getEstimatedCrossing(train, baseDate);
  return {
    estimatedCrossing,
    estimatedClosureStart: addMinutes(estimatedCrossing, -crossing.closesBeforeMinutes),
    estimatedClosureEnd: addMinutes(estimatedCrossing, crossing.opensAfterMinutes),
  };
}

/**
 * Calculate confidence level based on train type and user votes
 */
export function calculateConfidence(
  train: TrainSchedule,
  userVotes: Map<string, { accurate: number; inaccurate: number }>
): ConfidenceLevel {
  // Base confidence by train type
  let baseConfidence: number;
  switch (train.type) {
    case 'express':
      baseConfidence = 90;
      break;
    case 'passenger':
      baseConfidence = 75;
      break;
    case 'freight':
      baseConfidence = 60;
      break;
    default:
      baseConfidence = 70;
  }

  // Adjust based on user votes
  const key = `${train.number}-${train.scheduledCrossingTime}`;
  const votes = userVotes.get(key);
  if (votes) {
    const total = votes.accurate + votes.inaccurate;
    if (total > 0) {
      const accuracy = votes.accurate / total;
      baseConfidence = Math.round(baseConfidence * (0.5 + accuracy * 0.5));
    }
  }

  if (baseConfidence >= 80) return 'high';
  if (baseConfidence >= 60) return 'medium';
  return 'low';
}

/**
 * Compute crossing status and next trains
 */
export function computeCrossingStatus(
  trains: TrainSchedule[],
  crossing: CrossingConfig,
  now: Date = new Date(),
  userVotes: Map<string, { accurate: number; inaccurate: number }> = new Map()
): { status: CrossingStatus; nextTrains: NextTrain[]; reopensAt: Date | null; confidence: ConfidenceLevel } {
  // Include the days either side, so closures and upcoming trains carry over midnight
  const upcoming: NextTrain[] = [-1, 0, 1]
    .map(offset => addDays(now, offset))
    .flatMap(date =>
      trains
        .filter(train => trainRunsToday(train, date))
        .map(train => ({
          train,
          scheduledCrossing: parseTimeToDate(train.scheduledCrossingTime, date),
          ...getClosureWindow(train, crossing, date),
          delayMinutes: train.typicalDelayMinutes,
          confidence: calculateConfidence(train, userVotes),
        }))
    )
    .filter(t => isAfter(t.estimatedClosureEnd, now)) // Only future/active closures
    .sort((a, b) => a.estimatedCrossing.getTime() - b.estimatedCrossing.getTime());

  const nextTrains = upcoming.slice(0, 5);
  const next = upcoming[0];

  if (next && next.estimatedClosureStart <= now) {
    // The gate stays down when the next train is due before it would reopen
    let reopensAt = next.estimatedClosureEnd;
    for (const t of upcoming) {
      if (t.estimatedClosureStart > reopensAt) break;
      reopensAt = t.estimatedClosureEnd;
    }
    return { status: 'closed', nextTrains, reopensAt, confidence: next.confidence };
  }

  if (next && next.estimatedClosureStart <= addMinutes(now, CLOSING_SOON_MINUTES)) {
    return { status: 'closing-soon', nextTrains, reopensAt: null, confidence: next.confidence };
  }

  // Never highly confident: freight and late trains are not in the timetable
  return { status: 'open', nextTrains, reopensAt: null, confidence: 'medium' };
}

/**
 * Format time for display (HH:mm AM/PM)
 */
export function formatDisplayTime(date: Date): string {
  return format(date, 'h:mm a');
}

/**
 * Format time for display (HH:mm 24hr)
 */
export function formatDisplayTime24(date: Date): string {
  return format(date, 'HH:mm');
}

/**
 * Get relative time string (e.g., "in 5 min", "2 min ago")
 */
export function getRelativeTime(target: Date, now: Date = new Date()): string {
  const diffMs = target.getTime() - now.getTime();
  const diffMin = Math.round(diffMs / (1000 * 60));

  if (diffMin <= 0) {
    const ago = Math.abs(diffMin);
    return `${ago} min ago`;
  }
  if (diffMin < 60) {
    return `in ${diffMin} min`;
  }
  const hours = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  return `in ${hours}h ${mins}m`;
}