import type { RequestStatus } from "@/types/database";

type BadgeVariant = "default" | "online" | "offline" | "warning" | "destructive" | "neutral" | "outline";

export const REQUEST_STATUS: Record<RequestStatus, { label: string; variant: BadgeVariant }> = {
  new: { label: "Baru", variant: "warning" },
  contacted: { label: "Sudah dihubungi", variant: "online" },
  scheduled: { label: "Terjadwal", variant: "default" },
  completed: { label: "Selesai", variant: "neutral" },
  cancelled: { label: "Batal", variant: "destructive" },
};

export const REQUEST_PAYMENT: Record<"unpaid" | "paid" | "refunded", { label: string; variant: BadgeVariant }> = {
  unpaid: { label: "Belum bayar", variant: "warning" },
  paid: { label: "Lunas", variant: "default" },
  refunded: { label: "Direfund", variant: "neutral" },
};
