import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function Scene1() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 400),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => setPhase(3), 3200),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
      transition={{ duration: 0.8 }}
    >
      <div className="relative w-full h-full flex flex-col items-center justify-center px-12">
        
        {/* Abstract "broken connection" elements */}
        <motion.div 
          className="absolute h-[1px] bg-[var(--color-text-secondary)] opacity-30"
          initial={{ width: 0, left: '20%', top: '35%' }}
          animate={{ width: phase >= 1 ? '60%' : 0 }}
          transition={{ duration: 1.5, ease: "circOut" }}
        />
        
        <motion.div 
          className="absolute h-[1px] bg-[var(--color-error)] opacity-50"
          initial={{ width: 0, right: '15%', top: '65%' }}
          animate={{ width: phase >= 1 ? '40%' : 0 }}
          transition={{ duration: 1.2, delay: 0.2, ease: "circOut" }}
        />

        <motion.h1 
          className="text-[6vw] font-[var(--font-display)] font-bold text-white tracking-tight leading-[1.1] text-center max-w-[80%]"
          initial={{ y: 30, opacity: 0, filter: 'blur(10px)' }}
          animate={{ 
            y: phase >= 3 ? -30 : 0, 
            opacity: phase >= 3 ? 0 : 1, 
            filter: phase >= 3 ? 'blur(10px)' : 'blur(0px)' 
          }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.span className="block text-[var(--color-text-secondary)] text-[2.5vw] font-medium tracking-widest uppercase mb-4">
            The Problem
          </motion.span>
          Digital companionship is broken.
        </motion.h1>

        <motion.p 
          className="text-[2.2vw] text-[var(--color-text-muted)] font-[var(--font-body)] text-center max-w-[60%] mt-8"
          initial={{ y: 20, opacity: 0 }}
          animate={{ 
            y: phase >= 2 ? 0 : 20, 
            opacity: phase >= 3 ? 0 : phase >= 2 ? 1 : 0 
          }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          We talk to apps that have <span className="text-[var(--color-error)]">no memory of us.</span><br/>
          No mood. No soul.
        </motion.p>
      </div>
    </motion.div>
  );
}