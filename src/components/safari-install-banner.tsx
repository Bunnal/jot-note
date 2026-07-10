'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Share, PlusSquare } from 'lucide-react';
import { useSafariPrompt } from '@/hooks/use-safari-prompt';

export function SafariInstallBanner() {
  const { showPrompt, dismissPrompt } = useSafariPrompt();
  const [showInstructions, setShowInstructions] = useState(false);

  return (
    <AnimatePresence>
      {showPrompt && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-[80px] left-4 right-4 z-50 mx-auto max-w-lg"
        >
          <div className="glass-card bg-background/95 shadow-xl border-accent/20 p-4 relative overflow-hidden">
            {/* Top right close button */}
            <button
              onClick={dismissPrompt}
              className="absolute top-2 right-2 p-1.5 text-muted-foreground hover:text-foreground rounded-md transition-colors"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>

            {!showInstructions ? (
              <div className="flex flex-col gap-3 pr-6">
                <div>
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    📱 Keep your data safe
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    Safari automatically deletes local data after 7 days of inactivity. 
                    Install Jot to your home screen to prevent data loss.
                  </p>
                </div>
                
                <div className="flex items-center gap-2 mt-1">
                  <button
                    onClick={() => setShowInstructions(true)}
                    className="text-xs font-medium bg-[var(--jot-accent)] text-white px-3 py-1.5 rounded-md shadow-sm"
                  >
                    Show me how
                  </button>
                  <button
                    onClick={dismissPrompt}
                    className="text-xs font-medium text-muted-foreground px-3 py-1.5 rounded-md hover:bg-muted transition-colors"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4 animate-in fade-in pr-6">
                <h3 className="text-sm font-semibold text-foreground">
                  How to install Jot
                </h3>
                
                <ol className="text-xs text-muted-foreground space-y-3">
                  <li className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-6 h-6 rounded bg-muted text-foreground font-medium shrink-0">1</span>
                    <span className="flex items-center gap-1.5">
                      Tap the <Share className="w-4 h-4 text-blue-500" /> Share button in Safari
                    </span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-6 h-6 rounded bg-muted text-foreground font-medium shrink-0">2</span>
                    <span className="flex items-center gap-1.5">
                      Tap <PlusSquare className="w-4 h-4" /> <strong>Add to Home Screen</strong>
                    </span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-6 h-6 rounded bg-muted text-foreground font-medium shrink-0">3</span>
                    <span>
                      Tap <strong>Add</strong> in the top right
                    </span>
                  </li>
                </ol>

                <button
                  onClick={dismissPrompt}
                  className="w-full text-xs font-medium bg-muted text-foreground px-3 py-2 rounded-md hover:bg-muted/80 transition-colors mt-1"
                >
                  Got it
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
