'use client';

/**
 * OpenAI Realtime API WebSocket client
 * Handles audio streaming and text response reception
 */

export type RealtimeEventType =
  | 'session.created'
  | 'session.updated'
  | 'input_audio_buffer.speech_started'
  | 'input_audio_buffer.speech_stopped'
  | 'conversation.item.created'
  | 'response.text.delta'
  | 'response.text.done'
  | 'response.done'
  | 'error';

export interface RealtimeConfig {
  apiKey: string;
  instructions?: string;
  voice?: 'alloy' | 'echo' | 'shimmer';
  temperature?: number;
}

export interface RealtimeMessage {
  type: RealtimeEventType;
  event_id?: string;
  [key: string]: any;
}

export class RealtimeClient {
  private ws: WebSocket | null = null;
  private isConnected: boolean = false;
  private messageQueue: any[] = [];
  private eventHandlers: Map<string, Set<(data: any) => void>> = new Map();

  constructor(private config: RealtimeConfig) {}

  /**
   * Connect to OpenAI Realtime API
   */
  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const url = 'wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-10-01';

        this.ws = new WebSocket(url, [
          'realtime',
          `openai-insecure-api-key.${this.config.apiKey}`,
          'openai-beta.realtime-v1',
        ]);

        this.ws.addEventListener('open', () => {
          console.log('WebSocket connected');
          this.isConnected = true;

          // Configure session with text output modality
          this.send({
            type: 'session.update',
            session: {
              modalities: ['text', 'audio'], // Accept audio input, output text
              instructions: this.config.instructions || 'You are a helpful assistant.',
              voice: this.config.voice || 'alloy',
              input_audio_format: 'pcm16',
              output_audio_format: 'pcm16',
              input_audio_transcription: {
                model: 'whisper-1',
              },
              turn_detection: {
                type: 'server_vad',
                threshold: 0.5,
                prefix_padding_ms: 300,
                silence_duration_ms: 500,
              },
              temperature: this.config.temperature || 0.7,
            },
          });

          // Send any queued messages
          this.messageQueue.forEach((msg) => this.send(msg));
          this.messageQueue = [];

          resolve();
        });

        this.ws.addEventListener('message', (event) => {
          try {
            const message: RealtimeMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (err) {
            console.error('Failed to parse message:', err);
          }
        });

        this.ws.addEventListener('error', (error) => {
          console.error('WebSocket error:', error);
          reject(error);
        });

        this.ws.addEventListener('close', () => {
          console.log('WebSocket disconnected');
          this.isConnected = false;
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Send message to WebSocket
   */
  private send(message: any): void {
    if (!this.isConnected || !this.ws) {
      this.messageQueue.push(message);
      return;
    }

    this.ws.send(JSON.stringify(message));
  }

  /**
   * Handle incoming WebSocket message
   */
  private handleMessage(message: RealtimeMessage): void {
    const handlers = this.eventHandlers.get(message.type);
    if (handlers) {
      handlers.forEach((handler) => handler(message));
    }

    // Also trigger wildcard handlers
    const wildcardHandlers = this.eventHandlers.get('*');
    if (wildcardHandlers) {
      wildcardHandlers.forEach((handler) => handler(message));
    }
  }

  /**
   * Register event handler
   */
  on(event: RealtimeEventType | '*', handler: (data: any) => void): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler);
  }

  /**
   * Unregister event handler
   */
  off(event: RealtimeEventType | '*', handler: (data: any) => void): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  /**
   * Send audio chunk
   */
  sendAudio(audioData: ArrayBuffer): void {
    // Convert ArrayBuffer to base64
    const base64Audio = this.arrayBufferToBase64(audioData);

    this.send({
      type: 'input_audio_buffer.append',
      audio: base64Audio,
    });
  }

  /**
   * Trigger response generation
   */
  createResponse(): void {
    this.send({
      type: 'response.create',
      response: {
        modalities: ['text'], // Only request text response
      },
    });
  }

  /**
   * Clear audio buffer
   */
  clearAudioBuffer(): void {
    this.send({
      type: 'input_audio_buffer.clear',
    });
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
      this.isConnected = false;
    }
  }

  /**
   * Convert ArrayBuffer to base64
   */
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
}
