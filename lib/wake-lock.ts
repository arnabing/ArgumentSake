'use client';

/**
 * Wake Lock API integration to keep screen on during sessions
 * Supports iOS 16.4+, Chrome/Edge on Android
 */

export class WakeLockManager {
  private wakeLock: WakeLockSentinel | null = null;
  private isSupported: boolean = false;

  constructor() {
    // Check if Wake Lock API is supported
    if (typeof window !== 'undefined') {
      this.isSupported = 'wakeLock' in navigator;
    }
  }

  /**
   * Request screen wake lock
   */
  async request(): Promise<boolean> {
    if (!this.isSupported) {
      console.warn('Wake Lock API not supported');
      return false;
    }

    try {
      this.wakeLock = await navigator.wakeLock.request('screen');

      // Re-acquire wake lock when page becomes visible again
      this.wakeLock.addEventListener('release', () => {
        console.log('Wake Lock released');
      });

      console.log('Wake Lock acquired');
      return true;
    } catch (err) {
      console.error('Wake Lock request failed:', err);
      return false;
    }
  }

  /**
   * Release screen wake lock
   */
  async release(): Promise<void> {
    if (this.wakeLock) {
      try {
        await this.wakeLock.release();
        this.wakeLock = null;
        console.log('Wake Lock manually released');
      } catch (err) {
        console.error('Wake Lock release failed:', err);
      }
    }
  }

  /**
   * Check if wake lock is currently active
   */
  isActive(): boolean {
    return this.wakeLock !== null && !this.wakeLock.released;
  }

  /**
   * Check if Wake Lock API is supported
   */
  getSupported(): boolean {
    return this.isSupported;
  }
}

// Singleton instance
let wakeLockManager: WakeLockManager | null = null;

export function getWakeLockManager(): WakeLockManager {
  if (typeof window === 'undefined') {
    throw new Error('WakeLockManager can only be used in browser environment');
  }

  if (!wakeLockManager) {
    wakeLockManager = new WakeLockManager();
  }

  return wakeLockManager;
}
