import { useEffect } from 'react';

import { startSession } from '@/data';

/**
 * Restores the Firebase session, or signs in anonymously on first launch (ADR 0008).
 * Used once by the root layout.
 */
export function useStartSession(): void {
  useEffect(() => startSession(), []);
}
