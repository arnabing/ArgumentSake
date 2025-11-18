'use client';

import { useState } from 'react';
import { Square, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { endSession } from '@/app/actions';
import { useRouter } from 'next/navigation';

interface SessionControlsProps {
  sessionId: string;
  duration: number;
}

export function SessionControls({ sessionId, duration }: SessionControlsProps) {
  const [ending, setEnding] = useState(false);
  const router = useRouter();

  const handleEnd = async () => {
    if (!confirm('End this session? You can review it afterwards.')) {
      return;
    }

    setEnding(true);
    try {
      await endSession(sessionId);
      router.push(`/session/${sessionId}/review`);
    } catch (error) {
      console.error('Failed to end session:', error);
      setEnding(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse" />
        <span className="font-mono text-lg font-bold">{formatTime(duration)}</span>
      </div>
      <Button
        onClick={handleEnd}
        disabled={ending}
        variant="destructive"
        size="lg"
        className="min-w-32"
      >
        {ending ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Ending...
          </>
        ) : (
          <>
            <Square className="mr-2 h-5 w-5" />
            End Session
          </>
        )}
      </Button>
    </div>
  );
}
