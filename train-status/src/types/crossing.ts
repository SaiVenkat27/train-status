export type TrainType = 'express' | 'passenger' | 'freight' | 'suburban' | 'other';
export type Direction = 'up' | 'down' | 'both';
export type CrossingStatus = 'open' | 'closed' | 'closing-soon';
export type ConfidenceLevel = 'high' | 'medium' | 'low';
export type UserVote = 'accurate' | 'inaccurate' | null;

export interface TrainSchedule {
  number: string;
  name: string;
  type: TrainType;
  direction: Direction;
  scheduledCrossingTime: string; // HH:mm format (24hr)
  days: number[]; // 0=Sunday, 1=Monday, ..., 6=Saturday
  typicalDelayMinutes: number;
  isFreight?: boolean;
  platform?: string;
}

export interface CrossingConfig {
  id: string;
  name: string;
  lat: number;
  lon: number;
  typicalClosureMinutes: number;
}

export interface CrossingData {
  crossing: CrossingConfig;
  trains: TrainSchedule[];
  lastUpdated: string; // ISO 8601
  source: string;
}

export interface NextTrain {
  train: TrainSchedule;
  scheduledCrossing: Date;
  estimatedCrossing: Date;
  estimatedClosureEnd: Date;
  delayMinutes: number;
  confidence: ConfidenceLevel;
}

export interface CrossingState {
  events: TrainSchedule[];
  currentStatus: CrossingStatus;
  nextTrains: NextTrain[];
  lastUpdated: Date | null;
  confidence: ConfidenceLevel;
  userVote: UserVote;
  isLoading: boolean;
  error: string | null;
}

export interface VoteSubmission {
  trainNumber: string;
  scheduledTime: string;
  vote: 'accurate' | 'inaccurate';
  timestamp: string;
  userId?: string;
}