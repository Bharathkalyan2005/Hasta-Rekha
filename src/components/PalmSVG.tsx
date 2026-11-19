"use client";

// Animated open palm with life/head/heart/fate lines drawing themselves in gold.
export default function PalmSVG({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 460" className={className} role="img" aria-label="Open palm with destiny lines">
      <defs>
        <radialGradient id="palmGlow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#7C5CFF" stopOpacity="0.25" />
          <stop offset="60%" stopColor="#7C5CFF" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#7C5CFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5E6C4" />
          <stop offset="50%" stopColor="#D4A94F" />
          <stop offset="100%" stopColor="#B8862E" />
        </linearGradient>
        <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ambient glow */}
      <ellipse className="palm-glow" cx="200" cy="210" rx="180" ry="200" fill="url(#palmGlow)" />

      {/* palm outline */}
      <g filter="url(#softGlow)" fill="none" stroke="url(#goldGrad)" strokeWidth="2.5" strokeLinecap="round">
        {/* wrist / bottom */}
        <path d="M200 440 C 185 420, 178 400, 180 380 L 220 380 C 222 400, 215 420, 200 440 Z" opacity="0.9" />
        {/* palm body */}
        <path d="M180 380 C 160 360, 150 330, 155 300 C 158 275, 170 255, 185 245 L 215 245 C 230 255, 242 275, 245 300 C 250 330, 240 360, 220 380 Z" />
        {/* fingers */}
        <path d="M165 250 C 160 225, 158 205, 160 185 C 161 170, 168 160, 175 158" />
        <path d="M182 245 C 180 218, 180 198, 183 178 C 184 165, 190 156, 197 154" />
        <path d="M200 243 L 200 150" />
        <path d="M218 245 C 220 218, 220 198, 217 178 C 216 165, 210 156, 203 154" />
        <path d="M235 250 C 240 225, 242 205, 240 185 C 239 170, 232 160, 225 158" />
        {/* thumb */}
        <path d="M155 300 C 135 295, 118 285, 110 268 C 118 262, 130 264, 140 272" />
      </g>

      {/* destiny lines — draw themselves in */}
      <g fill="none" stroke="#D4A94F" strokeLinecap="round" filter="url(#softGlow)">
        {/* life line */}
        <path
          className="palm-line"
          pathLength={1}
          style={{ animationDelay: "0.4s", strokeWidth: 3 }}
          d="M172 350 C 165 320, 172 290, 185 268"
        />
        {/* head line */}
        <path
          className="palm-line"
          pathLength={1}
          style={{ animationDelay: "0.9s", strokeWidth: 2.5 }}
          d="M178 235 C 195 225, 215 225, 232 238"
        />
        {/* heart line */}
        <path
          className="palm-line"
          pathLength={1}
          style={{ animationDelay: "1.4s", strokeWidth: 2.5 }}
          d="M170 285 C 190 275, 215 275, 235 288"
        />
        {/* fate line */}
        <path
          className="palm-line"
          pathLength={1}
          style={{ animationDelay: "1.9s", strokeWidth: 2 }}
          d="M200 245 L 200 355"
        />
      </g>

      {/* line nodes */}
      <g fill="#F5E6C4">
        <circle className="palm-line" style={{ animationDelay: "2.2s" }} cx="172" cy="350" r="3" />
        <circle className="palm-line" style={{ animationDelay: "2.3s" }} cx="185" cy="268" r="3" />
        <circle className="palm-line" style={{ animationDelay: "2.4s" }} cx="200" cy="355" r="3.5" />
      </g>
    </svg>
  );
}
