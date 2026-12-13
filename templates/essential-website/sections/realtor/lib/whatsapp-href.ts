/** A phone number's WhatsApp chat link, from its digits alone; null when it has none. */
export function whatsappHref(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 0) return null;
  return `https://wa.me/${digits}`;
}
