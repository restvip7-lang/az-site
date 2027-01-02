import { useId } from "react";

/** «Қошқар мүйіз», the ram's horns: the best known Kazakh ornament. It is always drawn symmetrical. */
const HORNS = "M0 31V18C0 8.5-6.5 3-13.5 4.6C-21 6.4-23 15.6-17 19.4C-12.4 22-7.6 18-9.6 13.8M0 31V18C0 8.5 6.5 3 13.5 4.6C21 6.4 23 15.6 17 19.4C12.4 22 7.6 18 9.6 13.8";

/** A border of horns across the whole width, the same to the left and to the right of its middle. `gem`: the colour of the diamonds between them. */
export default function KzOrnament({ className = "", gem = "var(--color-kz)" }: { className?: string; gem?: string }) {
  const id = useId();
  return (
    <svg aria-hidden className={`kz-band block h-[22px] w-full ${className}`}>
      <defs>
        <pattern id={id} x="50%" width="28" height="22" patternUnits="userSpaceOnUse">
          <g transform="scale(.5)">
            <path d={HORNS} transform="translate(28 6)" fill="none" stroke="currentColor" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M0 40H56" stroke="currentColor" strokeWidth="3" />
            <path d="M0 20L6 26L0 32ZM56 20L50 26L56 32Z" fill={gem} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
