"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Masked editorial reveal using GSAP power4.out (expo-like curve)
 */
export function Reveal({
  children,
  delay = 0,
  y = 32,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y, opacity: 0, clipPath: "inset(0 0 12% 0)" },
        {
          y: 0,
          opacity: 1,
          clipPath: "inset(0 0 0% 0)",
          duration: 0.95,
          delay,
          ease: "power4.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [delay, y]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Architectural section index label with subtle character-decode reveal
 * Inspired by editorial studio portfolios (01 · SECTION)
 */
export function SectionIndex({
  index,
  label,
  className = "",
}: {
  index: string;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState(label);

  useEffect(() => {
    setDisplay(label);
  }, [label]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·";
    let frame = 0;

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 90%",
      once: true,
      onEnter: () => {
        const target = label;
        const totalFrames = 18;
        const interval = window.setInterval(() => {
          frame++;
          const progress = frame / totalFrames;
          const out = target
            .split("")
            .map((ch, idx) => {
              if (ch === " ") return " ";
              if (idx / target.length < progress) return ch;
              return chars[Math.floor(Math.random() * chars.length)];
            })
            .join("");
          setDisplay(out);
          if (frame >= totalFrames) {
            window.clearInterval(interval);
            setDisplay(target);
          }
        }, 24);
      },
    });

    return () => st.kill();
  }, [label]);

  return (
    <div
      ref={ref}
      className={`flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400 ${className}`}
    >
      <span className="h-[1px] w-7 bg-neutral-400 dark:bg-neutral-600" />
      <span>{index}</span>
      <span>·</span>
      <span>{display}</span>
    </div>
  );
}

/**
 * Subtle magnetic cursor pull for tactile Awwwards micro-interactions
 */
export function Magnetic({
  children,
  strength = 0.25,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const y = (e.clientY - (rect.top + rect.height / 2)) * strength;
      gsap.to(el, { x, y, duration: 0.4, ease: "power3.out" });
    };

    const onLeave = () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [strength]);

  return (
    <div ref={ref} className={`inline-block ${className}`}>
      {children}
    </div>
  );
}
