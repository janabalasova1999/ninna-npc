import { useEffect, useState } from "react";

type Mood = "happy" | "playful" | "sad" | "thoughtful" | "excited" | "curious";

interface NinnaAvatarProps {
  mood: Mood;
  isReacting?: boolean;
}

const MOOD_COLORS: Record<Mood, { primary: string; secondary: string; glow: string }> = {
  happy:      { primary: "#f472b6", secondary: "#e879f9", glow: "rgba(244,114,182,0.4)" },
  playful:    { primary: "#a855f7", secondary: "#f472b6", glow: "rgba(168,85,247,0.5)" },
  sad:        { primary: "#818cf8", secondary: "#60a5fa", glow: "rgba(129,140,248,0.3)" },
  thoughtful: { primary: "#818cf8", secondary: "#6366f1", glow: "rgba(99,102,241,0.35)" },
  excited:    { primary: "#f97316", secondary: "#f472b6", glow: "rgba(249,115,22,0.45)" },
  curious:    { primary: "#34d399", secondary: "#60a5fa", glow: "rgba(52,211,153,0.4)" },
};

// Eye shapes per mood
const EYES: Record<Mood, { cy: number; rx: number; ry: number; special?: string }> = {
  happy:      { cy: 0, rx: 7, ry: 8 },
  playful:    { cy: 0, rx: 8, ry: 9, special: "wink" },
  sad:        { cy: 2, rx: 7, ry: 6 },
  thoughtful: { cy: 0, rx: 7, ry: 5 },
  excited:    { cy: 0, rx: 9, ry: 11 },
  curious:    { cy: 0, rx: 8, ry: 10 },
};

// Mouth shapes per mood
const MOUTHS: Record<Mood, string> = {
  happy:      "M -18 0 Q 0 16 18 0",
  playful:    "M -18 0 Q 0 20 18 0",
  sad:        "M -16 8 Q 0 -6 16 8",
  thoughtful: "M -14 2 Q 0 2 14 2",
  excited:    "M -18 -2 Q 0 22 18 -2",
  curious:    "M -10 2 Q 0 12 10 2",
};

// Eyebrow angles per mood
const EYEBROWS: Record<Mood, { leftRot: number; rightRot: number; y: number }> = {
  happy:      { leftRot: -5,  rightRot: 5,   y: -62 },
  playful:    { leftRot: -8,  rightRot: 12,  y: -62 },
  sad:        { leftRot: 10,  rightRot: -10, y: -58 },
  thoughtful: { leftRot: 0,   rightRot: 0,   y: -65 },
  excited:    { leftRot: -12, rightRot: 12,  y: -65 },
  curious:    { leftRot: -15, rightRot: 3,   y: -63 },
};

