import saved from "@/content/donate-total.json";

/**
 * The donate page's figures, read from the fundraiser itself.
 *
 * WhyDonate's own fundraiser page loads its total from this address, with
 * no key or login. It isn't a published API, so WhyDonate could change it
 * without notice: anything unexpected (an error, a timeout, a missing or
 * non-numeric field) falls back to the last figures saved by hand in
 * src/content/donate-total.json, so the page never shows a blank.
 *
 * The answer is cached for REFRESH_SECONDS, so the fundraiser is asked at
 * most once per period, from the server; visitors' browsers never call it.
 * No code change (and so no deploy, which would reset the run tracker) is
 * needed for the total to move.
 */

const FUNDRAISER_SLUG = "nepal-in-10-run-for-hearts";
const SOURCE = `https://fundraiser.whydonate.dev/fundraiser/get?slug=${FUNDRAISER_SLUG}&language=en`;

export const REFRESH_SECONDS = 900; // 15 minutes

export type DonateTotal = {
  raised: number;
  target: number;
  donors: number;
  currencySymbol: string;
  currencyCode: string;
  /** true when read from the fundraiser, false for the saved fallback */
  live: boolean;
  /** the saved figures' date (YYYY-MM-DD); only shown for the fallback */
  updated: string;
};

const fallback: DonateTotal = { ...saved, live: false };

const isAmount = (n: unknown): n is number =>
  typeof n === "number" && Number.isFinite(n) && n >= 0;

export async function getDonateTotal(): Promise<DonateTotal> {
  try {
    const res = await fetch(SOURCE, {
      next: { revalidate: REFRESH_SECONDS },
      signal: AbortSignal.timeout(5000),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return fallback;
    const body = await res.json();
    const r = body?.data?.result;
    const raised = r?.donation?.amount;
    const donors = r?.donation?.count;
    const target = r?.amount_target;
    // The figures must make sense, and be in the currency the page is
    // written for; otherwise keep the saved ones.
    if (!isAmount(raised) || !isAmount(donors) || !isAmount(target) || target === 0) {
      return fallback;
    }
    if (String(r?.currency_code ?? "").toUpperCase() !== saved.currencyCode) return fallback;
    return {
      raised: Math.round(raised),
      target,
      donors: Math.round(donors),
      currencySymbol: saved.currencySymbol,
      currencyCode: saved.currencyCode,
      live: true,
      updated: saved.updated,
    };
  } catch {
    return fallback;
  }
}
