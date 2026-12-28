"use client";
// Sends a lead form with its ticket (see src/lib/form-token.ts). The ticket is fetched when the form appears,
// so the time a person spends filling it in counts; a page left open for a day gets a new one by itself.
// Every lead also carries where the visitor came from (src/lib/attribution.ts).
import { useCallback, useEffect, useRef } from "react";
import { FORM_MIN_MS } from "./form-token-time";
import { readSource } from "./attribution";

const fetchToken = () =>
  fetch("/api/lead/token/", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { token?: string } | null) => j?.token ?? null)
    .catch(() => null);

/** Sends a form with its ticket: `post` makes the request with the ticket it is given. */
export function useTicketPost() {
  const token = useRef<Promise<string | null> | null>(null);
  useEffect(() => {
    token.current = fetchToken();
  }, []);
  return useCallback(async (post: (token: string | null) => Promise<Response>) => {
    let t = (await token.current) ?? null;
    if (!t) {
      t = await fetchToken();
      await new Promise((r) => setTimeout(r, FORM_MIN_MS));
    }
    let res = await post(t);
    if (res.status === 403) {
      const j = (await res.clone().json().catch(() => null)) as { code?: string } | null;
      if (j?.code === "stale") {
        t = await fetchToken();
        await new Promise((r) => setTimeout(r, FORM_MIN_MS));
        res = await post(t);
      }
    }
    // The next request from this page needs its own ticket. One that was refused (a wrong file, say) is sent again with
    // the same ticket: a new one would make the correction look faster than a person.
    token.current = res.ok ? fetchToken() : Promise.resolve(t);
    return res;
  }, []);
}

export function useLeadPost() {
  const send = useTicketPost();
  return useCallback(
    (body: Record<string, unknown>) =>
      send((token) => fetch("/api/lead/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, source: readSource(), token }) })),
    [send],
  );
}
