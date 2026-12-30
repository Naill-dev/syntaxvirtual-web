import React from 'react';

/** Section fades were replaced by per-element motion in motion.css. */
export const ScrollReveal: React.FC<{ children: React.ReactNode; animation?: string; duration?: number; delay?: number; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