export default function NinnaAvatar({ mood, isReacting }: NinnaAvatarProps) {
  const colors = MOOD_COLORS[mood];
  const eye = EYES[mood];
  const mouth = MOUTHS[mood];
  const brow = EYEBROWS[mood];

  const [blink, setBlink] = useState(false);
  const [bounce, setBounce] = useState(false);

  // Blinking
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
    }, 3000 + Math.random() * 2000);
    return () => clearInterval(blinkInterval);
  }, []);

  // React to interaction
  useEffect(() => {
    if (isReacting) {
      setBounce(true);
      setTimeout(() => setBounce(false), 600);
    }
  }, [isReacting]);

  const eyeRy = blink ? 1 : eye.ry;

  return (
    <div
      className="relative w-full h-full flex items-center justify-center"
      style={{
        filter: `drop-shadow(0 0 40px ${colors.glow}) drop-shadow(0 0 80px ${colors.glow})`,
        transition: "filter 1s ease",
      }}
    >
      <svg
        viewBox="-120 -160 240 320"
        className={`w-full h-full select-none transition-all duration-700 ${
          bounce ? "scale-110" : "scale-100"
        }`}
        style={{ maxHeight: "420px" }}
      >
        {/* === BODY === */}
        {/* Torso */}
        <ellipse cx="0" cy="130" rx="52" ry="70" fill={colors.secondary} opacity="0.9" />
        {/* Neck */}
        <rect x="-14" y="42" width="28" height="30" rx="8" fill="#FDDAC5" />
        {/* Shoulders */}
        <ellipse cx="-58" cy="90" rx="28" ry="18" fill={colors.secondary} opacity="0.9" />
        <ellipse cx="58" cy="90" rx="28" ry="18" fill={colors.secondary} opacity="0.9" />
        {/* Arms */}
        <path d="M -55 90 Q -90 130 -75 170" stroke={colors.secondary} strokeWidth="22" strokeLinecap="round" fill="none" opacity="0.85" />
        <path d="M 55 90 Q 90 130 75 170" stroke={colors.secondary} strokeWidth="22" strokeLinecap="round" fill="none" opacity="0.85" />
        {/* Hands */}
        <ellipse cx="-75" cy="174" rx="14" ry="12" fill="#FDDAC5" />
        <ellipse cx="75" cy="174" rx="14" ry="12" fill="#FDDAC5" />

        {/* === HAIR === */}
        {/* Back hair */}
        <ellipse cx="0" cy="-50" rx="68" ry="90" fill="#C084FC" opacity="0.7" />
        {/* Hair strands */}
        <path d="M -65 -20 Q -100 40 -85 100" stroke="#A855F7" strokeWidth="18" strokeLinecap="round" fill="none" opacity="0.8" />
        <path d="M 65 -20 Q 100 40 85 100" stroke="#A855F7" strokeWidth="18" strokeLinecap="round" fill="none" opacity="0.8" />
        <path d="M 0 -130 Q 30 -90 25 -50" stroke="#E879F9" strokeWidth="12" strokeLinecap="round" fill="none" opacity="0.7" />

        {/* === HEAD === */}
        <ellipse cx="0" cy="-30" rx="62" ry="72" fill="#FDDAC5" />

        {/* === FACE === */}
        {/* Cheeks */}
        <ellipse cx="-36" cy="-8" rx="16" ry="10" fill={colors.primary} opacity="0.25" />
        <ellipse cx="36" cy="-8" rx="16" ry="10" fill={colors.primary} opacity="0.25" />

        {/* Eyebrows */}
        <g style={{ transition: "transform 0.5s ease" }}>
          <line
            x1="-42" y1={brow.y} x2="-18" y2={brow.y - (brow.leftRot * 0.5)}
            stroke="#7C3AED" strokeWidth="4" strokeLinecap="round"
          />
          <line
            x1="18" y1={brow.y - (brow.rightRot * 0.5)} x2="42" y2={brow.y}
            stroke="#7C3AED" strokeWidth="4" strokeLinecap="round"
          />
        </g>

        {/* Eyes */}
        <g style={{ transition: "all 0.3s ease" }}>
          {/* Left eye white */}
          <ellipse cx="-28" cy="-38" rx="14" ry={eyeRy + 2} fill="white" />
          {/* Right eye white */}
          {eye.special === "wink"
            ? <path d="M 14 -40 Q 28 -32 42 -40" stroke="#7C3AED" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            : <ellipse cx="28" cy="-38" rx="14" ry={eyeRy + 2} fill="white" />
          }
          {/* Left iris */}
          <ellipse cx="-28" cy={-38 + eye.cy} rx={eye.rx - 2} ry={eyeRy} fill={colors.primary} style={{ transition: "fill 1s" }} />
          {/* Right iris */}
          {eye.special !== "wink" &&
            <ellipse cx="28" cy={-38 + eye.cy} rx={eye.rx - 2} ry={eyeRy} fill={colors.primary} style={{ transition: "fill 1s" }} />
          }
          {/* Left pupil */}
          <ellipse cx="-27" cy={-38 + eye.cy} rx="4" ry={Math.max(1, eyeRy - 2)} fill="#1a0033" />
          {/* Right pupil */}
          {eye.special !== "wink" &&
            <ellipse cx="29" cy={-38 + eye.cy} rx="4" ry={Math.max(1, eyeRy - 2)} fill="#1a0033" />
          }
          {/* Eye shine left */}
          <ellipse cx="-23" cy={-42 + eye.cy} rx="3" ry="3" fill="white" opacity="0.8" />
          {/* Eye shine right */}
          {eye.special !== "wink" &&
            <ellipse cx="33" cy={-42 + eye.cy} rx="3" ry="3" fill="white" opacity="0.8" />
          }
        </g>

        {/* Nose */}
        <path d="M 0 -22 Q 5 -10 0 -8 Q -5 -10 0 -22" fill={colors.primary} opacity="0.3" />

        {/* Mouth */}
        <g transform="translate(0, -10)" style={{ transition: "all 0.5s ease" }}>
          <path d={mouth} stroke="#7C3AED" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          {(mood === "happy" || mood === "excited" || mood === "playful") && (
            <path d={mouth} stroke="none" fill={colors.primary} opacity="0.2" />
          )}
        </g>

        {/* Floating sparkles */}
        {(mood === "excited" || mood === "happy" || mood === "playful") && (
          <>
            <circle cx="-90" cy="-80" r="5" fill={colors.primary} opacity="0.7">
              <animate attributeName="cy" values="-80;-95;-80" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.7;1;0.7" dur="2s" repeatCount="indefinite" />
            </circle>
            <circle cx="90" cy="-60" r="4" fill={colors.secondary} opacity="0.6">
              <animate attributeName="cy" values="-60;-75;-60" dur="2.5s" repeatCount="indefinite" />
            </circle>
            <circle cx="75" cy="-110" r="3" fill={colors.primary} opacity="0.5">
              <animate attributeName="cy" values="-110;-125;-110" dur="1.8s" repeatCount="indefinite" />
            </circle>
          </>
        )}

        {/* Sad tears */}
        {mood === "sad" && (
          <>
            <ellipse cx="-22" cy="-20" rx="3" ry="5" fill="#60a5fa" opacity="0.7">
              <animate attributeName="cy" values="-20;-5;-20" dur="2s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx="28" cy="-18" rx="3" ry="5" fill="#60a5fa" opacity="0.5">
              <animate attributeName="cy" values="-18;-3;-18" dur="2.5s" repeatCount="indefinite" />
            </ellipse>
          </>
        )}

        {/* Curious question mark */}
        {mood === "curious" && (
          <text x="80" y="-90" fontSize="32" fill={colors.primary} opacity="0.8" fontFamily="serif">
            ?
            <animate attributeName="opacity" values="0.8;1;0.8" dur="1.5s" repeatCount="indefinite" />
          </text>
        )}
      </svg>
    </div>
  );
}
