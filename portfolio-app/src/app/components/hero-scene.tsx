"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const HeroCanvas = dynamic(() => import("./hero-canvas"), {
  ssr: false,
  loading: () => null,
});

type SceneMode = "fallback" | "scene";

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function HeroScene() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<SceneMode>("fallback");
  const [isVisible, setIsVisible] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileViewport = window.matchMedia("(max-width: 760px)");

    function updateMode() {
      const device = navigator as Navigator & {
        deviceMemory?: number;
        connection?: { saveData?: boolean };
      };
      const lowMemory = typeof device.deviceMemory === "number" && device.deviceMemory <= 4;
      const lowCoreCount = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;
      const dataSaver = Boolean(device.connection?.saveData);
      const simplified = motionPreference.matches || mobileViewport.matches || lowMemory || lowCoreCount || dataSaver;
      setReduceMotion(motionPreference.matches);
      setMode(!simplified && supportsWebGL() ? "scene" : "fallback");
    }

    updateMode();
    motionPreference.addEventListener("change", updateMode);
    mobileViewport.addEventListener("change", updateMode);
    return () => {
      motionPreference.removeEventListener("change", updateMode);
      mobileViewport.removeEventListener("change", updateMode);
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
    }, { rootMargin: "80px 0px" });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`hero-scene${mode === "fallback" ? " hero-scene--fallback" : ""}${reduceMotion ? " hero-scene--reduced" : ""}`}
      ref={stageRef}
      aria-hidden="true"
    >
      {mode === "scene" ? <HeroCanvas isVisible={isVisible} /> : <div className="hero-scene__glass" />}
    </div>
  );
}
