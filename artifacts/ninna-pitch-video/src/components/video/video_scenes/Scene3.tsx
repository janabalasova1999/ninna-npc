import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import ninnaAvatar from "@assets/IMG_6565_1775591288512.png";

export function Scene3() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 100),
      setTimeout(() => setPhase(2), 600),
      setTimeout(() => setPhase(3), 1200),
      setTimeout(() => setPhase(4), 1800),
      setTimeout(() => setPhase(5), 3200),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: '-20vw' }}
      transition={{ duration: 0.8 }}
    >
      {/* Centered Ninna */}
      <motion.div
        className="absolute w-[45vw] h-[45vw] flex items-center justify-center z-10"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        <motion.img 
          src={ninnaAvatar} 
          alt="Ninna" 
          className="w-full h-full object-cover object-left rounded-full glow-blue border-2 border-[var(--color-secondary)]/50"
          style={{ clipPath: 'inset(0 50% 0 0 round 50%)' }} // Show left half as a circle roughly
          animate={{ y: [0, -10, 0], scale: [1, 1.02, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>

      {/* Floating Orbs */}
      <motion.div 
        className="absolute left-[15%] top-[30%] z-20 flex flex-col items-center"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: phase >= 2 ? 1 : 0, opacity: phase >= 5 ? 0 : phase >= 2 ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      >
        <motion.div 
          className="w-24 h-24 rounded-full bg-[var(--color-primary)] mix-blend-screen blur-md flex items-center justify-center"
          animate={{ y: [0, -20, 0], rotate: [0, 10, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-white font-display font-bold text-xl drop-shadow-md">MOOD</div>
      </motion.div>

      <motion.div 
        className="absolute right-[15%] top-[25%] z-20 flex flex-col items-center"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: phase >= 3 ? 1 : 0, opacity: phase >= 5 ? 0 : phase >= 3 ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      >
        <motion.div 
          className="w-32 h-32 rounded-full bg-[var(--color-secondary)] mix-blend-screen blur-md flex items-center justify-center"
          animate={{ y: [0, 20, 0], rotate: [0, -15, 15, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-[var(--color-bg-dark)] font-display font-bold text-2xl drop-shadow-md">MEMORY</div>
      </motion.div>

      <motion.div 
        className="absolute left-[25%] bottom-[20%] z-20 flex flex-col items-center"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: phase >= 4 ? 1 : 0, opacity: phase >= 5 ? 0 : phase >= 4 ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      >
        <motion.div 
          className="w-20 h-20 rounded-full bg-[#E22BFF] mix-blend-screen blur-md flex items-center justify-center"
          animate={{ x: [0, -20, 0], y: [0, -10, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-white font-display font-bold text-lg drop-shadow-md">ENERGY</div>
      </motion.div>

      {/* Foreground Text */}
      <div className="absolute bottom-[10%] w-full text-center z-30">
        <motion.h2 
          className="text-[4vw] font-display font-bold text-white tracking-wide"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: phase >= 1 ? 0 : 30, opacity: phase >= 5 ? 0 : phase >= 1 ? 1 : 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          She's not static. <span className="text-[var(--color-secondary)] glow-blue">She's alive.</span>
        </motion.h2>
      </div>
    </motion.div>
  );
}