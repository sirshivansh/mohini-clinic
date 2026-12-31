'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Download, Plus, Share, X } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'mohini_clinic_install_seen';
const AUTO_HIDE_MS = 5000;
const SHOW_DELAY_MS = 1200;

export function InstallAppBanner() {
  const { lang, dict, isBookingOpen } = useLang();
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [showIosTip, setShowIosTip] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  useEffect(() => {
    // Only show on mobile viewports & never when already running as an installed app
    if (typeof window === 'undefined') return;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    if (!isMobile) return;

    const nav = window.navigator as Navigator & { standalone?: boolean };
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      nav.standalone === true;
    if (isStandalone) return;

    try {
      if (window.sessionStorage.getItem(DISMISS_KEY) === '1') {
        return;
      }
    } catch {
      // Ignore storage errors
    }

    const ua = window.navigator.userAgent || '';
    const iosDevice = /iPad|iPhone|iPod/i.test(ua);
    setIsIos(iosDevice);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredPromptRef.current = e as BeforeInstallPromptEvent;
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    const showTimer = window.setTimeout(() => {
      setVisible(true);
      try {
        window.sessionStorage.setItem(DISMISS_KEY, '1');
      } catch {
        // Ignore
      }
      hideTimerRef.current = window.setTimeout(() => {
        setVisible(false);
      }, AUTO_HIDE_MS);
    }, SHOW_DELAY_MS);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.clearTimeout(showTimer);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  const dismiss = () => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setVisible(false);
  };

  const handleInstall = async () => {
    const promptEvent = deferredPromptRef.current;
    if (promptEvent) {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
      try {
        await promptEvent.prompt();
        await promptEvent.userChoice;
      } catch {
        // Ignore prompt abort
      }
      deferredPromptRef.current = null;
      setVisible(false);
      return;
    }

    // Fallback for iOS Safari / browsers without beforeinstallprompt
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    setShowIosTip(true);
    hideTimerRef.current = window.setTimeout(() => {
      setVisible(false);
    }, AUTO_HIDE_MS);
  };

  if (isBookingOpen) {
    return null;
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          aria-label={dict.install.title}
          data-testid="install-app-banner"
          initial={prefersReduced ? false : { opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: 10, scale: 0.98 }}
          transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="md:hidden fixed inset-x-3 z-50"
          style={{ bottom: 'calc(4.6rem + env(safe-area-inset-bottom))' }}
        >
          <div className="relative overflow-hidden bg-white text-ink border-[1.5px] border-ink rounded-2xl shadow-tactile px-3 py-2.5">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-8 h-8 rounded-[10px] bg-vermilion text-ivory border-[1.5px] border-ink flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-xs font-semibold text-ink truncate ${
                      lang === 'hi' ? 'font-deva leading-[1.45]' : ''
                    }`}
                  >
                    {dict.install.title}
                  </p>
                  <p
                    className={`text-[11px] text-ink/65 truncate ${
                      lang === 'hi' ? 'font-deva leading-[1.4]' : ''
                    }`}
                  >
                    {showIosTip
                      ? isIos
                        ? dict.install.iosTip
                        : dict.install.browserTip
                      : dict.install.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {!showIosTip && (
                  <button
                    type="button"
                    onClick={handleInstall}
                    className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-lg bg-botanical text-ivory text-[11px] font-semibold active:scale-95 transition-transform"
                  >
                    {isIos ? (
                      <Share className="w-3 h-3 shrink-0" aria-hidden="true" />
                    ) : (
                      <Download className="w-3 h-3 shrink-0" aria-hidden="true" />
                    )}
                    <span className={lang === 'hi' ? 'font-deva leading-none' : 'font-mono uppercase tracking-wider text-[10px]'}>
                      {dict.install.button}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={dismiss}
                  aria-label={dict.install.dismissAria}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-ink/60 hover:text-ink hover:bg-paper transition-colors"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Subtle 5s auto-dismiss progress bar */}
            {!prefersReduced && (
              <motion.div
                key={showIosTip ? 'tip' : 'init'}
                aria-hidden="true"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: AUTO_HIDE_MS / 1000, ease: 'linear' }}
                className="absolute bottom-0 inset-x-0 h-[2.5px] bg-botanical origin-left"
              />
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
