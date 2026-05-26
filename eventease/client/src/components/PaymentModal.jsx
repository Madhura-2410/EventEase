import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useCurrency } from '../context/CurrencyContext';

const METHODS = [
  { id: 'upi', label: 'UPI', icon: '📱', desc: 'GPay, PhonePe, Paytm' },
  { id: 'card', label: 'Debit / Credit Card', icon: '💳', desc: 'Visa, Mastercard, RuPay' },
  { id: 'netbanking', label: 'Net Banking', icon: '🏦', desc: 'All major banks' },
  { id: 'wallet', label: 'Wallets', icon: '👛', desc: 'Paytm, Amazon Pay' },
];

const PROMOS = { EVENTEASE10: 0.1, WELCOME20: 0.2, STUDENT15: 0.15 };

export default function PaymentModal({
  open,
  onClose,
  eventId,
  eventTitle,
  selectedSeats,
  subtotalUsd,
  onSuccess,
}) {
  const { formatPrice } = useCurrency();
  const [step, setStep] = useState('methods');
  const [method, setMethod] = useState('upi');
  const [promo, setPromo] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [processing, setProcessing] = useState(false);

  if (!open) return null;

  const discount = appliedPromo ? subtotalUsd * PROMOS[appliedPromo] : 0;
  const total = Math.max(0, subtotalUsd - discount);

  const applyPromo = () => {
    const code = promo.trim().toUpperCase();
    if (PROMOS[code]) {
      setAppliedPromo(code);
      toast.success(`Promo ${code} applied!`);
    } else {
      toast.error('Invalid promo code');
    }
  };

  const processPayment = async () => {
    if (!selectedSeats?.length) return toast.error('Select at least one seat');
    setProcessing(true);
    try {
      const { data } = await api.post('/bookings', {
        eventId,
        seats: selectedSeats,
        paymentMethod: method,
        promoCode: appliedPromo,
        paymentId: `pay_${Date.now()}`,
      });
      setStep('success');
      toast.success('Payment Successful');
      onSuccess?.(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed. Try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleClose = () => {
    setStep('methods');
    setAppliedPromo(null);
    setPromo('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} aria-hidden />
      <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl ee-card p-6 transition-all">
        {step === 'success' ? (
          <div className="text-center py-6">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-3xl">
              ✓
            </div>
            <h2 className="text-2xl font-bold ee-text">Payment Successful</h2>
            <p className="mt-2 ee-text-muted">Your booking for {eventTitle} is confirmed.</p>
            <p className="mt-1 text-sm ee-success-text font-medium">Added to My Bookings</p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-8 w-full rounded-xl ee-btn-primary py-3 font-medium"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold ee-text">Complete Payment</h2>
                <p className="text-sm ee-text-muted line-clamp-1">{eventTitle}</p>
              </div>
              <button type="button" onClick={handleClose} className="rounded-lg ee-btn-secondary px-3 py-1 text-sm">
                ✕
              </button>
            </div>

            <div className="mt-4 rounded-xl ee-surface-2 p-4 text-sm">
              <p className="ee-text-muted">Seats: {selectedSeats.map((s) => `${s.row}${s.number}`).join(', ')}</p>
              {appliedPromo && (
                <p className="mt-1 ee-success-text">Promo {appliedPromo}: -{formatPrice(discount)}</p>
              )}
              <p className="mt-2 text-xl font-bold ee-text">Total: {formatPrice(total)}</p>
            </div>

            <p className="mt-6 mb-3 text-sm font-medium ee-text">Payment method</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`rounded-xl border p-4 text-left transition ${
                    method === m.id
                      ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500'
                      : 'ee-border ee-surface ee-hover'
                  }`}
                >
                  <span className="text-xl">{m.icon}</span>
                  <p className="mt-1 font-medium ee-text">{m.label}</p>
                  <p className="text-xs ee-text-muted">{m.desc}</p>
                </button>
              ))}
            </div>

            <div className="mt-6">
              <p className="mb-2 text-sm font-medium ee-text">Coupons / Promo</p>
              <div className="flex gap-2">
                <input
                  value={promo}
                  onChange={(e) => setPromo(e.target.value)}
                  placeholder="e.g. EVENTEASE10"
                  className="flex-1 rounded-lg ee-input px-3 py-2 text-sm"
                />
                <button type="button" onClick={applyPromo} className="rounded-lg ee-btn-secondary px-4 py-2 text-sm font-medium">
                  Apply
                </button>
              </div>
              <p className="mt-1 text-xs ee-text-subtle">Try EVENTEASE10, WELCOME20, STUDENT15</p>
            </div>

            <button
              type="button"
              disabled={processing}
              onClick={processPayment}
              className="mt-8 w-full rounded-xl ee-btn-primary py-3.5 font-semibold disabled:opacity-50"
            >
              {processing ? 'Processing…' : `Pay Now — ${formatPrice(total)}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
