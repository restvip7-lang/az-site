/** The server takes a name of two characters or more (parseLead); a tick also needs a letter in it. */
export const isName = (v: string) => v.trim().length >= 2 && /\p{L}/u.test(v);

/**
 * Frame of a form field: the green tick on the right says the field is filled in correctly before the form is sent.
 * With a label, the label sits inside, above the value (LeadForm); without it the form puts its own label outside.
 */
export default function FieldBox({ id, label, ok, dark = false, error, errorId, children }: {
  id?: string; label?: string; ok: boolean; dark?: boolean; error?: string | null; errorId?: string; children: React.ReactNode;
}) {
  return (
    <span className="block">
      <span className={`field-box ${label ? "field-box-in" : ""} ${dark ? "field-box-dark" : ""}`}>
        {label && <label htmlFor={id}>{label}</label>}
        {children}
        {ok && (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="field-ok">
            <circle cx="12" cy="12" r="10" /><path d="m7.8 12.4 2.9 2.9 5.6-6" />
          </svg>
        )}
      </span>
      {error && <span id={errorId} role="alert" className={`mt-1.5 block px-4 text-[13px] leading-snug ${dark ? "text-white" : "text-alert"}`}>{error}</span>}
    </span>
  );
}
