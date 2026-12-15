import { z } from "zod";

export const rescheduleSchema = z.object({
  new_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  new_time: z.string().regex(/^\d{2}:\d{2}$/),
});

export const cancellationSchema = z.object({
  reason: z.string().max(500).optional(),
});

export type RescheduleInput = z.infer<typeof rescheduleSchema>;
export type CancellationInput = z.infer<typeof cancellationSchema>;
