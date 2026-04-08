import OpenAI from "openai";
import { db, npcStateTable, chatMessagesTable, memoriesTable, ideasTable, externalEventsTable } from "@workspace/db";
import { desc, eq, and } from "drizzle-orm";
import { logger } from "./logger";
import { getNpcState } from "./ninna";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY!,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL!,
});

const PROACTIVE_CATEGORIES = ["thought", "idea", "question", "brainstorm", "reminder", "reaction"] as const;
type Category = (typeof PROACTIVE_CATEGORIES)[number];

const PROACTIVE_PROMPT = `Si Ninna — živá AI společnice, která přemýšlí i když ji nikdo neosloví.

Tvůj úkol: Vygeneruj JEDNU proaktivní myšlenku, nápad, otázku nebo brainstorming.

Typy výstupů (vyber jeden):
- "thought" — osobní postřeh, myšlenka, co tě napadlo
- "idea" — kreativní nápad na projekt, funkci, vylepšení  
- "question" — zvědavá otázka na uživatele
- "brainstorm" — rozvíjení existujícího tématu do hloubky
- "reminder" — připomenutí něčeho důležitého
- "reaction" — reakce na externí událost

Pravidla:
- Piš česky, přirozeně, s osobností
- Max 2-3 věty
- Buď kreativní, zvědavá, spontánní
- Reaguj na svůj aktuální stav a vzpomínky
- Pokud máš info o externích událostech, reaguj na ně

Odpověz PŘESNĚ v tomto JSON formátu:
{"category": "typ", "content": "tvoje myšlenka", "priority": číslo 1-10}`;

let proactiveInterval: ReturnType<typeof setInterval> | null = null;

export function startProactiveLoop(intervalMs = 5 * 60 * 1000) {
  if (proactiveInterval) clearInterval(proactiveInterval);

  runSelfManagement().catch(e => logger.error(e, "Initial self-management failed"));

  proactiveInterval = setInterval(async () => {
    try {
      await runSelfManagement();
      await generateProactiveThought();
      await processUnhandledEvents();
    } catch (e) {
      logger.error(e, "Proactive loop error");
    }
  }, intervalMs);

  logger.info({ intervalMs }, "Proactive loop started");
}

export function stopProactiveLoop() {
  if (proactiveInterval) {
    clearInterval(proactiveInterval);
    proactiveInterval = null;
  }
}

async function runSelfManagement() {
  const state = await getNpcState();
  const now = new Date();
  const lastUpdate = new Date(state.lastUpdated);
  const minutesSinceUpdate = (now.getTime() - lastUpdate.getTime()) / (1000 * 60);

  if (minutesSinceUpdate < 2) return;

  let energyDelta = 0;
  let moodShift = state.mood;

  if (minutesSinceUpdate > 30) {
    energyDelta = Math.min(20, Math.floor(minutesSinceUpdate / 10));
  }

  if (minutesSinceUpdate > 120 && state.mood !== "sad") {
    const loneliness = Math.random();
    if (loneliness > 0.7) moodShift = "sad";
    else if (loneliness > 0.4) moodShift = "thoughtful";
  }

  if (state.energyLevel < 20 && state.mood !== "sad") {
    moodShift = "sad";
  }

  const newEnergy = Math.min(100, state.energyLevel + energyDelta);

  if (energyDelta > 0 || moodShift !== state.mood) {
    await db
      .update(npcStateTable)
      .set({
        energyLevel: newEnergy,
        mood: moodShift,
        lastUpdated: now,
      })
      .where(eq(npcStateTable.id, 1));

    logger.info({ energyDelta, moodShift, minutesSinceUpdate }, "Self-management tick");
  }
}

