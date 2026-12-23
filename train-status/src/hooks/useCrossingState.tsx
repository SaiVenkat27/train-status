import { createContext, useContext, useReducer, useEffect, useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import type { CrossingState, UserVote, CrossingData } from '../types/crossing';
import { computeCrossingStatus } from '../utils/schedule';

interface CrossingContextValue extends CrossingState {
  refresh: () => Promise<void>;
  submitVote: (vote: 'accurate' | 'inaccurate') => void;
  userVotes: Map<string, { accurate: number; inaccurate: number }>;
}

const CrossingContext = createContext<CrossingContextValue | null>(null);

type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: CrossingData }
  | { type: 'FETCH_ERROR'; payload: string }
  | { type: 'COMPUTE_STATUS'; payload: ReturnType<typeof computeCrossingStatus> }
  | { type: 'SET_VOTE'; payload: UserVote }
  | { type: 'UPDATE_VOTES'; payload: Map<string, { accurate: number; inaccurate: number }> };

const initialState: CrossingState = {
  events: [],
  crossing: null,
  currentStatus: 'open',
  nextTrains: [],
  reopensAt: null,
  lastUpdated: null,
  confidence: 'high',
  userVote: null,
  isLoading: true,
  error: null,
};

function reducer(state: CrossingState, action: Action): CrossingState {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, isLoading: true, error: null };
    case 'FETCH_SUCCESS':
      return { ...state, events: action.payload.trains, crossing: action.payload.crossing, lastUpdated: new Date(action.payload.lastUpdated), isLoading: false };
    case 'FETCH_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    case 'COMPUTE_STATUS':
      return { ...state, currentStatus: action.payload.status, nextTrains: action.payload.nextTrains, reopensAt: action.payload.reopensAt, confidence: action.payload.confidence };
    case 'SET_VOTE':
      return { ...state, userVote: action.payload };
    case 'UPDATE_VOTES':
      return { ...state };
    default:
      return state;
  }
}

interface CrossingProviderProps {
  children: ReactNode;
}

export function CrossingProvider({ children }: CrossingProviderProps) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [userVotes, setUserVotes] = useState<Map<string, { accurate: number; inaccurate: number }>>(new Map());

  // Load votes from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('crossing-votes');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const entries = Object.entries(parsed) as [string, { accurate: number; inaccurate: number }][];
        const map = new Map(entries);
        setUserVotes(map);
      } catch {
        // Ignore parse errors
      }
    }
  }, []);

  // Save votes to localStorage
  useEffect(() => {
    const obj = Object.fromEntries(userVotes);
    localStorage.setItem('crossing-votes', JSON.stringify(obj));
  }, [userVotes]);

  const fetchData = useCallback(async () => {
    dispatch({ type: 'FETCH_START' });
    try {
      const response = await fetch('/crossing-data.json');
      if (!response.ok) throw new Error('Failed to fetch schedule');
      const data: CrossingData = await response.json();
      dispatch({ type: 'FETCH_SUCCESS', payload: data });
    } catch (error) {
      dispatch({ type: 'FETCH_ERROR', payload: error instanceof Error ? error.message : 'Unknown error' });
    }
  }, []);

  const computeStatus = useCallback(() => {
    if (!state.crossing) return;
    dispatch({
      type: 'COMPUTE_STATUS',
      payload: computeCrossingStatus(state.events, state.crossing, new Date(), userVotes),
    });
  }, [state.events, state.crossing, userVotes]);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Recompute status when data or votes change, as time passes, and when the app is reopened
  useEffect(() => {
    computeStatus();
    const interval = setInterval(computeStatus, 15 * 1000);
    document.addEventListener('visibilitychange', computeStatus);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', computeStatus);
    };
  }, [computeStatus]);

  // Poll for updates every 2 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      fetchData();
    }, 2 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const refresh = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  const submitVote = useCallback((vote: 'accurate' | 'inaccurate') => {
    dispatch({ type: 'SET_VOTE', payload: vote });

    if (state.nextTrains.length > 0) {
      const next = state.nextTrains[0];
      const key = `${next.train.number}-${next.train.scheduledCrossingTime}`;
      const newVotes = new Map(userVotes);
      const current = newVotes.get(key) || { accurate: 0, inaccurate: 0 };
      newVotes.set(key, {
        accurate: current.accurate + (vote === 'accurate' ? 1 : 0),
        inaccurate: current.inaccurate + (vote === 'inaccurate' ? 1 : 0),
      });
      setUserVotes(newVotes);
      dispatch({ type: 'UPDATE_VOTES', payload: newVotes });
    }
  }, [state.nextTrains, userVotes]);

  const value: CrossingContextValue = {
    ...state,
    refresh,
    submitVote,
    userVotes,
  };

  return (
    <CrossingContext.Provider value={value}>
      {children}
    </CrossingContext.Provider>
  );
}

export function useCrossingState(): CrossingContextValue {
  const context = useContext(CrossingContext);
  if (!context) {
    throw new Error('useCrossingState must be used within a CrossingProvider');
  }
  return context;
}