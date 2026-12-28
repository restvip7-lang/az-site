"use client";
import { useFormStatus } from "react-dom";

/** The only button of a small form (one press, one change): blocked while the change is being saved. */
export default function PressButton({ children, className = "adm-btn-ghost" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className={`adm-btn ${className}`}>{children}</button>;
}
