const KEY = "nippon_ref";
export const REF_CODE_PATTERN = /^[A-Z0-9_]{3,32}$/;
export function normalizeReferralCode(raw: string | null | undefined) {
  const c = (raw ?? "").trim().toUpperCase();
  return REF_CODE_PATTERN.test(c) ? c : "";
}
export function captureReferralFromUrl() {
  if (typeof window === "undefined") return;
  const c = normalizeReferralCode(new URLSearchParams(window.location.search).get("ref"));
  if (c) try { localStorage.setItem(KEY, c); } catch { /* ignore */ }
}
export function storedReferralCode() {
  if (typeof window === "undefined") return "";
  try { return normalizeReferralCode(localStorage.getItem(KEY)); } catch { return ""; }
}
export function clearStoredReferral() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}
/** Commission the referrer earns: percent of order amount, never above the platform fee. */
export function referralCommission(amount: number, percent: number, fee: number) {
  return Math.round(Math.min((amount * percent) / 100, fee) * 100) / 100;
}
