import { asc, desc, eq } from "drizzle-orm";
import { cache } from "../lib/cache.js";
import { db } from "./client.js";
import { conversations, messages, type Message } from "./schema.js";

const HISTORY_TTL = 60 * 60; // 1 hour
const CONTEXT_TTL = 60 * 5; // 5 minutes

const historyKey = (conversationId: string) => `chat:history:${conversationId}`;

const contextKey = (conversationId: string, limit: number) =>
  `chat:context:${conversationId}:${limit}`;

export async function createConversation(): Promise<string> {
  const [conversation] = await db.insert(conversations).values({}).returning({
    id: conversations.id,
  });

  return conversation.id;
}

export async function conversationExists(id: string): Promise<boolean> {
  const [conversation] = await db
    .select({
      id: conversations.id,
    })
    .from(conversations)
    .where(eq(conversations.id, id))
    .limit(1);

  return !!conversation;
}

export async function saveMessage(
  conversationId: string,
  sender: Message["sender"],
  text: string,
): Promise<Message> {
  const [message] = await db
    .insert(messages)
    .values({
      conversationId,
      sender,
      text,
    })
    .returning();

  // Only invalidate long-lived cache
  await cache.del(historyKey(conversationId));

  return message;
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  const key = historyKey(conversationId);

  const cached = await cache.get(key);
  if (cached) {
    return JSON.parse(cached) as Message[];
  }

  const rows = await db
    .select({
      id: messages.id,
      conversationId: messages.conversationId,
      sender: messages.sender,
      text: messages.text,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt));

  await cache.set(key, JSON.stringify(rows), HISTORY_TTL);

  return rows as Message[];
}

export async function getRecentMessages(conversationId: string, limit = 10): Promise<Message[]> {
  const key = contextKey(conversationId, limit);

  const cached = await cache.get(key);
  if (cached) {
    return JSON.parse(cached) as Message[];
  }

  const recent = await db
    .select({
      id: messages.id,
      conversationId: messages.conversationId,
      sender: messages.sender,
      text: messages.text,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(desc(messages.createdAt))
    .limit(limit);

  const ordered = recent.reverse();

  await cache.set(key, JSON.stringify(ordered), CONTEXT_TTL);

  return ordered as Message[];
}
