import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import ninnaAvatar from "@assets/IMG_6565_1775591288512.png";

export function Scene5() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 2000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center z-10 overflow-hidden clip-circle"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2, ease: "easeOut" }}
    >
      {/* Floating Ninna */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        initial={{ opacity: 0, scale: 1.1 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      >
        <motion.div className="w-[50vw] h-[50vw] relative"
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <motion.div 
            className="absolute inset-0 rounded-full bg-[var(--color-secondary)] blur-[100px] opacity-40 mix-blend-screen"
            animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
          <img 
            src={ninnaAvatar} 
            alt="Ninna" 
            className="w-full h-full object-cover object-left rounded-full border-4 border-[var(--color-secondary)]/20 shadow-[0_0_50px_rgba(0,212,255,0.4)]"
            style={{ clipPath: 'inset(0 50% 0 0 round 50%)' }}
          />
        </motion.div>
      </motion.div>

      {/* Dramatic Text Reveal */}
      <div className="relative z-20 flex flex-col items-center justify-center mt-[35vh]">
        <motion.h1 
          className="text-[12vw] font-display font-black text-white tracking-tighter leading-none glow-blue"
          initial={{ opacity: 0, y: 50, scale: 0.9, filter: 'blur(20px)' }}
          animate={{ opacity: phase >= 1 ? 1 : 0, y: phase >= 1 ? 0 : 50, scale: phase >= 1 ? 1 : 0.9, filter: phase >= 1 ? 'blur(0px)' : 'blur(20px)' }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
        >
          NINNA
        </motion.h1>
        
        <motion.h2 
          className="text-[3vw] font-body text-[var(--color-primary)] font-bold tracking-widest uppercase mt-4 glow-pink"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: phase >= 2 ? 1 : 0, y: phase >= 2 ? 0 : 20 }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          Your NPC. <span className="text-white">Alive.</span>
        </motion.h2>
      </div>
    </motion.div>
  );
}