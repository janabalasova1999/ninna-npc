import React, { useEffect, useState, useRef } from "react";
import { Link } from "wouter";
import { useGetNpcState, useSendChatMessage, useClearChatHistory, getGetNpcStateQueryKey } from "@workspace/api-client-react";
import NinnaAvatar from "@/components/NinnaAvatar";
import { Button } from "@/components/ui/button";
import { Heart, Zap, Sparkles, BookOpen, RefreshCw } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const ACTIONS = [
  { id: "talk", label: "Talk", content: "I want to talk with you." },
  { id: "hug", label: "Hug", content: "I give you a warm hug." },
  { id: "play", label: "Play", content: "Let's play a game!" },
  { id: "gift", label: "Gift", content: "I brought you a gift." },
];

export default function Home() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: npcState, isLoading } = useGetNpcState();
  const sendChat = useSendChatMessage();
  const clearChat = useClearChatHistory();
  
  const [bubbleMessage, setBubbleMessage] = useState<string | null>(null);
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [isReacting, setIsReacting] = useState(false);
  const bubbleTimeoutRef = useRef<NodeJS.Timeout>();

  const handleAction = (content: string) => {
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

          bubbleTimeoutRef.current = setTimeout(() => {
            setBubbleVisible(false);
          }, 6000);
        },
        onError: () => {
          toast({
            title: "Action failed",
            description: "Ninna didn't respond...",
            variant: "destructive"
          });
        }
      }
    );
  };

  const handleReset = () => {
    clearChat.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetNpcStateQueryKey() });
        toast({ title: "Reset complete" });
        setBubbleVisible(false);
      }
    });
  };

  useEffect(() => {
    // Add document dark class for full dark mode
    document.documentElement.classList.add('dark');
    return () => document.documentElement.classList.remove('dark');
  }, []);

  const moodGlowClass = npcState ? `glow-${npcState.mood.toLowerCase()}` : "glow-happy";

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden bg-background text-foreground flex flex-col items-center justify-center">
      {/* Background Particles */}
      <div className="particles-container">
        {Array.from({ length: 20 }).map((_, i) => (
          <div 
            key={i} 
            className="particle" 
            style={{ 
              left: `${Math.random() * 100}%`, 
              animationDelay: `${Math.random() * 10}s`,
              animationDuration: `${10 + Math.random() * 10}s`
            }} 
          />
        ))}
      </div>

      {/* Top Nav/Reset */}
      <div className="absolute top-4 right-4 z-50 flex gap-2">
        <Link href="/memories" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background/50 backdrop-blur-md shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2" data-testid="link-memories">
          <BookOpen className="w-4 h-4 mr-2" />
          Memories
        </Link>
        <Button variant="outline" size="icon" onClick={handleReset} data-testid="btn-reset" className="bg-background/50 backdrop-blur-md">
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      {/* Main Container */}
      <div className="relative w-full max-w-4xl mx-auto flex flex-col items-center justify-center flex-1 py-12 px-4 z-10">
        
        {/* HUD Elements */}
        {npcState && (
          <div className="absolute top-8 left-8 flex flex-col gap-6 w-48 z-20">
            <div className="space-y-2 bg-background/30 backdrop-blur-xl p-4 rounded-xl border border-white/5">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-primary flex items-center gap-2">
                  <Heart className="w-4 h-4 fill-primary" /> Bond
                </span>
                <span className="text-sm font-bold">{npcState.relationshipScore}%</span>
              </div>
              <Progress value={npcState.relationshipScore} className="h-2 bg-white/10" />
            </div>

            <div className="space-y-2 bg-background/30 backdrop-blur-xl p-4 rounded-xl border border-white/5">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-accent flex items-center gap-2">
                  <Zap className="w-4 h-4 fill-accent" /> Energy
                </span>
                <span className="text-sm font-bold">{npcState.energyLevel}%</span>
              </div>
              <Progress value={npcState.energyLevel} className="h-2 bg-white/10 [&>div]:bg-accent" />
            </div>

            <div className="bg-background/30 backdrop-blur-xl p-4 rounded-xl border border-white/5">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Mood</div>
              <div className="text-xl font-serif text-white capitalize flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                {npcState.mood}
              </div>
              <div className="text-sm text-white/60 mt-2 italic">
                "{npcState.moodDescription}"
              </div>
            </div>
          </div>
        )}

        {/* Character View */}
        <div className="relative w-full max-w-lg aspect-square flex items-center justify-center">
          
          {/* Bubble */}
          <div 
            className={`absolute -top-12 -right-12 max-w-xs bg-white/10 backdrop-blur-2xl border border-white/20 p-6 rounded-3xl rounded-bl-none shadow-2xl z-30
              ${bubbleVisible ? 'bubble-enter' : bubbleMessage ? 'bubble-exit' : 'opacity-0'}`}
          >
            <p className="text-lg text-white font-serif leading-relaxed">
              {bubbleMessage}
            </p>
          </div>

          {/* Avatar */}
          <div className={`relative w-full h-full animate-float transition-all duration-1000 ${moodGlowClass}`}>
            <NinnaAvatar
              mood={(npcState?.mood as "happy" | "playful" | "sad" | "thoughtful" | "excited" | "curious") ?? "happy"}
              isReacting={isReacting}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-12 flex flex-wrap justify-center gap-4 z-20">
          {ACTIONS.map(action => (
            <Button
              key={action.id}
              size="lg"
              variant="secondary"
              className="rounded-full px-8 h-14 text-lg font-serif tracking-wide bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-md transition-all hover:scale-105 hover:border-primary/50"
              onClick={() => handleAction(action.content)}
              disabled={sendChat.isPending}
              data-testid={`btn-action-${action.id}`}
            >
              {action.label}
            </Button>
          ))}
        </div>

      </div>
    </div>
  );
}
