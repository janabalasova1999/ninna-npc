import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function Scene4() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 200),
      setTimeout(() => setPhase(2), 800),
      setTimeout(() => setPhase(3), 1600),
      setTimeout(() => setPhase(4), 2200),
      setTimeout(() => setPhase(5), 4200),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  const stats = [
    { label: 'Current Mood', value: 'Playful', color: 'var(--color-accent)' },
    { label: 'Energy Level', value: '87%', color: 'var(--color-success)' },
    { label: 'Relationship', value: 'Level 4', color: 'var(--color-warning)' },
  ];

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(10px)' }}
      transition={{ duration: 0.8 }}
    >
      <div className="w-full flex flex-col items-center">
        
        <motion.h2 
          className="text-[4vw] font-[var(--font-display)] font-bold text-white text-center mb-16"
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: phase >= 1 ? 0 : -30, opacity: phase >= 5 ? 0 : phase >= 1 ? 1 : 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Powered by a living <span className="text-[var(--color-success)]">state engine</span>.
        </motion.h2>

        <div className="flex justify-center gap-12 w-full px-12">
          {stats.map((stat, i) => (
            <motion.div 
              key={stat.label}
              className="w-[20vw] bg-[var(--color-bg-muted)] border border-white/10 rounded-2xl p-8 relative overflow-hidden"
              initial={{ y: 50, opacity: 0, scale: 0.9 }}
              animate={phase >= 2 ? { 
                y: phase >= 5 ? -50 : 0, 
                opacity: phase >= 5 ? 0 : 1, 
                scale: 1 
              } : { y: 50, opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20, delay: phase >= 2 ? i * 0.15 : 0 }}
            >
              {/* Inner glow */}
              <div 
                className="absolute top-0 right-0 w-32 h-32 blur-3xl opacity-20 rounded-full"
                style={{ backgroundColor: stat.color }}
              />
              
              <div className="text-[1.2vw] text-[var(--color-text-secondary)] font-medium mb-4 uppercase tracking-wider">
                {stat.label}
              </div>
              <div className="text-[3.5vw] font-[var(--font-display)] font-bold text-white">
                {stat.value}
              </div>
              
              {/* Animated progress bar mock */}
              <motion.div 
                className="h-2 w-full bg-white/10 rounded-full mt-6 overflow-hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <motion.div 
                  className="h-full rounded-full"
                  style={{ backgroundColor: stat.color }}
                  initial={{ width: '0%' }}
                  animate={phase >= 3 ? { width: i === 0 ? '70%' : i === 1 ? '87%' : '60%' } : { width: '0%' }}
                  transition={{ duration: 1.5, ease: "easeOut", delay: phase >= 3 ? i * 0.2 : 0 }}
                />
              </motion.div>
            </motion.div>
          ))}
        </div>

        <motion.p
          className="text-[2vw] text-[var(--color-text-muted)] font-[var(--font-body)] text-center mt-16 max-w-[60%]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: phase >= 5 ? 0 : phase >= 4 ? 1 : 0, y: phase >= 4 ? 0 : 20 }}
          transition={{ duration: 0.8 }}
        >
          Every conversation shapes her. A dynamic AI persona that gets closer the more you connect.
        </motion.p>

      </div>
    </motion.div>
  );
}