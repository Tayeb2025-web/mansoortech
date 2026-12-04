"use client";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/** Shared spring interaction; content stays visible on touch and keyboard. */
export function CardSurface({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.article
      id={id}
      className={`card-surface ${className}`}
      whileHover={reduced ? undefined : { y: -4, scale: 1.012 }}
      transition={{ type: "spring", stiffness: 400, damping: 28, mass: 0.6 }}
    >
      {children}
    </motion.article>
  );
}
