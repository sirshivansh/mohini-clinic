'use client';

import { useState } from 'react';
import { CreditCard, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { PortalAppointment } from '@/types/portal';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

interface RazorpayCheckoutButtonProps {
  appointment: PortalAppointment;
  patientName: string;
  onPaid: (updated: PortalAppointment) => void;
}

export function RazorpayCheckoutButton({
  appointment,
  patientName,
  onPaid,
}: RazorpayCheckoutButtonProps) {
  const [busy, setBusy] = useState(false);

  const handlePay = async () => {
    setBusy(true);
    try {
      const orderRes = await fetch('/api/payments/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appointmentId: appointment.id }),
      });
      const orderData = (await orderRes.json()) as {
        success: boolean;
        error?: string;
        mode?: 'razorpay' | 'sandbox';
        keyId?: string;
        orderId?: string;
        amount?: number;
        currency?: string;
      };

      if (!orderRes.ok || !orderData.success || !orderData.orderId) {
        toast.error(orderData.error || 'Could not start checkout.');
        return;
      }

      if (orderData.mode === 'razorpay' && orderData.keyId) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          toast.error('Razorpay checkout script failed to load.');
          return;
        }

        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency || 'INR',
          name: 'Mohini Clinic',
          description: `OPD Consultation (${appointment.refId})`,
          order_id: orderData.orderId,
          prefill: { name: patientName },
          theme: { color: '#0B4F4A' },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                appointmentId: appointment.id,
                ...response,
                mode: 'razorpay',
              }),
            });
            const verifyData = (await verifyRes.json()) as {
              success: boolean;
              appointment?: PortalAppointment;
              error?: string;
            };
            if (verifyData.success && verifyData.appointment) {
              toast.success('Payment verified — Appointment confirmed!');
              onPaid(verifyData.appointment);
            } else {
              toast.error(verifyData.error || 'Verification failed.');
            }
          },
        });
        rzp.open();
        return;
      }

      // Sandbox instant test checkout (when Razorpay keys are not set yet)
      const mockPaymentId = `pay_test_${Date.now()}`;
      const verifyRes = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentId: appointment.id,
          razorpay_order_id: orderData.orderId,
          razorpay_payment_id: mockPaymentId,
          mode: 'sandbox',
        }),
      });
      const verifyData = (await verifyRes.json()) as {
        success: boolean;
        appointment?: PortalAppointment;
        error?: string;
      };
      if (verifyData.success && verifyData.appointment) {
        toast.success(`Test payment confirmed (${appointment.refId})`);
        onPaid(verifyData.appointment);
      } else {
        toast.error(verifyData.error || 'Could not confirm test payment.');
      }
    } catch {
      toast.error('Payment request failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handlePay}
      className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-vermilion text-ivory text-xs font-semibold tactile-btn disabled:opacity-60"
    >
      {busy ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
      )}
      <span>Pay ₹{appointment.fee}</span>
    </button>
  );
}
