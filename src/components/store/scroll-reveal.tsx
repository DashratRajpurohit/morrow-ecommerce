"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function ScrollReveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const element = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = element.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.classList.remove("reveal-pending");
      node.classList.add("reveal-visible");
      observer.unobserve(node);
    }, { threshold: 0.08, rootMargin: "0px 0px -5% 0px" });

    node.classList.add("reveal-pending");
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={element}
      className="scroll-reveal"
      style={{ transitionDelay: `${Math.min(delay, 240)}ms` }}
    >
      {children}
    </div>
  );
}
