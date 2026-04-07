import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function Scene2() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 200),
      setTimeout(() => setPhase(2), 1000),
      setTimeout(() => setPhase(3), 1600),
      setTimeout(() => setPhase(4), 3200),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10 overflow-hidden"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, x: '-10vw' }}
      transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1] }}
    >
      {/* UI Mockup elements showing "generic" chat */}
      <motion.div 
        className="absolute left-[15%] top-[20%] w-[25vw] bg-[var(--color-bg-muted)] border border-white/5 rounded-2xl p-6 shadow-2xl"
        initial={{ y: 50, opacity: 0, rotate: -5 }}
        animate={{ 
          y: phase >= 1 ? 0 : 50, 
          opacity: phase >= 4 ? 0 : phase >= 1 ? 1 : 0,
          rotate: phase >= 1 ? -2 : -5
        }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-full bg-[var(--color-text-muted)] opacity-20" />
          <div className="h-4 w-32 bg-[var(--color-text-muted)] opacity-20 rounded" />
        </div>
        <div className="space-y-4">
          <div className="h-16 w-full bg-[var(--color-text-muted)] opacity-10 rounded-xl rounded-tl-sm" />
          <div className="h-12 w-3/4 ml-auto bg-[var(--color-secondary)] opacity-10 rounded-xl rounded-tr-sm" />
        </div>
      </motion.div>

      <div className="w-[50%] ml-auto pr-[10%] relative z-20">
        <motion.h2 
          className="text-[4.5vw] font-[var(--font-display)] font-bold text-white leading-tight mb-6"
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: phase >= 2 ? 0 : 50, opacity: phase >= 4 ? 0 : phase >= 2 ? 1 : 0 }}
          transition={{ duration: 0.8, ease: "circOut" }}
        >
          Current assistants feel <span className="text-[var(--color-text-muted)] italic">transactional.</span>
        </motion.h2>

        <motion.div className="space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: phase >= 4 ? 0 : 1 }}
        >
          {['Cold.', 'Generic.', 'They don\'t remember your name.'].map((text, i) => (
            <motion.p 
              key={i}
              className="text-[2vw] text-[var(--color-text-secondary)] font-medium"
              initial={{ x: 30, opacity: 0 }}
              animate={phase >= 3 ? { x: 0, opacity: 1 } : { x: 30, opacity: 0 }}
              transition={{ duration: 0.5, delay: phase >= 3 ? i * 0.2 : 0 }}
            >
              {text}
            </motion.p>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}