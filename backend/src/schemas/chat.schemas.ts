import { z } from "zod";

export const sendMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(2000, "Message is too long (max 2000 characters)"),
  sessionId: z.uuid().optional(),
});

export const sessionIdParamSchema = z.object({
  sessionId: z.uuid("Invalid session ID"),
});

export type SendMessageBody = z.infer<typeof sendMessageSchema>;
export type SessionIdParam = z.infer<typeof sessionIdParamSchema>;
