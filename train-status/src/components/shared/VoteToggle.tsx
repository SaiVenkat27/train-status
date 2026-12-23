import type { UserVote } from '../../types/crossing';
import { ThumbsUp, ThumbsDown } from 'lucide-react';

interface VoteToggleProps {
  currentVote: UserVote;
  onVote: (vote: 'accurate' | 'inaccurate') => void;
  disabled?: boolean;
}

export function VoteToggle({ currentVote, onVote, disabled }: VoteToggleProps) {
  return (
    <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Was this prediction accurate?</span>
      <div className="flex gap-2">
        <button
          onClick={() => !disabled && onVote('accurate')}
          disabled={disabled}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
            currentVote === 'accurate'
              ? 'bg-green-600 text-white'
              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-green-50 dark:hover:bg-green-900/20'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <ThumbsUp className="w-5 h-5" />
          Accurate
        </button>
        <button
          onClick={() => !disabled && onVote('inaccurate')}
          disabled={disabled}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
            currentVote === 'inaccurate'
              ? 'bg-red-600 text-white'
              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-red-50 dark:hover:bg-red-900/20'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <ThumbsDown className="w-5 h-5" />
          Inaccurate
        </button>
      </div>
      {currentVote && (
        <span className="text-xs text-gray-500 dark:text-gray-400 ml-auto">
          Thanks for your feedback!
        </span>
      )}
    </div>
  );
}