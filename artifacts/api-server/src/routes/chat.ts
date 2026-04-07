import { Router, type IRouter } from "express";
import { db, chatMessagesTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { processInteraction } from "../lib/ninna";
import {
  GetChatMessagesQueryParams,
  GetChatMessagesResponse,
  SendChatMessageBody,
  SendChatMessageResponse,
  ClearChatHistoryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/chat/messages", async (req, res): Promise<void> => {
  const query = GetChatMessagesQueryParams.safeParse(req.query);
  const limit = query.success ? (query.data.limit ?? 50) : 50;

  const messages = await db
    .select()
    .from(chatMessagesTable)
    .orderBy(desc(chatMessagesTable.createdAt))
    .limit(limit);

  res.json(GetChatMessagesResponse.parse(messages.reverse()));
});

router.post("/chat/messages", async (req, res): Promise<void> => {
  const parsed = SendChatMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const result = await processInteraction(parsed.data.content);
  res.json(SendChatMessageResponse.parse(result));
});

router.delete("/chat/messages", async (req, res): Promise<void> => {
  await db.delete(chatMessagesTable);
  res.json(ClearChatHistoryResponse.parse({ status: "ok" }));
});

export default router;
