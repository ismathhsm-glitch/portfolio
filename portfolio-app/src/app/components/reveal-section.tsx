"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { HTMLMotionProps } from "framer-motion";

type RevealSectionProps = Omit<HTMLMotionProps<"section">, "initial" | "whileInView" | "viewport" | "transition">;

export default function RevealSection({ children, ...props }: RevealSectionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      {...props}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.section>
  );
}
