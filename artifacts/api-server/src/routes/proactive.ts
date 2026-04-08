import { Router, type IRouter } from "express";
import { db, ideasTable, externalEventsTable } from "@workspace/db";
import { desc, eq, and } from "drizzle-orm";
import { triggerBrainstorm } from "../lib/proactive";

const router: IRouter = Router();

router.get("/npc/ideas", async (req, res): Promise<void> => {
  const onlyUnseen = req.query.unseen === "true";
  const limit = Math.min(50, parseInt(req.query.limit as string) || 20);

  const conditions = [eq(ideasTable.dismissed, false)];
  if (onlyUnseen) conditions.push(eq(ideasTable.seen, false));

  const ideas = await db
    .select()
    .from(ideasTable)
    .where(and(...conditions))
    .orderBy(desc(ideasTable.createdAt))
    .limit(limit);

  res.json(ideas);
});

router.get("/npc/ideas/pending", async (_req, res): Promise<void> => {
  const [result] = await db
    .select({ count: ideasTable.id })
    .from(ideasTable)
    .where(and(eq(ideasTable.seen, false), eq(ideasTable.dismissed, false)));

  res.json({ count: result ? 1 : 0 });
});

router.post("/npc/ideas/:id/seen", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  await db.update(ideasTable).set({ seen: true }).where(eq(ideasTable.id, id));
  res.json({ status: "ok" });
});

router.post("/npc/ideas/:id/dismiss", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  await db.update(ideasTable).set({ dismissed: true }).where(eq(ideasTable.id, id));
  res.json({ status: "ok" });
});

router.post("/npc/brainstorm", async (req, res): Promise<void> => {
  const { topic } = req.body;
  if (!topic || typeof topic !== "string") {
    res.status(400).json({ error: "topic is required" });
    return;
  }
  const ideas = await triggerBrainstorm(topic);
  res.json({ ideas });
});

router.post("/connector/webhook", async (req, res): Promise<void> => {
  const { source, eventType, payload } = req.body;
  if (!source || !eventType) {
    res.status(400).json({ error: "source and eventType are required" });
    return;
  }

  await db.insert(externalEventsTable).values({
    source: String(source),
    eventType: String(eventType),
    payload: payload ?? {},
  });

  res.json({ status: "received" });
});

router.get("/connector/events", async (req, res): Promise<void> => {
  const limit = Math.min(50, parseInt(req.query.limit as string) || 20);
  const events = await db
    .select()
    .from(externalEventsTable)
    .orderBy(desc(externalEventsTable.createdAt))
    .limit(limit);

  res.json(events);
});

export default router;
