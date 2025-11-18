'use client';

import { Mic } from 'lucide-react';

interface ListeningIndicatorProps {
  isListening: boolean;
  isSpeaking?: boolean;
}

export function ListeningIndicator({ isListening, isSpeaking }: ListeningIndicatorProps) {
  if (!isListening) {
    return null;
  }

  return (
    <div className="flex items-center gap-3 bg-green-50 border border-green-300 rounded-lg px-4 py-3">
      <Mic className="h-5 w-5 text-green-600" />
      <div className="flex-1">
        <div className="font-semibold text-green-900 text-sm">
          {isSpeaking ? 'Listening...' : 'Ready'}
        </div>
        <div className="text-xs text-green-700">
          AI is analyzing the conversation
        </div>
      </div>
      {/* Audio wave animation */}
      <div className="flex items-center gap-1 h-8">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className={`w-1 bg-green-600 rounded-full ${
              isSpeaking ? 'animate-wave' : 'h-2'
            }`}
            style={{
              animationDelay: `${i * 0.1}s`,
              height: isSpeaking ? undefined : '8px',
            }}
          />
        ))}
      </div>
    </div>
  );
}
