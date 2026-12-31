"use client";
import { motion } from "framer-motion";
import GridLayout from "@/components/layout/grid-layout";
import { gridItems, lgLayout, mdLayout, smLayout } from "@/config/layouts";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";

// Hook to detect mobile or low-power devices
function useIsMobileOrLowPower() {
  const [isMobile, setIsMobile] = useState(true); // Default to true to avoid animation flash on mobile
  
  useEffect(() => {
    const checkDevice = () => {
      // Check screen size (mobile breakpoint at 768px)
      const isSmallScreen = window.innerWidth < 768;
      
      // Check for touch device
      const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      
      // Check for low hardware concurrency (fewer CPU cores)
      const isLowPower = navigator.hardwareConcurrency ? navigator.hardwareConcurrency <= 4 : false;
      
      // Check for mobile user agent
      const isMobileUserAgent = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      
      // Consider it mobile/low-power if it's a small touch screen or explicitly mobile
      setIsMobile(isSmallScreen || (isTouchDevice && isMobileUserAgent) || (isSmallScreen && isLowPower));
    };
    
    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);
  
  return isMobile;
}

export default function HomeClient() {
  const isMobile = useIsMobileOrLowPower();
  const { theme } = useTheme();
  
  const delays = useMemo(() => {
    const n = gridItems.length;
    const indices = Array.from({ length: n }, (_, i) => i);
    // Fisher-Yates shuffle
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const arr = new Array(n).fill(0);
    indices.forEach((idx, order) => (arr[idx] = 0.08 + order * 0.08));
    return arr;
  }, []);

  return (
    <main className="w-full h-[100dvh] overflow-x-hidden overflow-y-auto">
      {/* The tiles only exist once the page has loaded; this heading is there from the start */}
      <h1 className="sr-only">Mohaned Metawea, Software Engineer and Product Engineer</h1>
      <div className="px-5 md:px-10 w-full h-full pt-20 relative">
        {/* Skip background blobs on mobile for better performance */}
        {!isMobile && (
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            <LightSpill />
          </div>
        )}
        <GridLayout
          className="pb-10 max-w-[1100px] mx-auto"
          lgLayout={lgLayout}
          mdLayout={mdLayout}
          smLayout={smLayout}
        >
          {gridItems.map((item, idx) => {
            const isIntro = item.i === "intro";
            
            // On mobile, render without animations
            if (isMobile) {
              return (
                <div key={item.i}>
                  <div className="h-full w-full">
                    <item.component />
                  </div>
                </div>
              );
            }
            
            // On desktop, render with animations
            return (
              <div key={item.i}>
                <motion.div
                  // The face switches between photo and sketch by itself, so keep its canvas
                  key={isIntro ? item.i : `${item.i}-${theme}`}
                  className="h-full w-full"
                  initial={{ opacity: 0, scale: isIntro ? 1 : 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45, ease: "easeOut", delay: delays[idx] }}
                >
                  <item.component />
                </motion.div>
              </div>
            );
          })}
        </GridLayout>
      </div>
    </main>
  );
}

// The amber and teal light in the photo, falling onto the tiles below it.
// It leans with the pointer, like the light on the face does.
function LightSpill() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      ref.current?.style.setProperty("--lean", `${(e.clientX / window.innerWidth - 0.5) * 24}vw`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div ref={ref} className="light-spill">
      <div className="light-spill-amber" />
      <div className="light-spill-teal" />
    </div>
  );
}