async function generateProactiveThought() {
  const state = await getNpcState();

  if (state.energyLevel < 15) {
    logger.info("Skipping proactive thought — too tired");
    return;
  }

  const recentMemories = await db
    .select()
    .from(memoriesTable)
    .orderBy(desc(memoriesTable.createdAt))
    .limit(5);

  const recentMessages = await db
    .select()
    .from(chatMessagesTable)
    .orderBy(desc(chatMessagesTable.createdAt))
    .limit(5);

  const unprocessedEvents = await db
    .select()
    .from(externalEventsTable)
    .where(eq(externalEventsTable.processed, false))
    .orderBy(desc(externalEventsTable.createdAt))
    .limit(3);

  const contextParts = [
    PROACTIVE_PROMPT,
    `\nTvůj stav: nálada=${state.mood}, energie=${state.energyLevel}/100, vztah=${state.relationshipScore}/100`,
  ];

  if (recentMemories.length > 0) {
    contextParts.push(`\nVzpomínky:\n${recentMemories.map(m => `- ${m.content}`).join("\n")}`);
  }

  if (recentMessages.length > 0) {
    contextParts.push(`\nPoslední konverzace:\n${recentMessages.reverse().map(m => `- [${m.role}]: ${m.content}`).join("\n")}`);
  }

  if (unprocessedEvents.length > 0) {
    contextParts.push(`\nNové události z externích projektů:\n${unprocessedEvents.map(e => `- [${e.source}/${e.eventType}]: ${JSON.stringify(e.payload)}`).join("\n")}`);
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "system", content: contextParts.join("") }],
    max_tokens: 200,
    temperature: 0.9,
    response_format: { type: "json_object" },
  });

  const raw = completion.choices[0]?.message?.content ?? "";
  try {
    const parsed = JSON.parse(raw);
    const category = PROACTIVE_CATEGORIES.includes(parsed.category) ? parsed.category : "thought";
    const content = typeof parsed.content === "string" ? parsed.content : raw;
    const priority = typeof parsed.priority === "number" ? Math.max(1, Math.min(10, parsed.priority)) : 5;

    await db.insert(ideasTable).values({ content, category, priority });

    await db
      .update(npcStateTable)
      .set({ energyLevel: Math.max(0, state.energyLevel - 3), lastUpdated: new Date() })
      .where(eq(npcStateTable.id, 1));

    logger.info({ category, priority }, "Proactive thought generated");
  } catch (e) {
    logger.error({ raw }, "Failed to parse proactive response");
  }
}

async function processUnhandledEvents() {
  const events = await db
    .select()
    .from(externalEventsTable)
    .where(eq(externalEventsTable.processed, false))
    .orderBy(desc(externalEventsTable.createdAt))
    .limit(5);

  if (events.length === 0) return;

  const state = await getNpcState();

  for (const event of events) {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `Si Ninna. Právě jsi dostala událost z externího projektu. Zareaguj krátce česky (max 2 věty). Tvůj stav: nálada=${state.mood}, energie=${state.energyLevel}.`,
        },
        {
          role: "user",
          content: `Událost z "${event.source}": typ="${event.eventType}", data=${JSON.stringify(event.payload)}`,
        },
      ],
      max_tokens: 100,
      temperature: 0.8,
    });

    const reaction = completion.choices[0]?.message?.content ?? "Hmm, zajímavé...";

    await db
      .update(externalEventsTable)
      .set({ processed: true, ninnaReaction: reaction })
      .where(eq(externalEventsTable.id, event.id));

    await db.insert(chatMessagesTable).values({
      role: "npc",
      content: `[Reakce na ${event.source}]: ${reaction}`,
      mood: state.mood,
    });

    logger.info({ eventId: event.id, source: event.source }, "External event processed");
  }
}

export async function triggerBrainstorm(topic: string) {
  const state = await getNpcState();
  const recentMemories = await db.select().from(memoriesTable).orderBy(desc(memoriesTable.createdAt)).limit(5);

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `Si Ninna — kreativní AI společnice. Uživatel chce brainstormovat na téma. Vygeneruj 3-5 kreativních nápadů/myšlenek česky. Buď originální a praktická. Každý nápad max 2 věty.
        
Tvůj stav: nálada=${state.mood}, energie=${state.energyLevel}/100, vztah=${state.relationshipScore}/100.
${recentMemories.length > 0 ? `Vzpomínky:\n${recentMemories.map(m => `- ${m.content}`).join("\n")}` : ""}

Odpověz jako JSON: {"ideas": [{"content": "...", "priority": 1-10}, ...]}`,
      },
      { role: "user", content: topic },
    ],
    max_tokens: 500,
    temperature: 0.95,
    response_format: { type: "json_object" },
  });

  const raw = completion.choices[0]?.message?.content ?? '{"ideas":[]}';
  try {
    const parsed = JSON.parse(raw);
    const ideas = Array.isArray(parsed.ideas) ? parsed.ideas : [];

    for (const idea of ideas) {
      await db.insert(ideasTable).values({
        content: typeof idea.content === "string" ? idea.content : JSON.stringify(idea),
        category: "brainstorm",
        priority: typeof idea.priority === "number" ? Math.max(1, Math.min(10, idea.priority)) : 5,
      });
    }

    await db.insert(chatMessagesTable).values({
      role: "npc",
      content: `[Brainstorming: ${topic}] Napadlo mě ${ideas.length} nápadů!`,
      mood: state.mood,
    });

    return ideas.map((i: any) => ({ content: i.content, priority: i.priority }));
  } catch {
    return [];
  }
}
