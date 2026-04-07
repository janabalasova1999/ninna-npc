import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const npcStateTable = pgTable("npc_state", {
  id: integer("id").primaryKey().default(1),
  mood: text("mood").notNull().default("happy"),
  energyLevel: integer("energy_level").notNull().default(80),
  relationshipScore: integer("relationship_score").notNull().default(10),
  moodDescription: text("mood_description").notNull().default("Ninna je dnes v dobré náladě a těší se na tebe."),
  lastUpdated: timestamp("last_updated", { withTimezone: true }).notNull().defaultNow(),
});

export const insertNpcStateSchema = createInsertSchema(npcStateTable).omit({ id: true });
export type InsertNpcState = z.infer<typeof insertNpcStateSchema>;
export type NpcState = typeof npcStateTable.$inferSelect;
