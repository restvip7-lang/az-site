"use client";

/**
 * Opens the Jivo chat. Phones and tablets hide Jivo's own round button (it would cover the contact dock), so the chat
 * opens from here. Shown only once Jivo has loaded (html[data-jivo=on], set in Consent.tsx).
 */
export default function JivoChatButton({ className, label, children, onOpen }: { className: string; label: string; children: React.ReactNode; onOpen?: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        onOpen?.();
        window.jivo_api?.open();
      }}
      className={`hidden [html[data-jivo=on]_&]:flex ${className}`}
    >
      {children}
    </button>
  );
}
