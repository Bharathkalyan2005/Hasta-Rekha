"use client";

import Image from "next/image";

export default function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-[861/1024] w-[min(100%,480px)]">
      {/* Soft warm ambient glow behind the portrait, directly on the page background */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-6"
        style={{
          background:
            "radial-gradient(ellipse 68% 62% at 50% 46%, rgba(200,121,44,0.16) 0%, transparent 72%)",
        }}
      />

      {/* Portrait feathered seamlessly into the hero mocha-deep background with no outer frame */}
      <div className="relative h-full w-full overflow-hidden">
        <Image
          src="/hero/astrologer.jpg"
          alt="Vedic astrologer with Jyotisham texts, brass lamp, and zodiac wheel"
          width={861}
          height={1024}
          priority
          sizes="(max-width: 768px) 84vw, 480px"
          className="h-full w-full object-cover object-top"
        />
        {/* Soft directional & radial fades into mocha-deep so there are no outer borders or seams */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 72% at 50% 48%, transparent 56%, rgb(var(--mocha-deep) / 0.6) 84%, rgb(var(--mocha-deep)) 100%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-mocha-deep via-mocha-deep/45 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-mocha-deep via-mocha-deep/55 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-mocha-deep via-mocha-deep/45 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-mocha-deep via-mocha-deep/45 to-transparent"
        />
      </div>
    </div>
  );
}
