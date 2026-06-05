import {
  conversationExists,
  createConversation,
  getMessages,
  getRecentMessages,
  saveMessage,
} from "../db/queries.js";
import { generateReply } from "./llm.service.js";

import type { Message } from "../db/schema.js";

const CONTEXT_WINDOW = 10;

export interface SendMessageResult {
  reply: string;
  sessionId: string;
}

export async function sendMessage(
  userText: string,
  sessionId?: string,
): Promise<SendMessageResult> {
  // Resolve or create conversation
  let conversationId = sessionId ?? null;

  if (conversationId) {
    const exists = await conversationExists(conversationId);
    if (!exists) {
      // Client sent a stale/unknown sessionId, Let's start fresh
      conversationId = null;
    }
  }

  if (!conversationId) {
    conversationId = await createConversation();
  }

  await saveMessage(conversationId, "user", userText);

  const recentHistory = await getRecentMessages(conversationId, CONTEXT_WINDOW);
  const historyWithoutLatest = recentHistory.slice(0, -1);

  const reply = await generateReply(historyWithoutLatest, userText);
  await saveMessage(conversationId, "ai", reply);

  return { reply, sessionId: conversationId };
}

export async function getConversationHistory(sessionId: string): Promise<Message[]> {
  const exists = await conversationExists(sessionId);
  if (!exists) {
    return [];
  }
  return getMessages(sessionId);
}
