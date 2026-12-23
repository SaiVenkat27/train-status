import type { TrainSchedule, NextTrain, CrossingStatus, ConfidenceLevel, CrossingConfig } from '../types/crossing';
import { addMinutes, isAfter, format } from 'date-fns';

/**
 * Check if a train runs on a given day
 */
export function trainRunsToday(train: TrainSchedule, date: Date = new Date()): boolean {
  const day = date.getDay(); // 0 = Sunday
  return train.days.includes(day);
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
): { status: CrossingStatus; nextTrains: NextTrain[]; confidence: ConfidenceLevel } {
  const todayTrains = trains.filter(t => trainRunsToday(t, now));

  // Calculate next trains with estimates
  const nextTrains: NextTrain[] = todayTrains
    .map(train => {
      const scheduledCrossing = parseTimeToDate(train.scheduledCrossingTime, now);
      const estimatedCrossing = getEstimatedCrossing(train, now);
      const estimatedClosureEnd = addMinutes(estimatedCrossing, crossing.typicalClosureMinutes);
      const delayMinutes = train.typicalDelayMinutes;
      const confidence = calculateConfidence(train, userVotes);

      return {
        train,
        scheduledCrossing,
        estimatedCrossing,
        estimatedClosureEnd,
        delayMinutes,
        confidence,
      };
    })
    .filter(t => isAfter(t.estimatedClosureEnd, now)) // Only future/active closures
    .sort((a, b) => a.estimatedCrossing.getTime() - b.estimatedCrossing.getTime())
    .slice(0, 5); // Next 5 trains

  // Determine current status
  let status: CrossingStatus = 'open';
  let overallConfidence: ConfidenceLevel = 'high';

  if (nextTrains.length > 0) {
    const next = nextTrains[0];
    const timeToCrossing = next.estimatedCrossing.getTime() - now.getTime();
    const timeToClosureEnd = next.estimatedClosureEnd.getTime() - now.getTime();

    if (timeToClosureEnd <= 0) {
      // Crossing should be open (closure ended)
      status = 'open';
    } else if (timeToCrossing <= 0) {
      // Currently closed
      status = 'closed';
      overallConfidence = next.confidence;
    } else if (timeToCrossing <= 10 * 60 * 1000) {
      // Closing within 10 minutes
      status = 'closing-soon';
      overallConfidence = next.confidence;
    } else {
      status = 'open';
    }
  }

  return { status, nextTrains, confidence: overallConfidence };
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