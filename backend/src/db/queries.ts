import { asc, desc, eq } from "drizzle-orm";
import { db } from "./client.js";
import { conversations, messages, type Message } from "./schema.js";

export async function createConversation(): Promise<string> {
  const [conversation] = await db
    .insert(conversations)
    .values({})
    .returning({ id: conversations.id });

  return conversation.id;
}

export async function conversationExists(id: string): Promise<boolean> {
  const result = await db
    .select({ id: conversations.id })
    .from(conversations)
    .where(eq(conversations.id, id))
    .limit(1);

  return result.length > 0;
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

  return message;
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  return db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt));
}

export async function getRecentMessages(conversationId: string, limit = 10): Promise<Message[]> {
  const recent = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(desc(messages.createdAt))
    .limit(limit);

  return recent.reverse();
}
