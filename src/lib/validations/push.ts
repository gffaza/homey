import { z } from "zod";

export const pushSubscriptionSchema = z.object({
  endpoint: z
    .string()
    .url("Langganan notifikasi tidak valid.")
    .max(2048, "Langganan notifikasi tidak valid."),
  keys: z.object({
    p256dh: z
      .string()
      .min(10, "Kunci notifikasi tidak valid.")
      .max(255, "Kunci notifikasi tidak valid."),
    auth: z
      .string()
      .min(8, "Kunci notifikasi tidak valid.")
      .max(255, "Kunci notifikasi tidak valid."),
  }),
});

export const pushEndpointSchema = z
  .string()
  .url("Langganan notifikasi tidak valid.")
  .max(2048, "Langganan notifikasi tidak valid.");
