import { motion, AnimatePresence } from 'framer-motion';
import { useVideoPlayer } from '@/lib/video';
import { Scene1 } from './video_scenes/Scene1';
import { Scene2 } from './video_scenes/Scene2';
import { Scene3 } from './video_scenes/Scene3';
import { Scene4 } from './video_scenes/Scene4';
import { Scene5 } from './video_scenes/Scene5';

const SCENE_DURATIONS = { 
  hook: 3000, 
  yourNpc: 4500, 
  sheLives: 4000, 
  theEngine: 3500, 
  close: 4000 
};

const bgColors = [
  '#05050A',
  '#110515',
  '#0A111F',
  '#05050A',
  '#150511'
];

export default function VideoTemplate() {
  const { currentScene } = useVideoPlayer({ durations: SCENE_DURATIONS });

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black font-body">
      {/* Background Video (Cinematic Atmospheric Loop) */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-screen"
        src={`${import.meta.env.BASE_URL}videos/neon-atmosphere.mp4`}
      />

      {/* Persistent Background Color morphing */}
      <motion.div 
        className="absolute inset-0 mix-blend-multiply opacity-80"
        animate={{ backgroundColor: bgColors[currentScene] }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
      />
      
      {/* Persistent Ambient Glows */}
      <motion.div className="absolute w-[80vw] h-[80vw] rounded-full blur-[100px] opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, var(--color-primary), transparent)' }}
        animate={{ 
          x: ['-20%', '40%', '-10%'], 
          y: ['-20%', '30%', '-10%'],
          scale: [1, 1.2, 1] 
        }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }} 
      />
      
      <motion.div className="absolute w-[60vw] h-[60vw] rounded-full blur-[100px] opacity-20 right-0 bottom-0 pointer-events-none"
        style={{ background: 'radial-gradient(circle, var(--color-secondary), transparent)' }}
        animate={{ 
          x: ['10%', '-30%', '5%'], 
          y: ['10%', '-40%', '20%'],
          scale: [1, 1.5, 0.8]
        }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} 
      />

      <AnimatePresence mode="popLayout">
        {currentScene === 0 && <Scene1 key="hook" />}
        {currentScene === 1 && <Scene2 key="yourNpc" />}
        {currentScene === 2 && <Scene3 key="sheLives" />}
        {currentScene === 3 && <Scene4 key="theEngine" />}
        {currentScene === 4 && <Scene5 key="close" />}
      </AnimatePresence>
    </div>
  );
}
