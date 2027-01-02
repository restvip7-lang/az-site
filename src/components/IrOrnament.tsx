import { useId } from "react";

/** One row of the old Iranian tiling: eight-pointed stars that touch at their tips, pointed crosses between them. */
const STAR = "M10 0L7.07 2.93V7.07H2.93L0 10L-2.93 7.07H-7.07V2.93L-10 0L-7.07-2.93V-7.07H-2.93L0-10L2.93-7.07H7.07V-2.93Z";
const HALF_CROSS = "M10 0L12.93 2.93V7.07H17.07L20 10H0L2.93 7.07H7.07V2.93Z";

/** A border of stars across the whole width, the same on both sides of its middle. `gem`: the colour of the crosses and of the hearts of the stars. */
export default function IrOrnament({ className = "", gem = "var(--color-ir)" }: { className?: string; gem?: string }) {
  const id = useId();
  return (
    <svg aria-hidden className={`band block h-6 w-full ${className}`}>
      <defs>
        <pattern id={id} x="50%" width="20" height="24" patternUnits="userSpaceOnUse">
          <g transform="translate(0 12)">
            {[0, 20].map((x) => (
              <g key={x} transform={`translate(${x})`}>
                <path d={STAR} transform="scale(.86)" fill="currentColor" />
                <path d={STAR} transform="scale(.4)" fill={gem} />
              </g>
            ))}
            {[1, -1].map((y) => <path key={y} d={HALF_CROSS} transform={`scale(1 ${y}) translate(1.6 1.5) scale(.84)`} fill={gem} />)}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
