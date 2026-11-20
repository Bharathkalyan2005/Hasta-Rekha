"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

type Spark = {
  id: number;
  left: number;
  top: number;
  size: number;
  delay: number;
  duration: number;
};

export default function HeroVisual() {
  const reduce = useReducedMotion();
  const [sparks, setSparks] = useState<Spark[]>([]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });

  const shiftX = useTransform(sx, [-1, 1], [-10, 10]);
  const shiftY = useTransform(sy, [-1, 1], [-8, 8]);
  const scale = useTransform(sx, [-1, 1], [1, 1.04]);
  const sparkX = useTransform(sx, [-1, 1], [16, -16]); // opposite = depth

  // Sparks are created after mount to avoid hydration mismatch
  useEffect(() => {
    if (reduce) return;
    const count = window.matchMedia("(max-width: 768px)").matches ? 12 : 24;
    setSparks(
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: 15 + Math.random() * 80,
        size: 2 + Math.random() * 3,
        delay: Math.random() * 6,
        duration: 5 + Math.random() * 5,
      }))
    );
  }, [reduce]);

  // Mouse parallax on desktop only
  useEffect(() => {
    if (reduce) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, mx, my]);

  return (
    <div className="relative mx-auto aspect-[4/5] w-[80vw] max-w-[520px]">
      {/* Soft glow behind the arch */}
      <motion.div
        aria-hidden
        className="absolute inset-[6%] rounded-t-full blur-2xl"
        style={{
          background:
            "radial-gradient(circle, rgba(242,154,31,0.22) 0%, rgba(42,27,92,0.28) 55%, transparent 75%)",
        }}
        animate={reduce ? undefined : { opacity: [0.5, 0.85, 0.5], scale: [1, 1.05, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Temple-arch frame around the hand */}
      <div className="absolute inset-0 overflow-hidden rounded-t-full border-2 border-saffron bg-indigo shadow-[0_0_60px_rgba(242,154,31,0.25)]">
        {/* thin inner cream border */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-2 rounded-t-full border border-ivory/50"
        />
        <motion.div
          className="absolute inset-0"
          style={reduce ? undefined : { x: shiftX, y: shiftY, scale }}
        >
          <motion.div
            className="h-full w-full"
            animate={reduce ? undefined : { y: [0, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            <Image
              src="/hero/hand-hero.webp"
              alt="Glowing palm with zodiac symbols"
              width={1122}
              height={1402}
              priority
              sizes="(max-width: 768px) 80vw, 520px"
              className="h-full w-full object-cover"
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Floating saffron sparks on top */}
      {!reduce && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ x: sparkX }}
        >
          {sparks.map((s) => (
            <motion.span
              key={s.id}
              className="absolute rounded-full bg-saffron"
              style={{
                left: `${s.left}%`,
                top: `${s.top}%`,
                width: s.size,
                height: s.size,
                boxShadow: "0 0 8px 2px rgba(242,154,31,0.8)",
              }}
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 1, 0], y: -40 }}
              transition={{
                duration: s.duration,
                delay: s.delay,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
}
