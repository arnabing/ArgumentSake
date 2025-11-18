'use client';

import { AlertCircle, Info, HelpCircle, Star } from 'lucide-react';
import { useState } from 'react';
import { toggleSavedCounterArgument } from '@/app/actions';

interface CounterArgumentCardProps {
  id: string;
  priority: 'URGENT' | 'NOTE' | 'QUESTION';
  content: string;
  timestamp: Date;
  isSaved: boolean;
  isLive?: boolean;
}

const priorityConfig = {
  URGENT: {
    icon: AlertCircle,
    bgColor: 'bg-red-50',
    borderColor: 'border-red-300',
    textColor: 'text-red-900',
    badgeColor: 'bg-red-600 text-white',
    label: 'URGENT',
  },
  NOTE: {
    icon: Info,
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-300',
    textColor: 'text-amber-900',
    badgeColor: 'bg-amber-600 text-white',
    label: 'NOTE',
  },
  QUESTION: {
    icon: HelpCircle,
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-300',
    textColor: 'text-blue-900',
    badgeColor: 'bg-blue-600 text-white',
    label: 'QUESTION',
  },
};

export function CounterArgumentCard({
  id,
  priority,
  content,
  timestamp,
  isSaved,
  isLive = false,
}: CounterArgumentCardProps) {
  const [saved, setSaved] = useState(isSaved);
  const [loading, setLoading] = useState(false);

  const config = priorityConfig[priority];
  const Icon = config.icon;

  const handleToggleSaved = async () => {
    setLoading(true);
    try {
      await toggleSavedCounterArgument(id);
      setSaved(!saved);
    } catch (error) {
      console.error('Failed to toggle saved:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`${config.bgColor} ${config.borderColor} border-2 rounded-lg p-4 mb-3 ${
        isLive ? 'animate-in slide-in-from-top-2 duration-300' : ''
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icon className={`h-5 w-5 ${config.textColor}`} />
          <span className={`${config.badgeColor} text-xs font-bold px-2 py-1 rounded`}>
            {config.label}
          </span>
        </div>
        <button
          onClick={handleToggleSaved}
          disabled={loading}
          className={`p-2 rounded-full transition-colors ${
            saved
              ? 'bg-yellow-400 text-white'
              : 'bg-white text-gray-400 hover:text-yellow-400'
          }`}
          aria-label={saved ? 'Unsave' : 'Save'}
        >
          <Star className={`h-5 w-5 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Content - Large, readable text */}
      <p className={`${config.textColor} text-lg font-medium leading-relaxed`}>
        {content}
      </p>

      {/* Timestamp */}
      <div className="mt-3 text-xs text-gray-500">
        {timestamp.toLocaleTimeString()}
      </div>
    </div>
  );
}
