'use client';

import { Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { useLang } from '@/context/LanguageContext';

export function ShareClinicCard() {
  const { lang, dict } = useLang();

  const handleShare = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? window.location.href : '';

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: dict.location.shareTitle,
          text: dict.location.shareText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
      }
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('textarea');
        input.value = shareUrl;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      toast.success(dict.location.shareCopied);
    } catch {
      toast.error(
        lang === 'hi'
          ? 'लिंक कॉपी नहीं हो सका।'
          : 'Could not copy link.'
      );
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      data-testid="share-clinic-btn"
      className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-2xl bg-paper text-ink font-semibold text-sm tactile-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical"
    >
      <Share2 className="w-4 h-4 text-vermilion shrink-0" aria-hidden="true" />
      <span className={lang === 'hi' ? 'font-deva' : ''}>
        {dict.location.shareClinic}
      </span>
    </button>
  );
}
