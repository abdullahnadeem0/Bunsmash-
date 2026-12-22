/**
 * Store & WhatsApp Ordering Configuration
 * ---------------------------------------------------------------------------
 * Replace `whatsappNumber` below with your own WhatsApp business number using
 * country code + phone digits ONLY (no "+", spaces, or dashes).
 * Example (Pakistan): '923001234567'
 * Example (USA):      '12125550199'
 * Example (India):    '919876543210'
 */
export const APP_CONFIG = {
  brandName: 'Bunsmash',
  whatsappNumber: '03434740905',
  currency: '$',
  taxRate: 0.08875,
  orderPrefix: 'BS',
  whatsappIntro: 'Assalam-o-Alaikum! I would like to place a pickup order:',
};

export interface WhatsAppOrderItem {
  name: string;
  quantity: number;
  price: number;
  subtitle?: string;
}

export interface WhatsAppOrderPayload {
  orderId: string;
  customerName: string;
  customerPhone?: string;
  orderNote?: string;
  locationName: string;
  locationAddress: string;
  readyTime: string;
  items: WhatsAppOrderItem[];
  subtotal: number;
  tax: number;
  total: number;
}

/**
 * Formats a clean, readable order message for WhatsApp.
 */
export function buildWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const cur = APP_CONFIG.currency;
  const itemLines = payload.items.map((item) => {
    const lineTotal = (item.price * item.quantity).toFixed(2);
    const extras = item.subtitle ? `\n   _${item.subtitle}_` : '';
    return `• ${item.quantity}x *${item.name}* — ${cur}${lineTotal}${extras}`;
  });

  const lines = [
    `*${APP_CONFIG.brandName} Order #${payload.orderId}*`,
    APP_CONFIG.whatsappIntro,
    '',
    `👤 *Name:* ${payload.customerName.trim()}`,
  ];

  if (payload.customerPhone?.trim()) {
    lines.push(`📞 *Phone:* ${payload.customerPhone.trim()}`);
  }

  lines.push(
    `📍 *Pickup:* ${payload.locationName} (${payload.locationAddress})`,
    `⏱️ *Est. Ready:* ${payload.readyTime}`,
    '',
    '*Order Items:*',
    ...itemLines,
    '',
    `Subtotal: ${cur}${payload.subtotal.toFixed(2)}`,
    `Tax: ${cur}${payload.tax.toFixed(2)}`,
    `*Total: ${cur}${payload.total.toFixed(2)}*`,
  );

  if (payload.orderNote?.trim()) {
    lines.push('', `📝 *Note:* ${payload.orderNote.trim()}`);
  }

  return lines.join('\n');
}

/**
 * Generates the wa.me deep link using the configured WhatsApp number.
 */
export function buildWhatsAppOrderUrl(message: string): string {
  const cleanNumber = APP_CONFIG.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
