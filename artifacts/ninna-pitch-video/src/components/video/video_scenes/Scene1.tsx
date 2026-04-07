import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function Scene1() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => setPhase(3), 2500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  // Grid of dead avatars
  const avatars = Array.from({ length: 48 }).map((_, i) => ({
    id: i,
    delay: Math.random() * 0.5,
  }));

  // The one that lights up
  const heroAvatarIndex = 27; // somewhat centered

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10 overflow-hidden clip-polygon bg-black/40 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.5, filter: 'blur(20px)' }}
      transition={{ duration: 0.8, ease: "easeIn" }}
    >
      {/* Background Grid */}
      <div className="absolute inset-0 grid grid-cols-8 grid-rows-6 gap-4 p-8 opacity-40">
        {avatars.map((a, i) => (
          <motion.div
            key={a.id}
            className={`w-full h-full rounded-lg ${i === heroAvatarIndex && phase >= 2 ? 'bg-[var(--color-primary)] glow-pink shadow-[0_0_30px_#FF6B9D]' : 'bg-white/5'}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: phase >= 1 ? (i === heroAvatarIndex && phase >= 2 ? 1 : 0.3) : 0, 
              scale: phase >= 1 ? (i === heroAvatarIndex && phase >= 2 ? 1.2 : 1) : 0.8
            }}
            transition={{ duration: i === heroAvatarIndex ? 0.4 : 0.8, delay: a.delay }}
          />
        ))}
      </div>

      <div className="relative z-20 flex flex-col items-center justify-center text-center">
        <motion.h1 
          className="text-[6vw] font-display font-bold text-white uppercase tracking-tighter leading-none"
          initial={{ y: 20, opacity: 0, filter: 'blur(10px)' }}
          animate={{ y: phase >= 1 ? 0 : 20, opacity: phase >= 3 ? 0 : phase >= 1 ? 1 : 0, filter: phase >= 1 ? 'blur(0px)' : 'blur(10px)' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          Millions of profiles.
        </motion.h1>
        
        <motion.p 
          className="text-[3vw] font-display font-bold mt-4"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: phase >= 3 ? 0 : phase >= 2 ? 1 : 0, scale: phase >= 2 ? 1 : 0.9, color: phase >= 2 ? 'var(--color-primary)' : '#fff' }}
          transition={{ duration: 0.5, type: 'spring', stiffness: 200, damping: 15 }}
        >
          <span className="glow-pink">None of them alive.</span>
        </motion.p>
      </div>
    </motion.div>
  );
}