import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format integer Rupiah, e.g. 150000 -> "Rp150.000". */
export function formatRupiah(amount: number): string {
  return `Rp${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(amount)}`;
}

/** Normalise an Indonesian phone number to the 62xxxxxxxx form used by wa.me links. */
export function toWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export function whatsappLink(phone: string, message: string): string | null {
  const number = toWhatsAppNumber(phone);
  if (number.length < 9) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** True when a configured value is still an unfilled "[Placeholder]". */
export function isPlaceholder(value: string | null | undefined): boolean {
  if (!value) return true;
  return /^\[.*\]$/.test(value.trim());
}

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}
