import { describe, expect, it } from 'vitest';
import crossingData from '../../public/crossing-data.json';
import type { CrossingData, TrainSchedule } from '../types/crossing';
import { computeCrossingStatus, formatDisplayTime24, trainRunsToday } from './schedule';

const data: CrossingData = crossingData as CrossingData;
const { crossing, trains } = data;

function train(number: string, time: string, extra: Partial<TrainSchedule> = {}): TrainSchedule {
  return {
    number,
    name: number,
    type: 'express',
    direction: 'up',
    scheduledCrossingTime: time,
    days: [0, 1, 2, 3, 4, 5, 6],
    typicalDelayMinutes: 0,
    ...extra,
  };
}

// 2026-12-23 is a Wednesday
const at = (time: string, date = '2026-12-23') => new Date(`${date}T${time}:00`);
const statusAt = (list: TrainSchedule[], now: Date) => computeCrossingStatus(list, crossing, now);

describe('computeCrossingStatus', () => {
  it('closes before the train arrives and reopens after it passes', () => {
    const list = [train('1', '12:00')];
    expect(statusAt(list, at('11:44')).status).toBe('open');
    expect(statusAt(list, at('11:45')).status).toBe('closing-soon');
    expect(statusAt(list, at('11:55')).status).toBe('closed');
    expect(statusAt(list, at('12:02')).status).toBe('closed');
    expect(statusAt(list, at('12:03')).status).toBe('open');
  });

  it('stays closed through back-to-back trains', () => {
    const { reopensAt } = statusAt([train('1', '12:00'), train('2', '12:06')], at('12:00'));
    expect(reopensAt).toEqual(at('12:09'));
  });

  it('carries closures and upcoming trains over midnight', () => {
    const list = [train('1', '00:03'), train('2', '23:59')];
    expect(statusAt(list, at('23:58')).nextTrains.map(t => t.train.number)).toEqual(['2', '1', '2']);
    expect(statusAt([train('2', '23:59')], at('00:01')).status).toBe('closed');
  });

  it('never claims high confidence that the gate is open', () => {
    expect(statusAt([], at('12:00')).confidence).not.toBe('high');
  });
});

describe('trainRunsToday', () => {
  it('respects validity dates', () => {
    const t = train('1', '12:00', { validFrom: '2026-12-22', validUntil: '2026-12-23' });
    expect(trainRunsToday(t, at('12:00', '2026-12-21'))).toBe(false);
    expect(trainRunsToday(t, at('12:00', '2026-12-22'))).toBe(true);
    expect(trainRunsToday(t, at('12:00', '2026-12-23'))).toBe(true);
    expect(trainRunsToday(t, at('12:00', '2026-12-24'))).toBe(false);
  });
});

describe('crossing-data.json', () => {
  it('has valid, unique trains', () => {
    expect(new Set(trains.map(t => t.number)).size).toBe(trains.length);
    for (const t of trains) {
      expect(t.scheduledCrossingTime).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
      expect(t.days.length).toBeGreaterThan(0);
      expect(t.days.every(d => d >= 0 && d <= 6)).toBe(true); // Sunday is 0, not 7
    }
  });

  it('has trains every day, including Sunday', () => {
    for (let day = 20; day <= 26; day++) {
      const date = at('12:00', `2026-12-${day}`);
      expect(trains.filter(t => trainRunsToday(t, date)).length).toBeGreaterThan(30);
    }
  });

  it('is closed on a Wednesday evening for the Guntur and Hundry expresses', () => {
    const { status, nextTrains, reopensAt } = statusAt(trains, at('18:57'));
    expect(status).toBe('closed');
    expect(nextTrains.slice(0, 2).map(t => t.train.number)).toEqual(['17253', '17027']);
    expect(formatDisplayTime24(reopensAt!)).toBe('19:00');
  });

  it('swaps the Ashokapuram trains to their new numbers in January', () => {
    const numbers = (date: string) =>
      trains.filter(t => trainRunsToday(t, at('12:00', date))).map(t => t.number);
    expect(numbers('2027-01-01')).toEqual(expect.arrayContaining(['12785', '12786']));
    expect(numbers('2027-01-03')).toEqual(expect.arrayContaining(['17685', '17686']));
    expect(numbers('2027-01-03')).not.toContain('12785');
  });
});
