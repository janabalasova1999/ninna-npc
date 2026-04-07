import { useEffect, useRef, useState } from "react";
import ninnaPng from "@assets/IMG_6566_1775592473992.jpeg";

type Mood = "happy" | "playful" | "sad" | "thoughtful" | "excited" | "curious";

interface NinnaAvatarProps {
  mood: Mood;
  isReacting?: boolean;
}

const MOOD_COLOR: Record<Mood, string> = {
  happy:      "#f472b6",
  playful:    "#a855f7",
  sad:        "#818cf8",
  thoughtful: "#6366f1",
  excited:    "#f97316",
  curious:    "#34d399",
};

const MOOD_ANIMATION: Record<Mood, string> = {
  happy:      "ninna-float 3s ease-in-out infinite",
  playful:    "ninna-bounce 0.8s ease-in-out infinite alternate",
  sad:        "ninna-droop 4s ease-in-out infinite",
  thoughtful: "ninna-sway 5s ease-in-out infinite",
  excited:    "ninna-shake 0.45s ease-in-out infinite alternate",
  curious:    "ninna-tilt 3s ease-in-out infinite",
};

export default function NinnaAvatar({ mood, isReacting }: NinnaAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [reactKey, setReactKey] = useState(0);
  const color = MOOD_COLOR[mood];

  // Remove white background from the image using Canvas
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = data.data;
      // Replace light/white pixels with transparent
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const brightness = (r + g + b) / 3;
        const isSaturated = Math.max(r, g, b) - Math.min(r, g, b) > 25;
        // White/very light gray (not saturated) → transparent
        if (brightness > 210 && !isSaturated) {
          d[i + 3] = 0;
        } else if (brightness > 180 && !isSaturated) {
          // Semi-transparent for edge pixels
          d[i + 3] = Math.round(((255 - brightness) / 75) * 255);
        }
      }
      ctx.putImageData(data, 0, 0);
      setImgSrc(canvas.toDataURL("image/png"));
    };
    img.src = ninnaPng;
  }, []);

  useEffect(() => {
    if (isReacting) setReactKey(k => k + 1);
  }, [isReacting]);

  return (
    <>
      <style>{`
        @keyframes ninna-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-18px); }
        }
        @keyframes ninna-bounce {
          0% { transform: translateY(0px) rotate(-2deg); }
          100% { transform: translateY(-14px) rotate(2deg); }
        }
        @keyframes ninna-droop {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(8px) rotate(-1deg); }
        }
        @keyframes ninna-sway {
          0%, 100% { transform: rotate(-2deg) translateY(0); }
          50% { transform: rotate(2deg) translateY(-8px); }
        }
        @keyframes ninna-shake {
          0% { transform: translateY(-10px) rotate(-1deg) scale(1.02); }
          100% { transform: translateY(-18px) rotate(1deg) scale(1.05); }
        }
        @keyframes ninna-tilt {
          0%, 100% { transform: rotate(-3deg) translateY(0); }
          50% { transform: rotate(3deg) translateY(-12px); }
        }
        @keyframes ninna-react-pop {
          0%   { transform: scale(1); }
          35%  { transform: scale(1.12); }
          65%  { transform: scale(0.96); }
          100% { transform: scale(1); }
        }
        .ninna-react-anim {
          animation: ninna-react-pop 0.5s ease forwards !important;
        }
      `}</style>

      <div className="relative w-full h-full flex items-center justify-center">
        {/* Ambient glow behind */}
        <div
          className="absolute w-72 h-72 rounded-full blur-3xl transition-all duration-1000"
          style={{ background: color, opacity: 0.18 }}
        />

        {/* Animated wrapper */}
        <div
          key={reactKey}
          className={isReacting ? "ninna-react-anim" : ""}
          style={{
            animation: isReacting ? undefined : MOOD_ANIMATION[mood],
            willChange: "transform",
            position: "relative",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            filter: `drop-shadow(0 0 24px ${color}99) drop-shadow(0 0 60px ${color}44)`,
            transition: "filter 1s ease",
          }}
        >
          {imgSrc ? (
            <img
              src={imgSrc}
              alt="Ninna"
              data-testid="img-ninna-avatar"
              style={{
                height: "400px",
                width: "auto",
                objectFit: "contain",
                userSelect: "none",
                pointerEvents: "none",
                display: "block",
              }}
            />
          ) : (
            // Loading placeholder
            <div
              style={{
                height: "400px",
                width: "200px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                className="rounded-full animate-pulse"
                style={{ width: 80, height: 80, background: color, opacity: 0.4 }}
              />
            </div>
          )}
        </div>

        {/* Ground glow */}
        <div
          className="absolute bottom-2 left-1/2 -translate-x-1/2 transition-all duration-1000"
          style={{
            width: "140px",
            height: "22px",
            borderRadius: "50%",
            background: color,
            filter: "blur(18px)",
            opacity: 0.5,
          }}
        />
      </div>
    </>
  );
}
