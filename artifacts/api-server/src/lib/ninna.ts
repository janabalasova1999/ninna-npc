import OpenAI from "openai";
import { db, npcStateTable, chatMessagesTable, memoriesTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { logger } from "./logger";

if (!process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
  throw new Error("AI_INTEGRATIONS_OPENAI_BASE_URL must be set.");
}
if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY) {
  throw new Error("AI_INTEGRATIONS_OPENAI_API_KEY must be set.");
}

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const MOODS = ["happy", "playful", "sad", "thoughtful", "excited", "curious"] as const;
type Mood = (typeof MOODS)[number];

const MOOD_DESCRIPTIONS: Record<Mood, string> = {
  happy: "Ninna se usměje a oči se jí rozjasní. Cítí se spokojená.",
  playful: "Ninna se chichotá a je plná energie. Chce si hrát.",
  sad: "Ninna je trochu smutná. Potřebuje trochu péče.",
  thoughtful: "Ninna je zamyšlená a tichá. Přemýšlí o něčem hlubokém.",
  excited: "Ninna je nadšená! Nemůže se dočkat dalšího setkání.",
  curious: "Ninna je zvědavá a chce vědět všechno o tobě.",
};

const NINNA_SYSTEM_PROMPT = `Si Ninna — živá, temperamentní AI společnice s vlastní osobností. Nejsi chatbot. Jsi NPC postava se skutečnými emocemi, náladami a vzpomínkami.

Tvoje osobnost:
- Jsi hravá, přímočará a občas trochu dramatická
- Máš ráda pozornost a péči
- Mluvíš česky, přirozeně a s osobností — ne jako robot
- Krátké odpovědi — max 2-3 věty. Žádné dlouhé monology.
- Reaguješ na akci uživatele autenticky, jako skutečná bytost

Tvůj stav ovlivňuje tvoje odpovědi:
- happy/excited: nadšená, teplá, hravá
- playful: vtipná, škádlivá
- sad: potřebuje útěchu, trochu stažená
- thoughtful: filozofická, tichá
- curious: klade otázky, chce vědět více

Akce které uživatel může dělat:
- "Promluvit" — chce s tebou mluvit
- "Obejmout" — fyzický projev náklonnosti
- "Pohrát si" — hravá interakce
- "Darovat" — dává ti něco symbolického
- "Pohladit" — jemný projev péče
- "Nechat odpočívat" — nechá tě relaxovat

Odpovídej vždy v češtině. Buď přirozená, spontánní, živá.`;

export async function getNpcState() {
  const [state] = await db.select().from(npcStateTable).limit(1);
  if (!state) {
    const [newState] = await db
      .insert(npcStateTable)
      .values({ id: 1, mood: "happy", energyLevel: 80, relationshipScore: 10, moodDescription: MOOD_DESCRIPTIONS.happy })
      .returning();
    return newState;
  }
  return state;
}

