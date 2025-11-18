'use client';

import { useEffect, useRef, useState } from 'react';
import { RealtimeClient } from '@/lib/openai-realtime';
import { getWakeLockManager } from '@/lib/wake-lock';
import { saveCounterArgument } from '@/app/actions';

interface AudioHandlerProps {
  sessionId: string;
  caseContext?: string;
  onCounterArgument: (arg: any) => void;
  onTranscript: (text: string) => void;
  onStatusChange: (status: { listening: boolean; speaking: boolean }) => void;
  onError: (error: string) => void;
}

export function AudioHandler({
  sessionId,
  caseContext,
  onCounterArgument,
  onTranscript,
  onStatusChange,
  onError,
}: AudioHandlerProps) {
  const clientRef = useRef<RealtimeClient | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const argumentCountRef = useRef(0);

  useEffect(() => {
    let mounted = true;

    async function initialize() {
      try {
        // Get API key from environment
        const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
        if (!apiKey) {
          throw new Error('OpenAI API key not configured');
        }

        // Request wake lock
        const wakeLock = getWakeLockManager();
        await wakeLock.request();

        // Request microphone access
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            sampleRate: 24000,
            echoCancellation: true,
            noiseSuppression: true,
          },
        });

        if (!mounted) return;

        mediaStreamRef.current = stream;

        // Create audio context
        const audioContext = new AudioContext({ sampleRate: 24000 });
        audioContextRef.current = audioContext;

        const source = audioContext.createMediaStreamSource(stream);
        const processor = audioContext.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        // Create Realtime client
        const instructions = `You are a tactical legal assistant. You analyze spoken arguments in real-time.

When you hear a claim, argument, or statement:
1. Provide 2-3 concise counter-points (max 20 words each)
2. Format each as: [PRIORITY]: Point
3. Priorities: URGENT (immediate response needed), NOTE (important point), QUESTION (tactical question to ask)

${caseContext ? `Case Context: ${caseContext}` : ''}

Be fast, tactical, and direct. Focus on weaknesses, contradictions, and strategic questions.`;

        const client = new RealtimeClient({
          apiKey,
          instructions,
          temperature: 0.7,
        });

        clientRef.current = client;

        // Connect to OpenAI
        await client.connect();

        // Handle audio processing
        processor.onaudioprocess = (e) => {
          const inputData = e.inputBuffer.getChannelData(0);
          const pcm16 = new Int16Array(inputData.length);

          // Convert Float32 to PCM16
          for (let i = 0; i < inputData.length; i++) {
            const s = Math.max(-1, Math.min(1, inputData[i]));
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
          }

          client.sendAudio(pcm16.buffer);
        };

        source.connect(processor);
        processor.connect(audioContext.destination);

        // Listen for events
        client.on('input_audio_buffer.speech_started', () => {
          if (mounted) {
            onStatusChange({ listening: true, speaking: true });
          }
        });

        client.on('input_audio_buffer.speech_stopped', () => {
          if (mounted) {
            onStatusChange({ listening: true, speaking: false });
          }
        });

        client.on('response.text.delta', async (data) => {
          if (!mounted) return;

          // Parse the text response for counter-arguments
          const text = data.delta || '';

          // Look for priority markers
          const urgentMatch = text.match(/\[URGENT\]:?\s*(.+)/i);
          const noteMatch = text.match(/\[NOTE\]:?\s*(.+)/i);
          const questionMatch = text.match(/\[QUESTION\]:?\s*(.+)/i);

          let priority: 'URGENT' | 'NOTE' | 'QUESTION' | null = null;
          let content = '';

          if (urgentMatch) {
            priority = 'URGENT';
            content = urgentMatch[1].trim();
          } else if (noteMatch) {
            priority = 'NOTE';
            content = noteMatch[1].trim();
          } else if (questionMatch) {
            priority = 'QUESTION';
            content = questionMatch[1].trim();
          }

          if (priority && content) {
            const orderIndex = argumentCountRef.current++;

            // Save to database
            const arg = await saveCounterArgument(sessionId, priority, content, orderIndex);

            // Update UI
            onCounterArgument(arg);
          }

          // Also show as transcript
          if (text) {
            onTranscript(text);
          }
        });

        client.on('error', (data) => {
          console.error('Realtime API error:', data);
          if (mounted) {
            onError(data.error?.message || 'Unknown error');
          }
        });

        if (mounted) {
          onStatusChange({ listening: true, speaking: false });
          setIsInitialized(true);
        }
      } catch (error) {
        console.error('Failed to initialize audio:', error);
        if (mounted) {
          onError(error instanceof Error ? error.message : 'Failed to initialize');
        }
      }
    }

    initialize();

    return () => {
      mounted = false;

      // Cleanup
      if (processorRef.current) {
        processorRef.current.disconnect();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (clientRef.current) {
        clientRef.current.disconnect();
      }

      const wakeLock = getWakeLockManager();
      wakeLock.release();
    };
  }, [sessionId, caseContext, onCounterArgument, onTranscript, onStatusChange, onError]);

  return null; // This is a headless component
}
