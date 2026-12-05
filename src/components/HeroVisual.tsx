"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

export default function HeroVisual() {
  const reduce = useReducedMotion();

  return (
    // Frame stays perfectly upright and static.
    <div className="relative mx-auto aspect-[4/5] w-[min(100%,480px)]">
      {/* Outer temple-window outline (outside the arch) */}
      <div
        aria-hidden
        className="absolute -inset-3.5 rounded-t-full rounded-b-[38px] border border-gold/35"
      />

      {/* Arch — palm image fills it, thin gold inner frame */}
      <div className="absolute inset-0 overflow-hidden rounded-t-full rounded-b-[24px] border-2 border-gold bg-wine">
        <motion.div
          className="absolute inset-0"
          animate={reduce ? undefined : { y: [0, -10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          <Image
            src="/hero/palm-lines.png"
            alt="Open palm with glowing golden palmistry lines"
            width={1122}
            height={1402}
            priority
            sizes="(max-width: 768px) 78vw, 480px"
            className="h-full w-full object-cover"
          />
        </motion.div>

        {/* Inner gold frame — same arch shape, inset 10px */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-2.5 rounded-t-full rounded-b-[14px] border border-gold/50"
        />
      </div>
    </div>
  );
}
