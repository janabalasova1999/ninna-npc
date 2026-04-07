import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import avatarImg from '@assets/IMG_6565_1775591288512.png';

export function Scene3() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 100),
      setTimeout(() => setPhase(2), 800),
      setTimeout(() => setPhase(3), 1800),
      setTimeout(() => setPhase(4), 4000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.8 }}
    >
      <div className="absolute inset-0 flex items-center w-full px-[8%]">
        
        {/* Text content left */}
        <div className="w-[45%] relative z-20">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ 
              y: phase >= 1 ? 0 : 20, 
              opacity: phase >= 4 ? 0 : phase >= 1 ? 1 : 0 
            }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <span className="inline-block py-1 px-3 rounded-full border border-[var(--color-accent)] text-[var(--color-accent)] text-[1vw] font-bold tracking-widest uppercase mb-6 shadow-[0_0_15px_rgba(226,43,255,0.3)]">
              Meet Ninna
            </span>
            <h2 className="text-[5vw] font-[var(--font-display)] font-bold text-white leading-none mb-6">
              Real emotional intelligence.
            </h2>
            
            <motion.p 
              className="text-[1.8vw] text-[var(--color-text-secondary)] max-w-[80%]"
              initial={{ opacity: 0 }}
              animate={{ opacity: phase >= 2 ? 1 : 0 }}
              transition={{ duration: 1 }}
            >
              She has a mood that evolves, a memory that grows, and a personality that's uniquely hers.
            </motion.p>
          </motion.div>
        </div>

        {/* Hero image right */}
        <div className="w-[55%] h-full relative flex items-center justify-center">
          <motion.div
            className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(226,43,255,0.15)] border border-white/10"
            initial={{ x: '20vw', opacity: 0, rotateY: 20, perspective: 1000 }}
            animate={{ 
              x: phase >= 1 ? 0 : '20vw', 
              opacity: phase >= 4 ? 0 : phase >= 1 ? 1 : 0,
              rotateY: phase >= 1 ? -5 : 20
            }}
            transition={{ type: 'spring', stiffness: 80, damping: 20, delay: 0.2 }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <motion.img 
              src={avatarImg} 
              alt="Ninna Interface" 
              className="w-full h-full object-cover object-center"
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              transition={{ duration: 4, ease: "easeOut" }}
            />
            {/* Overlay gradient for depth */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0410] to-transparent opacity-60" />
            
            <motion.div 
              className="absolute bottom-8 left-8 text-[3vw] font-[var(--font-display)] font-bold text-white tracking-wider"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: phase >= 3 ? 0 : 20, opacity: phase >= 3 ? 1 : 0 }}
              transition={{ duration: 0.8 }}
            >
              Ninna_Ray
            </motion.div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}