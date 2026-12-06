import type { BookingStatus, PaymentStatus } from "@/types/database";

type BadgeVariant = "default" | "online" | "offline" | "warning" | "destructive" | "neutral" | "outline";

export const BOOKING_STATUS: Record<BookingStatus, { label: string; variant: BadgeVariant }> = {
  pending_payment: { label: "Menunggu pembayaran", variant: "warning" },
  confirmed: { label: "Terkonfirmasi", variant: "default" },
  rescheduled: { label: "Dijadwalkan ulang", variant: "default" },
  completed: { label: "Selesai", variant: "neutral" },
  cancelled_by_client: { label: "Dibatalkan klien", variant: "destructive" },
  cancelled_by_psychologist: { label: "Dibatalkan psikolog", variant: "destructive" },
  expired: { label: "Kedaluwarsa", variant: "neutral" },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; variant: BadgeVariant }> = {
  unpaid: { label: "Belum bayar", variant: "warning" },
  pending: { label: "Menunggu", variant: "warning" },
  paid: { label: "Lunas", variant: "default" },
  failed: { label: "Gagal", variant: "destructive" },
  expired: { label: "Kedaluwarsa", variant: "neutral" },
  refund_pending: { label: "Perlu refund", variant: "destructive" },
  refunded: { label: "Sudah direfund", variant: "neutral" },
};
