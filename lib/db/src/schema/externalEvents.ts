import { pgTable, text, serial, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const externalEventsTable = pgTable("external_events", {
  id: serial("id").primaryKey(),
  source: text("source").notNull(),
  eventType: text("event_type").notNull(),
  payload: jsonb("payload").notNull().default({}),
  processed: boolean("processed").notNull().default(false),
  ninnaReaction: text("ninna_reaction"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertExternalEventSchema = createInsertSchema(externalEventsTable).omit({ id: true, createdAt: true });
export type InsertExternalEvent = z.infer<typeof insertExternalEventSchema>;
export type ExternalEvent = typeof externalEventsTable.$inferSelect;
