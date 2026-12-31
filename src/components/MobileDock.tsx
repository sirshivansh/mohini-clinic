'use client';

import { Calendar, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { CLINIC } from '@/lib/clinic-data';

export function MobileDock() {
  const { lang, dict, isBookingOpen, openBooking } = useLang();

  if (isBookingOpen) {
    return null;
  }

  return (
    <nav
      aria-label="Quick actions"
      data-testid="mobile-dock"
      className="md:hidden fixed inset-x-3 z-40"
      style={{ bottom: 'calc(0.5rem + env(safe-area-inset-bottom))' }}
    >
      <div className="bg-botanical text-ivory border-[1.5px] border-botanical-dark rounded-2xl p-1 shadow-dock grid grid-cols-4 gap-1">
        <a
          href={`tel:${CLINIC.phoneRaw}`}
          className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] px-1 rounded-xl hover:bg-ivory/10 active:scale-95 transition-transform min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86E6C6]"
        >
          <Phone className="w-4 h-4 text-[#86E6C6] shrink-0" aria-hidden="true" />
          <span
            className={`text-[10px] font-semibold truncate max-w-full ${
              lang === 'hi' ? 'font-deva leading-[1.35]' : 'font-mono uppercase tracking-wide'
            }`}
          >
            {dict.dock.call}
          </span>
        </a>

        <a
          href={CLINIC.whatsappBaseUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] px-1 rounded-xl hover:bg-ivory/10 active:scale-95 transition-transform min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86E6C6]"
        >
          <MessageCircle className="w-4 h-4 text-[#3DD9A6] shrink-0" aria-hidden="true" />
          <span
            className={`text-[10px] font-semibold truncate max-w-full ${
              lang === 'hi' ? 'font-deva leading-[1.35]' : 'font-mono uppercase tracking-wide'
            }`}
          >
            {dict.dock.whatsapp}
          </span>
        </a>

        <button
          type="button"
          onClick={() => openBooking()}
          data-testid="dock-book-btn"
          className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] px-1 rounded-xl bg-vermilion text-ivory active:scale-95 transition-transform min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory"
        >
          <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span
            className={`text-[10px] font-semibold truncate max-w-full ${
              lang === 'hi' ? 'font-deva leading-[1.35]' : 'font-mono uppercase tracking-wide'
            }`}
          >
            {dict.dock.book}
          </span>
        </button>

        <a
          href={CLINIC.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] px-1 rounded-xl hover:bg-ivory/10 active:scale-95 transition-transform min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86E6C6]"
        >
          <MapPin className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
          <span
            className={`text-[10px] font-semibold truncate max-w-full ${
              lang === 'hi' ? 'font-deva leading-[1.35]' : 'font-mono uppercase tracking-wide'
            }`}
          >
            {dict.dock.map}
          </span>
        </a>
      </div>
    </nav>
  );
}
