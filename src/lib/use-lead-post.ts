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

export function useLeadPost() {
  const token = useRef<Promise<string | null> | null>(null);
  useEffect(() => {
    token.current = fetchToken();
  }, []);
  return useCallback(async (body: Record<string, unknown>) => {
    const post = (t: string | null) =>
      fetch("/api/lead/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, source: readSource(), token: t }) });
    let t = (await token.current) ?? null;
    if (!t) {
      t = await fetchToken();
      await new Promise((r) => setTimeout(r, FORM_MIN_MS));
    }
    let res = await post(t);
    if (res.status === 403) {
      const j = (await res.clone().json().catch(() => null)) as { code?: string } | null;
      if (j?.code === "stale") {
        const fresh = await fetchToken();
        await new Promise((r) => setTimeout(r, FORM_MIN_MS));
        res = await post(fresh);
      }
    }
    token.current = fetchToken(); // the next request from this page needs its own ticket
    return res;
  }, []);
}
