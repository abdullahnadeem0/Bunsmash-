import {
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  APP_CONFIG,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
} from '../config';
import type { PickupLocation } from '../data/siteData';
import { CutoutImage } from './CutoutImage';

export interface BagLineItem {
  key: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  subtitle?: string;
  strictWhite?: boolean;
}

interface BagDrawerProps {
  open: boolean;
  items: BagLineItem[];
  location: PickupLocation;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
}

interface PreparedOrder {
  orderId: string;
  customerName: string;
  message: string;
  whatsappUrl: string;
}

export function BagDrawer({
  open,
  items,
  location,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}: BagDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [nameError, setNameError] = useState('');
  const [preparedOrder, setPreparedOrder] = useState<PreparedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => {
        setPreparedOrder(null);
        setNameError('');
        setCopied(false);
      }, 260);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * APP_CONFIG.taxRate;
  const total = subtotal + tax;
  const cur = APP_CONFIG.currency;

  const handleSubmitWhatsApp = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = customerName.trim();
    if (!trimmedName) {
      setNameError('Please enter your name before placing the order.');
      return;
    }
    setNameError('');

    const orderId = `${APP_CONFIG.orderPrefix}-${Math.floor(1000 + Math.random() * 8999)}`;
    const message = buildWhatsAppOrderMessage({
      orderId,
      customerName: trimmedName,
      customerPhone: customerPhone.trim(),
      orderNote: orderNote.trim(),
      locationName: location.name,
      locationAddress: location.address,
      readyTime: location.readyTime,
      items: items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        price: i.price,
        subtitle: i.subtitle,
      })),
      subtotal,
      tax,
      total,
    });
    const whatsappUrl = buildWhatsAppOrderUrl(message);

    setPreparedOrder({
      orderId,
      customerName: trimmedName,
      message,
      whatsappUrl,
    });
    onClearBag();
  };

  const handleCopyMessage = async () => {
    if (!preparedOrder) return;
    try {
      await navigator.clipboard.writeText(preparedOrder.message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-[#171311]/55 backdrop-blur-[3px]"
      />

      {/* Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        className={`absolute top-0 right-0 flex h-full w-full max-w-[440px] flex-col bg-[#FAF5EB] text-[#171311] shadow-[0_0_50px_rgba(23,19,17,0.3)] transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#171311]/12 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#B5121B]" />
            <h2 className="font-display text-[28px] leading-none text-[#171311]">
              YOUR BAG
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#171311]/8 text-[#171311] transition-colors hover:bg-[#171311] hover:text-white"
          >
            <X className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Pickup Banner */}
        <div className="flex items-center gap-2.5 bg-[#F7C631]/40 px-6 py-3 text-[13px] font-semibold text-[#171311]">
          <MapPin className="h-4 w-4 shrink-0 text-[#B5121B]" />
          <span className="truncate">
            Pickup: {location.name} · Ready in {location.readyTime}
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {preparedOrder ? (
            <div className="flex flex-col items-center text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#16A34A] text-white shadow-[0_10px_22px_rgba(22,163,74,0.3)]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h3 className="font-display text-[32px] leading-none text-[#171311]">
                READY FOR WHATSAPP
              </h3>
              <p className="mt-1.5 text-[14px] font-bold text-[#B5121B] tabular-nums">
                Order #{preparedOrder.orderId} · {preparedOrder.customerName}
              </p>
              <p className="mt-2 max-w-[300px] text-[13px] leading-relaxed text-[#4F453F]">
                Tap the button below to send your complete order message directly to our WhatsApp.
              </p>

              {/* Direct WhatsApp Link (safe, never uses window.open) */}
              <a
                href={preparedOrder.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-full bg-[#16A34A] px-6 py-3.5 text-[15px] font-extrabold text-white shadow-[0_10px_22px_rgba(22,163,74,0.28)] transition-all duration-150 hover:bg-[#15803D] active:scale-[0.98]"
              >
                <MessageCircle className="h-5 w-5" />
                <span>Send on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13.5px] font-bold text-[#171311] ring-1 ring-[#171311]/14 transition-colors hover:bg-[#171311]/5"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#16A34A]" />
                    <span>Message copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy order message</span>
                  </>
                )}
              </button>

              {/* Formatted Message Preview */}
              <pre className="mt-5 w-full whitespace-pre-wrap rounded-2xl bg-white p-4 text-left font-sans text-[12.5px] leading-relaxed text-[#38302B] ring-1 ring-[#171311]/10">
                {preparedOrder.message}
              </pre>

              <button
                type="button"
                onClick={onClose}
                className="mt-5 cursor-pointer rounded-full bg-[#171311] px-6 py-2.5 text-[13.5px] font-bold text-white transition-transform hover:scale-[1.03]"
              >
                Back to menu
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#171311]/8 text-[#6C5F55]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="font-display text-[28px] leading-none text-[#171311]">
                YOUR BAG IS EMPTY
              </p>
              <p className="mt-2 max-w-[240px] text-[14px] text-[#5C514A]">
                Add a smashed burger, build your own stack, or grab a Choco Shake.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 cursor-pointer rounded-full bg-[#B5121B] px-6 py-3 text-[14px] font-bold text-white transition-colors hover:bg-[#960E15]"
              >
                Browse menu
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#171311]/12">
              {items.map((item) => (
                <li key={item.key} className="flex items-start gap-4 py-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
                    <CutoutImage
                      src={item.image}
                      alt={item.name}
                      strictWhite={item.strictWhite}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[15px] font-bold leading-snug text-[#171311]">
                        {item.name}
                      </h3>
                      <span className="shrink-0 text-[14px] font-bold text-[#171311] tabular-nums">
                        {cur}
                        {(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                    {item.subtitle && (
                      <p className="mt-0.5 text-[12px] leading-snug text-[#6C5F55]">
                        {item.subtitle}
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-full bg-white px-2 py-1 ring-1 ring-[#171311]/12">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full hover:bg-[#171311]/10"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[20px] text-center text-[13px] font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full hover:bg-[#171311]/10"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="cursor-pointer p-1.5 text-[#7A6B60] transition-colors hover:text-[#B5121B]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Customer Form + Totals + WhatsApp Checkout */}
        {items.length > 0 && !preparedOrder && (
          <form
            onSubmit={handleSubmitWhatsApp}
            className="border-t border-[#171311]/12 bg-white px-6 py-4"
          >
            <div className="space-y-2.5">
              <div>
                <label
                  htmlFor="customer-name"
                  className="mb-1 block text-[12px] font-bold text-[#171311]"
                >
                  Your name <span className="text-[#B5121B]">*</span>
                </label>
                <input
                  id="customer-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  placeholder="Enter your name"
                  className={`w-full rounded-xl bg-[#FAF5EB] px-3.5 py-2.5 text-[14px] font-medium text-[#171311] placeholder:text-[#8E8176] focus:outline-none focus:ring-2 ${
                    nameError
                      ? 'ring-2 ring-[#B5121B]'
                      : 'ring-1 ring-[#171311]/12 focus:ring-[#B5121B]'
                  }`}
                />
                {nameError && (
                  <p className="mt-1 text-[12px] font-semibold text-[#B5121B]">
                    {nameError}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Phone (optional)"
                  aria-label="Phone number"
                  className="w-full rounded-xl bg-[#FAF5EB] px-3 py-2 text-[13px] font-medium text-[#171311] ring-1 ring-[#171311]/12 placeholder:text-[#8E8176] focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                />
                <input
                  type="text"
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Note (optional)"
                  aria-label="Order note"
                  className="w-full rounded-xl bg-[#FAF5EB] px-3 py-2 text-[13px] font-medium text-[#171311] ring-1 ring-[#171311]/12 placeholder:text-[#8E8176] focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                />
              </div>
            </div>

            <div className="mt-3.5 space-y-1 text-[13.5px] text-[#5C514A]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-[#171311] tabular-nums">
                  {cur}
                  {subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated tax</span>
                <span className="font-semibold text-[#171311] tabular-nums">
                  {cur}
                  {tax.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#171311]/10 pt-1.5 text-[15.5px] font-extrabold text-[#171311]">
                <span>Total</span>
                <span className="tabular-nums">
                  {cur}
                  {total.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="mt-3.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16A34A] py-3.5 text-[14.5px] font-extrabold text-white shadow-[0_12px_22px_rgba(22,163,74,0.28)] transition-all duration-150 hover:bg-[#15803D] active:scale-[0.98] tabular-nums"
            >
              <MessageCircle className="h-4 w-4 stroke-[2.5]" />
              <span>
                Order on WhatsApp · {cur}
                {total.toFixed(2)}
              </span>
            </button>
          </form>
        )}
      </aside>
    </div>
  );
}
