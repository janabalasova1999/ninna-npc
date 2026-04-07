import { Router, type IRouter } from "express";
import { db, memoriesTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { getNpcState } from "../lib/ninna";
import {
  GetNpcStateResponse,
  GetNpcMemoriesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/npc/state", async (req, res): Promise<void> => {
  const state = await getNpcState();
  res.json(GetNpcStateResponse.parse(state));
});

router.get("/npc/memories", async (req, res): Promise<void> => {
  const memories = await db
    .select()
    .from(memoriesTable)
    .orderBy(desc(memoriesTable.importance), desc(memoriesTable.createdAt))
    .limit(20);
  res.json(GetNpcMemoriesResponse.parse(memories));
});

export default router;
