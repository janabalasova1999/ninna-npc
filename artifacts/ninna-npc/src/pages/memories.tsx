import { useEffect } from "react";
import { Link } from "wouter";
import { useGetNpcMemories } from "@workspace/api-client-react";
import { format } from "date-fns";
import { cs } from "date-fns/locale";
import { ArrowLeft, Brain, Star } from "lucide-react";

export default function Memories() {
  const { data: memories, isLoading } = useGetNpcMemories();

  useEffect(() => {
    document.documentElement.classList.add('dark');
    return () => document.documentElement.classList.remove('dark');
  }, []);

  return (
    <div className="min-h-[100dvh] w-full bg-background text-foreground p-4 md:p-12 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <header className="flex items-center gap-4 mb-8 md:mb-12">
          <Link href="/" className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors shrink-0" data-testid="link-home">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-2xl md:text-4xl font-serif font-bold text-white flex items-center gap-3">
              <Brain className="w-6 h-6 md:w-8 md:h-8 text-primary shrink-0" />
              Vzpomínky
            </h1>
            <p className="text-muted-foreground mt-1 text-sm md:text-base">Všechno, co si Ninna o tobě pamatuje.</p>
          </div>
        </header>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-white/5 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : !memories?.length ? (
          <div className="text-center py-16 md:py-20 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm">
            <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-xl text-white font-serif">Zatím žádné vzpomínky.</p>
            <p className="text-muted-foreground mt-2">Strávi nějaký čas s Ninnou a vytvoří se vzpomínky.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:gap-6 md:grid-cols-2">
            {memories.map((memory) => (
              <div
                key={memory.id}
                className="group relative bg-background/40 backdrop-blur-xl border border-white/10 p-5 md:p-6 rounded-2xl md:rounded-3xl transition-all hover:bg-background/60 hover:border-primary/30"
                data-testid={`memory-card-${memory.id}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${i < Math.ceil(memory.importance / 2) ? 'fill-primary text-primary' : 'text-white/20'}`}
                      />
                    ))}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {format(new Date(memory.createdAt), "d. MMMM yyyy", { locale: cs })}
                  </div>
                </div>
                <p className="text-base md:text-lg text-white/90 leading-relaxed font-serif">
                  "{memory.content}"
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
