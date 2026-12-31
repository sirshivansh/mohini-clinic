'use client';

import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import {
  Camera,
  Download,
  FileImage,
  Loader2,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { compressParchaImage } from '@/lib/image-compress';
import type { ParchaAttachment } from '@/types/portal';

interface ParchaSectionProps {
  appointmentId: string;
  canEdit: boolean;
  onCountChange?: (count: number) => void;
}

export function ParchaSection({
  appointmentId,
  canEdit,
  onCountChange,
}: ParchaSectionProps) {
  const [items, setItems] = useState<ParchaAttachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [lightbox, setLightbox] = useState<ParchaAttachment | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/appointments/${appointmentId}/parcha`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        success: boolean;
        attachments?: ParchaAttachment[];
      };
      if (data.success && Array.isArray(data.attachments)) {
        setItems(data.attachments);
        onCountChange?.(data.attachments.length);
      }
    } finally {
      setLoading(false);
    }
  }, [appointmentId, onCountChange]);

  useEffect(() => {
    load();
  }, [load]);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const compressed = await compressParchaImage(file, 1200, 0.68);
      const res = await fetch(`/api/appointments/${appointmentId}/parcha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: `Parcha (${compressed.sizeKb} KB)`,
          mimeType: compressed.mimeType,
          dataUrl: compressed.dataUrl,
          sizeKb: compressed.sizeKb,
        }),
      });
      const data = (await res.json()) as {
        success: boolean;
        attachment?: ParchaAttachment;
        error?: string;
      };
      if (!res.ok || !data.success || !data.attachment) {
        toast.error(data.error || 'Could not upload parcha.');
        return;
      }
      setItems((prev) => {
        const next = [data.attachment!, ...prev];
        onCountChange?.(next.length);
        return next;
      });
      toast.success(`Parcha attached (${compressed.sizeKb} KB)`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to compress image.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (parchaId: string) => {
    const res = await fetch(
      `/api/appointments/${appointmentId}/parcha?parchaId=${encodeURIComponent(
        parchaId
      )}`,
      { method: 'DELETE' }
    );
    if (res.ok) {
      setItems((prev) => {
        const next = prev.filter((p) => p.id !== parchaId);
        onCountChange?.(next.length);
        return next;
      });
      if (lightbox?.id === parchaId) setLightbox(null);
      toast.success('Parcha deleted');
    } else {
      toast.error('Could not delete parcha.');
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/60">
          Digital Parcha / Reports ({items.length})
        </p>

        {canEdit && (
          <label className="cursor-pointer inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-xl bg-botanical-mint border border-botanical/30 text-botanical-dark text-[11px] font-semibold hover:bg-botanical hover:text-ivory transition-colors">
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Camera className="w-3.5 h-3.5" />
            )}
            <span>{uploading ? 'Compressing…' : 'Attach Parcha / Report'}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFile}
              className="sr-only"
              disabled={uploading}
            />
          </label>
        )}
      </div>

      {loading ? (
        <p className="text-xs text-ink/50">Loading attachments…</p>
      ) : items.length === 0 ? (
        <p className="text-xs text-ink/50">No parcha or report attached yet.</p>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="relative rounded-xl border border-ink/15 bg-white overflow-hidden group"
            >
              <button
                type="button"
                onClick={() => setLightbox(item)}
                className="block w-full aspect-square overflow-hidden bg-paper"
                aria-label={`View ${item.label}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.dataUrl}
                  alt={item.label}
                  className="w-full h-full object-cover"
                />
              </button>
              <div className="px-2 py-1 flex items-center justify-between gap-1 text-[10px] font-mono text-ink/70 bg-white border-t border-ink/10">
                <span className="truncate">{item.sizeKb} KB</span>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label="Delete parcha"
                    className="text-vermilion hover:text-vermilion-dark"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Viewer */}
      {lightbox && (
        <div className="fixed inset-0 z-[70] bg-ink/85 backdrop-blur-sm p-4 flex flex-col items-center justify-center gap-3">
          <div className="w-full max-w-2xl flex items-center justify-between text-ivory">
            <div className="flex items-center gap-2 min-w-0">
              <FileImage className="w-4 h-4 shrink-0" />
              <span className="text-sm font-semibold truncate">
                {lightbox.label}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={lightbox.dataUrl}
                download={`mohini-parcha-${lightbox.id}.jpg`}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-xl bg-botanical text-ivory text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </a>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close lightbox"
                className="w-9 h-9 rounded-full bg-ivory text-ink flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightbox.dataUrl}
            alt={lightbox.label}
            className="max-h-[80vh] max-w-full rounded-2xl border-2 border-ivory/25 bg-white object-contain"
          />
        </div>
      )}
    </div>
  );
}
