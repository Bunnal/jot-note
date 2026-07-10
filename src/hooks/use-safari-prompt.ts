'use client';

import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';

function isSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  // Exclude Chrome/Chromium to correctly identify Safari
  return /Safari/.test(ua) && !/Chrome/.test(ua) && !/Chromium/.test(ua);
}

function isInstalledPWA(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
  );
}

export function useSafariPrompt() {
  const [shouldShow, setShouldShow] = useState(false);

  // Check if we have 3 or more tasks (threshold for data worth protecting)
  const taskCount = useLiveQuery(() => db.tasks.count(), [], 0);
  
  // Check if user previously dismissed the prompt
  const isDismissed = useLiveQuery(async () => {
    const prefs = await db.settings.get('preferences');
    return prefs?.safariPromptDismissed === true;
  }, [], false);

  useEffect(() => {
    // Determine visibility based on rules from architecture §9
    if (
      isSafari() &&
      !isInstalledPWA() &&
      taskCount >= 3 &&
      !isDismissed
    ) {
      setShouldShow(true);
    } else {
      setShouldShow(false);
    }
  }, [taskCount, isDismissed]);

  const dismissPrompt = async () => {
    setShouldShow(false);
    
    // Get existing preferences or use defaults to avoid clearing theme/accent
    const prefs = await db.settings.get('preferences');
    await db.settings.put({
      id: 'preferences',
      theme: prefs?.theme || 'dark',
      accentColor: prefs?.accentColor || 'purple',
      safariPromptDismissed: true,
    });
  };

  return {
    showPrompt: shouldShow,
    dismissPrompt,
  };
}
