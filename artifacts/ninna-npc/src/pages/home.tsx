import { useEffect, useState, useRef, useMemo } from "react";
import { Link } from "wouter";
import { useGetNpcState, useSendChatMessage, useClearChatHistory, useGetChatMessages, getGetNpcStateQueryKey, getGetChatMessagesQueryKey } from "@workspace/api-client-react";
import NinnaAvatar from "@/components/NinnaAvatar";
import { Button } from "@/components/ui/button";
import { Heart, Zap, Sparkles, BookOpen, RefreshCw, MessageCircle, X, Hand, Gamepad2, Gift, Moon, MessageSquareHeart, Send } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useQueryClient } from "@tanstack/react-query";

const MOOD_LABEL: Record<string, string> = {
  happy: "Spokojená",
  playful: "Hravá",
  sad: "Smutná",
  thoughtful: "Zamyšlená",
  excited: "Nadšená",
  curious: "Zvědavá",
};

const ACTIONS = [
  { id: "talk", label: "Promluvit", content: "Chci si s tebou promluvit.", icon: MessageSquareHeart, emoji: "💬" },
  { id: "hug", label: "Obejmout", content: "Dávám ti velké objetí.", icon: Heart, emoji: "🤗" },
  { id: "pet", label: "Pohladit", content: "Jemně tě pohladím.", icon: Hand, emoji: "🥰" },
  { id: "play", label: "Hrát si", content: "Pojďme si spolu pohrát!", icon: Gamepad2, emoji: "🎮" },
  { id: "gift", label: "Darovat", content: "Mám pro tebe dárek!", icon: Gift, emoji: "🎁" },
  { id: "rest", label: "Odpočinek", content: "Můžeš si nechat odpočívat.", icon: Moon, emoji: "😴" },
];

