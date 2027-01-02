import { useId } from "react";

/** A band of an old German half-timbered wall: dark beams on light plaster, a St Andrew's cross, a diamond, the braced post and a window. */
export default function Fachwerk({ className = "", fade = true, height = 30 }: { className?: string; fade?: boolean; height?: number }) {
  const id = useId();
  const k = height / 30;
  return (
    <svg aria-hidden style={{ height }} className={`block w-full ${fade ? "kz-band" : ""} ${className}`}>
      <defs>
        <pattern id={id} x="50%" width={144 * k} height={height} patternUnits="userSpaceOnUse">
          <g transform={`scale(${k})`} fill="none" stroke="var(--color-ger-timber)">
            <rect width="144" height="30" fill="var(--color-ger-wall)" stroke="none" />
            <path d="M0 3 36 27M36 3 0 27M90 3 73 15 90 27 107 15ZM54 3V27M54 15 38 27M54 15 70 27" strokeWidth="3" />
            <rect x="116" y="7" width="20" height="16" fill="var(--color-brand-200)" strokeWidth="2.4" />
            <path d="M126 7V23M116 15H136" strokeWidth="1.6" />
            <path d="M0 2H144M0 28H144M0 0V30M36 0V30M72 0V30M108 0V30M144 0V30" strokeWidth="4" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
