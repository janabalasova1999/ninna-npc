import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function Scene4() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 1000),
      setTimeout(() => setPhase(3), 1800),
      setTimeout(() => setPhase(4), 2800),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center z-10 overflow-hidden"
      initial={{ opacity: 0, y: '20vh' }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 1.2, filter: 'blur(10px)' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Background Image / Tech Grid */}
      <motion.img 
        src={`${import.meta.env.BASE_URL}images/engine-nodes.png`}
        className="absolute inset-0 w-full h-full object-cover opacity-50 mix-blend-screen"
        initial={{ scale: 1.2, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.5 }}
        transition={{ duration: 3, ease: "easeOut" }}
      />

      <div className="relative z-20 w-full px-[10%] flex flex-col items-start text-left">
        <motion.h2 
          className="text-[2.5vw] font-body text-[var(--color-secondary)] font-semibold tracking-widest uppercase mb-4"
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: phase >= 1 ? 0 : -30, opacity: phase >= 4 ? 0 : phase >= 1 ? 1 : 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          The Engine
        </motion.h2>
        
        <motion.h1 
          className="text-[5vw] font-display font-bold text-white leading-tight mb-12"
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: phase >= 2 ? 0 : -30, opacity: phase >= 4 ? 0 : phase >= 2 ? 1 : 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Built on a real<br/>
          <span className="text-[var(--color-primary)] glow-pink">NPC Engine.</span>
        </motion.h1>

        {/* Data Vis / Stats */}
        <div className="flex gap-12 w-full mt-8">
          <motion.div 
            className="flex flex-col border-l-2 border-[var(--color-secondary)] pl-6"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: phase >= 3 ? 0 : 30, opacity: phase >= 4 ? 0 : phase >= 3 ? 1 : 0 }}
            transition={{ duration: 0.5, delay: 0 }}
          >
            <span className="text-[1.5vw] text-white/60 font-body uppercase tracking-wider mb-2">Relationship</span>
            <motion.span className="text-[4vw] font-display font-bold text-white glow-blue"
              animate={{ color: ['#fff', 'var(--color-secondary)', '#fff'] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              LVL 8
            </motion.span>
          </motion.div>
          
          <motion.div 
            className="flex flex-col border-l-2 border-[var(--color-primary)] pl-6"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: phase >= 3 ? 0 : 30, opacity: phase >= 4 ? 0 : phase >= 3 ? 1 : 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <span className="text-[1.5vw] text-white/60 font-body uppercase tracking-wider mb-2">Mood</span>
            <motion.span className="text-[4vw] font-display font-bold text-[var(--color-primary)] glow-pink"
              animate={{ opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              Curious
            </motion.span>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}