export default function Home() {
  const queryClient = useQueryClient();
  const { data: npcState } = useGetNpcState();
  const { data: chatMessages } = useGetChatMessages({ limit: 30 });
  const sendChat = useSendChatMessage();
  const clearChat = useClearChatHistory();

  const [bubbleMessage, setBubbleMessage] = useState<string | null>(null);
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [isReacting, setIsReacting] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [customMessage, setCustomMessage] = useState("");
  const bubbleTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const chatEndRef = useRef<HTMLDivElement>(null);

  const particles = useMemo(() =>
    Array.from({ length: 15 }).map((_, i) => ({
      key: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 10}s`,
      duration: `${10 + Math.random() * 10}s`,
    })), []);

  const doSend = (content: string) => {
    if (bubbleTimeoutRef.current) clearTimeout(bubbleTimeoutRef.current);
    setBubbleVisible(false);
    setIsReacting(true);
    setTimeout(() => setIsReacting(false), 700);

    sendChat.mutate(
      { data: { content } },
      {
        onSuccess: (data) => {
          setBubbleMessage(data.npcMessage.content);
          setBubbleVisible(true);
          queryClient.setQueryData(getGetNpcStateQueryKey(), data.npcState);
          queryClient.invalidateQueries({ queryKey: getGetChatMessagesQueryKey() });
          bubbleTimeoutRef.current = setTimeout(() => setBubbleVisible(false), 8000);
        },
      }
    );
  };

  const handleAction = (content: string) => {
    doSend(content);
  };

  const handleCustomSend = () => {
    const msg = customMessage.trim();
    if (!msg) return;
    setCustomMessage("");
    doSend(msg);
  };

  const handleReset = () => {
    clearChat.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetNpcStateQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetChatMessagesQueryKey() });
        setBubbleVisible(false);
        setBubbleMessage(null);
      }
    });
  };

  useEffect(() => {
    document.documentElement.classList.add('dark');
    return () => document.documentElement.classList.remove('dark');
  }, []);

  useEffect(() => {
    if (chatOpen) chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatOpen]);

  const mood = npcState?.mood ?? "happy";
  const moodLabel = MOOD_LABEL[mood] ?? mood;

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden bg-background text-foreground flex flex-col">
      <div className="particles-container">
        {particles.map(p => (
          <div key={p.key} className="particle" style={{ left: p.left, animationDelay: p.delay, animationDuration: p.duration }} />
        ))}
      </div>

      <div className="absolute top-3 right-3 z-50 flex gap-2">
        <Link href="/memories" className="inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-medium border border-white/10 bg-background/60 backdrop-blur-md shadow-sm hover:bg-white/10 h-9 px-4 py-2 transition-colors" data-testid="link-memories">
          <BookOpen className="w-4 h-4 mr-2" />
          Vzpomínky
        </Link>
        <Button variant="outline" size="icon" onClick={() => setChatOpen(!chatOpen)} className="rounded-full bg-background/60 backdrop-blur-md border-white/10 hover:bg-white/10" data-testid="btn-chat-toggle">
          {chatOpen ? <X className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
        </Button>
        <Button variant="outline" size="icon" onClick={handleReset} data-testid="btn-reset" className="rounded-full bg-background/60 backdrop-blur-md border-white/10 hover:bg-white/10">
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      <div className="relative flex-1 flex flex-col items-center justify-between w-full max-w-2xl mx-auto px-4 pt-14 pb-4 z-10">
        {npcState && (
          <div className="w-full flex gap-3 mb-2">
            <div className="flex-1 bg-background/40 backdrop-blur-xl p-3 rounded-2xl border border-white/5">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-medium text-primary flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 fill-primary" /> Pouto
                </span>
                <span className="text-xs font-bold">{npcState.relationshipScore}%</span>
              </div>
              <Progress value={npcState.relationshipScore} className="h-1.5 bg-white/10" />
            </div>
            <div className="flex-1 bg-background/40 backdrop-blur-xl p-3 rounded-2xl border border-white/5">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-medium text-accent flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 fill-accent" /> Energie
                </span>
                <span className="text-xs font-bold">{npcState.energyLevel}%</span>
              </div>
              <Progress value={npcState.energyLevel} className="h-1.5 bg-white/10 [&>div]:bg-accent" />
            </div>
            <div className="bg-background/40 backdrop-blur-xl px-4 py-3 rounded-2xl border border-white/5 flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-yellow-400 shrink-0" />
              <span className="text-sm font-serif text-white truncate">{moodLabel}</span>
            </div>
          </div>
        )}

        <div className="relative flex-1 w-full flex items-center justify-center min-h-0">
          {bubbleVisible && bubbleMessage && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 max-w-[85%] bg-white/10 backdrop-blur-2xl border border-white/20 px-5 py-4 rounded-2xl rounded-bl-sm shadow-2xl z-30 bubble-enter">
              <p className="text-base text-white font-serif leading-relaxed">{bubbleMessage}</p>
            </div>
          )}

          {!bubbleVisible && bubbleMessage && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 max-w-[85%] bg-white/10 backdrop-blur-2xl border border-white/20 px-5 py-4 rounded-2xl rounded-bl-sm shadow-2xl z-30 bubble-exit pointer-events-none">
              <p className="text-base text-white font-serif leading-relaxed">{bubbleMessage}</p>
            </div>
          )}

          <div className={`relative w-full h-full transition-all duration-1000 glow-${mood}`}>
            <NinnaAvatar
              mood={mood as "happy" | "playful" | "sad" | "thoughtful" | "excited" | "curious"}
              isReacting={isReacting}
            />
          </div>

          {sendChat.isPending && (
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30">
              <div className="flex gap-1.5 bg-white/10 backdrop-blur-xl px-4 py-2 rounded-full">
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}
        </div>

        {npcState?.moodDescription && (
          <div className="text-center text-sm text-white/50 italic font-serif mb-2 px-4">
            "{npcState.moodDescription}"
          </div>
        )}

        <div className="w-full grid grid-cols-3 gap-2 mb-2">
          {ACTIONS.map(action => (
            <Button
              key={action.id}
              variant="secondary"
              className="rounded-2xl h-12 text-sm font-medium bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-md transition-all hover:scale-[1.03] hover:border-primary/40 active:scale-95 flex items-center justify-center gap-2"
              onClick={() => handleAction(action.content)}
              disabled={sendChat.isPending}
              data-testid={`btn-action-${action.id}`}
            >
              <span className="text-base">{action.emoji}</span>
              <span>{action.label}</span>
            </Button>
          ))}
        </div>

        <div className="w-full flex gap-2">
          <input
            type="text"
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCustomSend()}
            placeholder="Napiš Ninně..."
            disabled={sendChat.isPending}
            className="flex-1 h-11 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md px-4 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-primary/50 transition-colors"
            data-testid="input-custom-message"
          />
          <Button
            variant="secondary"
            size="icon"
            className="rounded-2xl h-11 w-11 bg-primary/20 hover:bg-primary/30 border border-primary/30"
            onClick={handleCustomSend}
            disabled={sendChat.isPending || !customMessage.trim()}
            data-testid="btn-send-custom"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {chatOpen && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setChatOpen(false)} />
          <div className="relative w-full max-w-lg max-h-[70dvh] bg-background/95 backdrop-blur-xl border border-white/10 rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col z-10">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h2 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-primary" />
                Historie chatu
              </h2>
              <Button variant="ghost" size="icon" onClick={() => setChatOpen(false)} className="rounded-full">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {!chatMessages?.length ? (
                <div className="text-center py-12 text-muted-foreground">
                  <MessageCircle className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="font-serif">Zatím žádné zprávy.</p>
                  <p className="text-sm mt-1">Interaguj s Ninnou!</p>
                </div>
              ) : (
                chatMessages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-primary/20 text-white rounded-br-sm"
                        : "bg-white/10 text-white/90 rounded-bl-sm font-serif"
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
