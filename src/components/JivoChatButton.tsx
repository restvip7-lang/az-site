"use client";

/**
 * Opens the Jivo chat. Phones and tablets hide Jivo's own round button (it would cover the contact dock), so the chat
 * opens from here. Shown once Jivo has loaded (html[data-jivo=on], set in Consent.tsx) or, where it waits for
 * consent (html[data-jivo=ask]), at once: then the tap loads it.
 */
export default function JivoChatButton({ className, label, children, onOpen }: { className: string; label: string; children: React.ReactNode; onOpen?: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        onOpen?.();
        if (window.jivo_api) window.jivo_api.open();
        else window.dispatchEvent(new Event("jivo:open"));
      }}
      className={`hidden [html[data-jivo]_&]:flex ${className}`}
    >
      {children}
    </button>
  );
}
