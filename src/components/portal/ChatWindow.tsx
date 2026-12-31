'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import type { ChatMessage, UserRole } from '@/types/portal';

interface ChatWindowProps {
  appointmentId: string;
  currentRole: UserRole;
  currentUserId: string;
}

export function ChatWindow({
  appointmentId,
  currentRole,
  currentUserId,
}: ChatWindowProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`/api/messages/${appointmentId}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        success: boolean;
        messages?: ChatMessage[];
      };
      if (data.success && Array.isArray(data.messages)) {
        setMessages(data.messages);
      }
    } finally {
      setLoading(false);
    }
  }, [appointmentId]);

  useEffect(() => {
    fetchMessages();
    const timer = window.setInterval(fetchMessages, 2500);
    return () => window.clearInterval(timer);
  }, [fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setSending(true);
    try {
      const res = await fetch(`/api/messages/${appointmentId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed }),
      });
      const data = (await res.json()) as {
        success: boolean;
        message?: ChatMessage;
        error?: string;
      };
      if (res.ok && data.success && data.message) {
        setMessages((prev) => [...prev, data.message!]);
        setText('');
      } else {
        toast.error(data.error || 'Could not send message.');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bento-tile bg-white flex flex-col h-[460px] lg:h-[580px] overflow-hidden">
      <div className="px-4 py-3 border-b border-ink/15 bg-botanical-mint flex items-center justify-between">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-botanical">
            LIVE CONSULTATION CHAT
          </p>
          <p className="text-xs text-ink/70">
            {currentRole === 'doctor'
              ? 'Private thread with patient'
              : 'Private thread with Dr. Sangita Mishra'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-botanical-dark font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-600" />
          LIVE
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-paper/50">
        {loading ? (
          <p className="text-xs text-ink/50 text-center py-8">Loading chat…</p>
        ) : messages.length === 0 ? (
          <p className="text-xs text-ink/60 text-center py-10 max-w-xs mx-auto">
            No messages yet. Say namaste or share any symptom updates before the call.
          </p>
        ) : (
          messages.map((msg) => {
            const mine = msg.senderId === currentUserId;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
              >
                <span className="font-mono text-[10px] text-ink/50 mb-1 px-1">
                  {mine ? 'You' : msg.senderName}
                </span>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed border ${
                    mine
                      ? 'bg-botanical text-ivory border-botanical-dark rounded-br-sm'
                      : 'bg-white text-ink border-ink/15 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="p-3 border-t border-ink/15 bg-white flex items-center gap-2"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
          className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl bg-paper border-[1.5px] border-ink/15 text-sm text-ink focus:outline-none focus:border-botanical"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          aria-label="Send message"
          className="w-11 h-11 rounded-xl bg-botanical text-ivory flex items-center justify-center shrink-0 tactile-btn disabled:opacity-50 disabled:shadow-none"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