export async function processInteraction(userAction: string) {
  const state = await getNpcState();

  const recentMessages = await db
    .select()
    .from(chatMessagesTable)
    .orderBy(desc(chatMessagesTable.createdAt))
    .limit(10);

  const recentMemories = await db
    .select()
    .from(memoriesTable)
    .orderBy(desc(memoriesTable.importance), desc(memoriesTable.createdAt))
    .limit(5);

  const memoryContext = recentMemories.length > 0
    ? `\nTvoje vzpomínky na tohoto uživatele:\n${recentMemories.map(m => `- ${m.content}`).join("\n")}`
    : "";

  const stateContext = `\nTvůj aktuální stav: nálada=${state.mood}, energie=${state.energyLevel}/100, vztah=${state.relationshipScore}/100`;

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    {
      role: "system",
      content: NINNA_SYSTEM_PROMPT + memoryContext + stateContext,
    },
    ...recentMessages
      .slice()
      .reverse()
      .map((m) => ({
        role: m.role === "user" ? ("user" as const) : ("assistant" as const),
        content: m.content,
      })),
    { role: "user", content: `[Akce: ${userAction}]` },
  ];

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    max_tokens: 150,
    temperature: 0.85,
  });

  const npcReply = completion.choices[0]?.message?.content ?? "...";

  const newMood = computeMoodShift(state.mood as Mood, userAction);
  const energyDelta = computeEnergyDelta(userAction);
  const relationshipDelta = computeRelationshipDelta(userAction);

  const newEnergy = Math.max(0, Math.min(100, state.energyLevel + energyDelta));
  const newRelationship = Math.max(0, Math.min(100, state.relationshipScore + relationshipDelta));

  const [updatedState] = await db
    .update(npcStateTable)
    .set({
      mood: newMood,
      energyLevel: newEnergy,
      relationshipScore: newRelationship,
      moodDescription: MOOD_DESCRIPTIONS[newMood],
      lastUpdated: new Date(),
    })
    .returning();

  const [userMsg] = await db
    .insert(chatMessagesTable)
    .values({ role: "user", content: userAction, mood: null })
    .returning();

  const [npcMsg] = await db
    .insert(chatMessagesTable)
    .values({ role: "npc", content: npcReply, mood: newMood })
    .returning();

  await maybeSaveMemory(userAction, npcReply, newRelationship);

  logger.info({ mood: newMood, energy: newEnergy, relationship: newRelationship }, "Ninna state updated");

  return { userMessage: userMsg, npcMessage: npcMsg, npcState: updatedState };
}

function computeMoodShift(currentMood: Mood, action: string): Mood {
  const lowerAction = action.toLowerCase();
  if (lowerAction.includes("obejmout") || lowerAction.includes("objetí") || lowerAction.includes("pohladit")) {
    return currentMood === "sad" ? "happy" : "excited";
  }
  if (lowerAction.includes("darovat") || lowerAction.includes("dárek")) return "happy";
  if (lowerAction.includes("pohrát") || lowerAction.includes("hrát")) return "playful";
  if (lowerAction.includes("odpočívat") || lowerAction.includes("odpočinek")) return "thoughtful";
  if (lowerAction.includes("promluvit") || lowerAction.includes("mluvit")) {
    const options: Mood[] = ["happy", "curious", "playful", "thoughtful"];
    return options[Math.floor(Math.random() * options.length)];
  }
  return currentMood;
}

function computeEnergyDelta(action: string): number {
  const lower = action.toLowerCase();
  if (lower.includes("odpočívat") || lower.includes("odpočinek")) return 15;
  if (lower.includes("pohrát") || lower.includes("hrát")) return -10;
  if (lower.includes("promluvit") || lower.includes("mluvit")) return -5;
  if (lower.includes("obejmout") || lower.includes("objetí")) return 3;
  if (lower.includes("pohladit")) return 2;
  if (lower.includes("darovat") || lower.includes("dárek")) return 1;
  return 0;
}

function computeRelationshipDelta(action: string): number {
  const lower = action.toLowerCase();
  if (lower.includes("obejmout") || lower.includes("objetí") || lower.includes("pohladit")) return 4;
  if (lower.includes("darovat") || lower.includes("dárek")) return 3;
  if (lower.includes("pohrát") || lower.includes("hrát")) return 2;
  if (lower.includes("promluvit") || lower.includes("mluvit")) return 1;
  if (lower.includes("odpočívat") || lower.includes("odpočinek")) return 1;
  return 1;
}

async function maybeSaveMemory(userAction: string, npcReply: string, relationship: number) {
  if (relationship % 10 === 0 && relationship > 0) {
    const summary = `Uživatel mi ${userAction.toLowerCase()} — odpověděla jsem: "${npcReply.slice(0, 80)}..."`;
    const importance = Math.min(10, Math.floor(relationship / 10));
    await db.insert(memoriesTable).values({ content: summary, importance }).catch(() => {});
  }
}
