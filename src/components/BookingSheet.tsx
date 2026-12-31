'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { Drawer } from 'vaul';
import { useLang } from '@/context/LanguageContext';
import { BookingForm } from './BookingForm';

export function BookingSheet() {
  const { lang, dict, isBookingOpen, closeBooking } = useLang();
  const prefersReduced = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!isDesktop || !isBookingOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeBooking();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isDesktop, isBookingOpen, closeBooking]);

  useEffect(() => {
    if (!isDesktop || !isBookingOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isDesktop, isBookingOpen]);

  if (isDesktop) {
    return (
      <AnimatePresence>
        {isBookingOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.2 }}
              onClick={closeBooking}
              className="fixed inset-0 bg-ink/55 backdrop-blur-[2px]"
            />

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { type: 'spring', damping: 28, stiffness: 320 }
              }
              className="relative w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden rounded-[24px] bg-paper border-[1.5px] border-botanical-dark shadow-[6px_6px_0px_#0B4F4A]"
            >
              <div className="flex items-start justify-between gap-4 px-6 sm:px-7 pt-6 pb-4 border-b border-ink/15 shrink-0">
                <div className="space-y-1">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-vermilion">
                    WHATSAPP OPD
                  </p>
                  <h2
                    id="booking-modal-title"
                    className={`font-display text-2xl font-semibold text-ink ${
                      lang === 'hi' ? 'devanagari-safe !font-deva' : ''
                    }`}
                  >
                    {dict.booking.title}
                  </h2>
                  <p
                    className={`text-sm text-ink/70 ${
                      lang === 'hi' ? 'devanagari-safe !leading-[1.6]' : ''
                    }`}
                  >
                    {dict.booking.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeBooking}
                  aria-label={dict.booking.closeAria}
                  className="w-10 h-10 rounded-full bg-white border-[1.5px] border-ink flex items-center justify-center text-ink hover:bg-botanical-mint transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="overflow-y-auto px-6 sm:px-7 py-5">
                <BookingForm />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <Drawer.Root
      open={isBookingOpen}
      onOpenChange={(open) => {
        if (!open) closeBooking();
      }}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-ink/55 backdrop-blur-[2px]" />
        <Drawer.Content
          className="fixed inset-x-0 bottom-0 z-50 flex flex-col max-h-[92vh] rounded-t-[24px] bg-paper border-t-[1.5px] border-x-[1.5px] border-ink shadow-2xl focus:outline-none"
          style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}
        >
          <div className="mx-auto mt-3 mb-2 h-1.5 w-12 rounded-full bg-ink/25 shrink-0" />

          <div className="flex items-start justify-between gap-3 px-5 pb-3 border-b border-ink/15 shrink-0">
            <div className="space-y-0.5 min-w-0">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-vermilion">
                WHATSAPP OPD
              </p>
              <Drawer.Title
                className={`font-display text-xl font-semibold text-ink ${
                  lang === 'hi' ? 'devanagari-safe !font-deva' : ''
                }`}
              >
                {dict.booking.title}
              </Drawer.Title>
              <Drawer.Description
                className={`text-xs text-ink/70 ${
                  lang === 'hi' ? 'devanagari-safe !leading-[1.6]' : ''
                }`}
              >
                {dict.booking.subtitle}
              </Drawer.Description>
            </div>

            <button
              type="button"
              onClick={closeBooking}
              aria-label={dict.booking.closeAria}
              className="w-9 h-9 rounded-full bg-white border-[1.5px] border-ink flex items-center justify-center text-ink shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="overflow-y-auto px-5 pt-4 pb-4">
            <BookingForm />
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
