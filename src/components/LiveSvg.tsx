"use client";
import { useEffect, useRef, type SVGProps } from "react";

/** An SVG whose endless animation runs only while it is on screen. */
export default function LiveSvg(props: SVGProps<SVGSVGElement>) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) svg.unpauseAnimations();
      else svg.pauseAnimations();
      svg.toggleAttribute("data-away", !e.isIntersecting);
    });
    io.observe(svg);
    return () => io.disconnect();
  }, []);
  return <svg ref={ref} {...props} />;
}
