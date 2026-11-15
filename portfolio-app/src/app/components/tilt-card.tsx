"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import type { MouseEvent, ReactNode } from "react";

const spring = { stiffness: 180, damping: 22, mass: 0.7 };

type TiltCardProps = {
  children: ReactNode;
  className?: string;
};

export default function TiltCard({ children, className }: TiltCardProps) {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(pointerX, spring);
  const rotateY = useSpring(pointerY, spring);

  function updateTilt(event: MouseEvent<HTMLElement>) {
    if (reduceMotion) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const normalizedX = (event.clientX - bounds.left) / bounds.width - 0.5;
    const normalizedY = (event.clientY - bounds.top) / bounds.height - 0.5;
    pointerX.set(normalizedY * -5);
    pointerY.set(normalizedX * 5);
  }

  function resetTilt() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <motion.article
      className={className}
      style={reduceMotion ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
      onMouseMove={updateTilt}
      onMouseLeave={resetTilt}
      onBlur={resetTilt}
    >
      {children}
    </motion.article>
  );
}
