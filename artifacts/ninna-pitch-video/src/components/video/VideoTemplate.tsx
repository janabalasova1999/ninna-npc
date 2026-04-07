import { AnimatePresence, motion } from 'framer-motion';
import { useVideoPlayer } from '@/lib/video';
import { Scene1 } from './video_scenes/Scene1';
import { Scene2 } from './video_scenes/Scene2';
import { Scene3 } from './video_scenes/Scene3';
import { Scene4 } from './video_scenes/Scene4';
import { Scene5 } from './video_scenes/Scene5';

const SCENE_DURATIONS = {
  problem: 4000,
  statusQuo: 4000,
  meetNinna: 5000,
  tech: 5000,
  vision: 4500
};

const bgColors = [
  'radial-gradient(circle at 50% 50%, #1A0B2E, #0A0410)',
  'radial-gradient(circle at 20% 80%, #220F3A, #0A0410)',
  'radial-gradient(circle at 80% 20%, #E22BFF33, #0A0410)',
  'radial-gradient(circle at 50% 50%, #00E6FF22, #0A0410)',
  'radial-gradient(circle at 50% 50%, #E22BFF44, #1A0B2E)',
];

export default function VideoTemplate() {
  const { currentScene } = useVideoPlayer({
    durations: SCENE_DURATIONS,
  });

  return (
    <div className="w-full h-screen overflow-hidden relative bg-[var(--color-bg-dark)]">
      {/* Persistent Background Layer */}
      <motion.div
        className="absolute inset-0 z-0"
        animate={{ background: bgColors[currentScene] }}
        transition={{ duration: 1.5, ease: 'easeInOut' }}
      />
      
      {/* Drifting gradient orbs */}
      <motion.div
        className="absolute w-[60vw] h-[60vw] rounded-full blur-[100px] z-0 opacity-40 mix-blend-screen pointer-events-none"
        animate={{
          background: currentScene >= 2 ? 'radial-gradient(circle, var(--color-accent), transparent)' : 'radial-gradient(circle, var(--color-secondary), transparent)',
          x: ['-20%', '40%', '-10%', '30%', '50%'][currentScene],
          y: ['-20%', '10%', '50%', '-30%', '20%'][currentScene],
          scale: [1, 1.2, 0.8, 1.5, 1][currentScene],
        }}
        transition={{ duration: 2, ease: [0.25, 1, 0.5, 1] }}
      />
      
      <motion.div
        className="absolute w-[50vw] h-[50vw] rounded-full blur-[80px] z-0 opacity-30 mix-blend-screen pointer-events-none"
        animate={{
          background: currentScene >= 3 ? 'radial-gradient(circle, var(--color-success), transparent)' : 'radial-gradient(circle, var(--color-text-muted), transparent)',
          x: ['60%', '-10%', '50%', '10%', '-20%'][currentScene],
          y: ['60%', '40%', '-20%', '60%', '10%'][currentScene],
          scale: [0.8, 1.5, 1, 1.2, 0.9][currentScene],
        }}
        transition={{ duration: 2.5, ease: [0.25, 1, 0.5, 1] }}
      />

      {/* Grid pattern overlay */}
      <div 
        className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(rgba(255, 255, 255, 1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 1) 1px, transparent 1px)',
          backgroundSize: '4vw 4vw',
          backgroundPosition: 'center center'
        }}
      />

      <AnimatePresence mode="popLayout">
        {currentScene === 0 && <Scene1 key="scene1" />}
        {currentScene === 1 && <Scene2 key="scene2" />}
        {currentScene === 2 && <Scene3 key="scene3" />}
        {currentScene === 3 && <Scene4 key="scene4" />}
        {currentScene === 4 && <Scene5 key="scene5" />}
      </AnimatePresence>
    </div>
  );
}