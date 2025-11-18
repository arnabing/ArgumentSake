'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { AudioHandler } from '@/components/session/AudioHandler';
import { ListeningIndicator } from '@/components/session/ListeningIndicator';
import { CounterArgumentCard } from '@/components/session/CounterArgumentCard';
import { SessionControls } from '@/components/session/SessionControls';
import { Button } from '@/components/ui/button';

interface CounterArgument {
  id: string;
  priority: 'URGENT' | 'NOTE' | 'QUESTION';
  content: string;
  timestamp: Date;
  isSaved: boolean;
}

export default function LiveSessionPage({ params }: { params: { id: string } }) {
  const [counterArguments, setCounterArguments] = useState<CounterArgument[]>([]);
  const [transcript, setTranscript] = useState<string[]>([]);
  const [status, setStatus] = useState({ listening: false, speaking: false });
  const [error, setError] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [caseContext, setCaseContext] = useState<string>();

  const counterArgsRef = useRef<HTMLDivElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);

  // Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setDuration((d) => d + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Auto-scroll counter arguments to top (newest first)
  useEffect(() => {
    if (counterArgsRef.current) {
      counterArgsRef.current.scrollTop = 0;
    }
  }, [counterArguments]);

  // Auto-scroll transcript to bottom
  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [transcript]);

  const handleCounterArgument = (arg: any) => {
    setCounterArguments((prev) => [
      {
        id: arg.id,
        priority: arg.priority,
        content: arg.content,
        timestamp: new Date(arg.timestamp),
        isSaved: arg.isSaved,
      },
      ...prev, // Newest first
    ]);
  };

  const handleTranscript = (text: string) => {
    setTranscript((prev) => [...prev, text]);
  };

  const handleStatusChange = (newStatus: { listening: boolean; speaking: boolean }) => {
    setStatus(newStatus);
  };

  const handleError = (err: string) => {
    setError(err);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-lg p-6 text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Session Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Link href="/dashboard">
            <Button>Return to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Audio Handler (headless) */}
      <AudioHandler
        sessionId={params.id}
        caseContext={caseContext}
        onCounterArgument={handleCounterArgument}
        onTranscript={handleTranscript}
        onStatusChange={handleStatusChange}
        onError={handleError}
      />

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
            </Link>
            <h1 className="text-lg font-bold">Live Session</h1>
            <div className="w-20" /> {/* Spacer for centering */}
          </div>

          <SessionControls sessionId={params.id} duration={duration} />
        </div>
      </header>

      {/* Listening Indicator */}
      <div className="container mx-auto px-4 py-3">
        <ListeningIndicator isListening={status.listening} isSpeaking={status.speaking} />
      </div>

      {/* Mobile: Tabs */}
      <div className="lg:hidden container mx-auto px-4">
        <div className="flex gap-2 mb-3">
          <button
            onClick={() => setShowTranscript(false)}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors ${
              !showTranscript
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 border border-gray-300'
            }`}
          >
            Counter-Arguments ({counterArguments.length})
          </button>
          <button
            onClick={() => setShowTranscript(true)}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors ${
              showTranscript
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 border border-gray-300'
            }`}
          >
            Transcript
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 container mx-auto px-4 pb-4 overflow-hidden">
        {/* Desktop: Side by side */}
        <div className="hidden lg:grid lg:grid-cols-2 gap-4 h-full">
          {/* Transcript Panel */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden flex flex-col">
            <div className="bg-gray-100 px-4 py-3 border-b border-gray-200">
              <h2 className="font-semibold">Transcript</h2>
            </div>
            <div
              ref={transcriptRef}
              className="flex-1 overflow-y-auto p-4 space-y-2 hide-scrollbar"
            >
              {transcript.length === 0 ? (
                <p className="text-gray-400 text-center py-8">
                  Transcript will appear here as the AI listens...
                </p>
              ) : (
                transcript.map((text, i) => (
                  <p key={i} className="text-gray-700">
                    {text}
                  </p>
                ))
              )}
            </div>
          </div>

          {/* Counter-Arguments Panel */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden flex flex-col">
            <div className="bg-gray-100 px-4 py-3 border-b border-gray-200">
              <h2 className="font-semibold">Counter-Arguments</h2>
            </div>
            <div ref={counterArgsRef} className="flex-1 overflow-y-auto p-4">
              {counterArguments.length === 0 ? (
                <p className="text-gray-400 text-center py-8">
                  Counter-arguments will appear here in real-time...
                </p>
              ) : (
                counterArguments.map((arg, i) => (
                  <CounterArgumentCard
                    key={arg.id}
                    {...arg}
                    isLive={i === 0}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        {/* Mobile: Single panel with tabs */}
        <div className="lg:hidden h-full">
          {!showTranscript ? (
            /* Counter-Arguments View */
            <div className="bg-white rounded-lg border border-gray-200 h-full overflow-y-auto p-4">
              {counterArguments.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-400 text-lg">
                    Counter-arguments will appear here
                  </p>
                  <p className="text-gray-400 text-sm mt-2">
                    Large, easy-to-read format
                  </p>
                </div>
              ) : (
                counterArguments.map((arg, i) => (
                  <CounterArgumentCard
                    key={arg.id}
                    {...arg}
                    isLive={i === 0}
                  />
                ))
              )}
            </div>
          ) : (
            /* Transcript View */
            <div className="bg-white rounded-lg border border-gray-200 h-full overflow-y-auto p-4">
              {transcript.length === 0 ? (
                <p className="text-gray-400 text-center py-12">
                  Transcript will appear here...
                </p>
              ) : (
                <div className="space-y-2">
                  {transcript.map((text, i) => (
                    <p key={i} className="text-gray-700">
                      {text}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile: Confidence Message */}
      <div className="lg:hidden bg-blue-50 border-t border-blue-200 px-4 py-3 text-center">
        <p className="text-sm text-blue-800">
          {status.speaking
            ? '🎯 AI is analyzing and preparing counter-points...'
            : '✓ Ready - Speak when opposing counsel makes their argument'}
        </p>
      </div>
    </div>
  );
}
