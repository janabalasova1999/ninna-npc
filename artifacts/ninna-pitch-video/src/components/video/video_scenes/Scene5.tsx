import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function Scene5() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1800),
      setTimeout(() => setPhase(3), 3500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10 overflow-hidden"
      initial={{ opacity: 0, scale: 1.1 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1, ease: "easeOut" }}
    >
      <div className="flex flex-col items-center text-center px-[10%]">
        
        <motion.div
          className="text-[4vw] font-[var(--font-display)] font-semibold text-[var(--color-text-secondary)] mb-6"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: phase >= 1 ? 0 : 20, opacity: phase >= 1 ? 1 : 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          The future of AI is personal.
        </motion.div>
        
        <motion.div
          className="text-[2.5vw] font-[var(--font-body)] text-[var(--color-text-muted)] mb-12 flex gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: phase >= 2 ? 1 : 0 }}
        >
          <span>Not a tool.</span>
          <span className="text-white italic">A presence.</span>
        </motion.div>

        <motion.h1
          className="text-[12vw] font-[var(--font-display)] font-black text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-success)] leading-none tracking-tighter"
          initial={{ scale: 0.8, opacity: 0, filter: 'blur(20px)' }}
          animate={{ scale: phase >= 2 ? 1 : 0.8, opacity: phase >= 2 ? 1 : 0, filter: phase >= 2 ? 'blur(0px)' : 'blur(20px)' }}
          transition={{ type: 'spring', stiffness: 100, damping: 25, delay: 0.2 }}
        >
          Ninna
        </motion.h1>

        {/* Abstract glowing core at the end */}
        <motion.div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30vw] h-[30vw] rounded-full bg-[var(--color-accent)] mix-blend-screen pointer-events-none -z-10"
          initial={{ opacity: 0, scale: 0, filter: 'blur(100px)' }}
          animate={{ opacity: phase >= 2 ? 0.3 : 0, scale: phase >= 2 ? 1 : 0 }}
          transition={{ duration: 2, ease: "easeOut" }}
        />
        
      </div>
    </motion.div>
  );
}