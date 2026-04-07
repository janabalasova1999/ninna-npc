import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import ninnaAvatar from "@assets/IMG_6565_1775591288512.png";

export function Scene2() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 200),
      setTimeout(() => setPhase(2), 1000),
      setTimeout(() => setPhase(3), 3500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10 overflow-hidden clip-circle"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.2, filter: 'blur(10px)' }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Hero Avatar exploding in */}
      <motion.div
        className="absolute w-[60vw] h-[60vw] flex items-center justify-center z-10"
        initial={{ scale: 0, opacity: 0, rotate: -20 }}
        animate={{ scale: phase >= 1 ? 1 : 0, opacity: phase >= 1 ? 1 : 0, rotate: phase >= 1 ? 0 : -20 }}
        transition={{ type: 'spring', stiffness: 100, damping: 15, delay: 0.2 }}
      >
        {/* Glow behind Ninna */}
        <motion.div 
          className="absolute w-[40vw] h-[40vw] rounded-full bg-[var(--color-primary)] blur-[80px] opacity-60 mix-blend-screen"
          animate={{ scale: [1, 1.2, 1], opacity: [0.6, 0.8, 0.6] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
        
        <motion.img 
          src={ninnaAvatar} 
          alt="Ninna" 
          className="w-full h-full object-cover object-left rounded-[3vw] glow-pink border border-[var(--color-primary)]/30"
          style={{ clipPath: 'inset(0 50% 0 0 round 3vw 0 0 3vw)' }} // Only show left avatar roughly
          animate={{ y: [0, -15, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>

      {/* Dramatic Text */}
      <div className="absolute right-[10%] bottom-[20%] z-20 flex flex-col items-end text-right">
        <motion.h2 
          className="text-[4vw] font-display font-bold text-white leading-tight"
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: phase >= 2 ? 0 : 50, opacity: phase >= 3 ? 0 : phase >= 2 ? 1 : 0 }}
          transition={{ duration: 0.8, type: 'spring', stiffness: 150, damping: 20 }}
        >
          She looks like you.
        </motion.h2>
        
        <motion.h2 
          className="text-[6vw] font-display font-black text-[var(--color-primary)] leading-tight glow-pink uppercase tracking-tight"
          initial={{ x: 50, opacity: 0, scale: 0.9 }}
          animate={{ x: phase >= 2 ? 0 : 50, opacity: phase >= 3 ? 0 : phase >= 2 ? 1 : 0, scale: phase >= 2 ? 1 : 0.9 }}
          transition={{ duration: 0.8, delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
        >
          She IS you.
        </motion.h2>
      </div>
    </motion.div>
  );
}