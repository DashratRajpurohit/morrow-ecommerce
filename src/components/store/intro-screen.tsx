"use client";

import { useEffect, useState } from "react";

export function IntroScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hideTimer = window.setTimeout(() => setVisible(false), reducedMotion ? 650 : 1650);
    return () => window.clearTimeout(hideTimer);
  }, []);

  if (!visible) return null;
  return (
    <div className="intro-screen" aria-hidden="true">
      <div className="intro-mark">
        <span>morrow<span className="wordmark-dot">.</span></span>
        <span className="intro-orbit" />
        <i />
        <small>OBJECTS FOR EVERYDAY</small>
        <p>A little more meaning, in the things we keep.</p>
      </div>
    </div>
  );
}
