import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { FitcoreProvider, useFitcore } from './context/FitcoreContext';
import { WelcomeScreen } from './components/WelcomeScreen';
import { MemberPortal } from './components/member/MemberPortal';
import { OwnerPortal } from './components/owner/OwnerPortal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const AppContent: React.FC = () => {
  const { session } = useFitcore();
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissedPwa, setDismissedPwa] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <>
      {!session ? (
        <WelcomeScreen />
      ) : session.role === 'member' ? (
        <MemberPortal />
      ) : (
        <OwnerPortal />
      )}

      {installPrompt && !dismissedPwa && (
        <div className="fixed bottom-20 right-4 z-50 max-w-xs bg-[#181A20] border border-white/15 rounded-2xl p-3.5 shadow-2xl flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-white">Install FITCORE App</div>
            <div className="text-[11px] text-zinc-400">Add to your home screen for instant access</div>
          </div>
          <button
            type="button"
            onClick={handleInstall}
            className="h-8 px-3 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--brand-accent)',
              color: 'var(--brand-accent-contrast)',
            }}
          >
            <Download size={12} />
            <span>Install</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissedPwa(true)}
            className="text-zinc-500 hover:text-zinc-300 cursor-pointer"
            aria-label="Dismiss install prompt"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </>
  );
};

export function App() {
  return (
    <FitcoreProvider>
      <AppContent />
    </FitcoreProvider>
  );
}

export default App;
