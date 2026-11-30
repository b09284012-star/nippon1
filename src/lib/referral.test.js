import { test, expect } from "bun:test";
import { referralCommission, normalizeReferralCode } from "./referral";
test("0.5% of a $1000 order with 5% fee is $5", () => { expect(referralCommission(1000, 0.5, 50)).toBe(5); });
test("commission never exceeds the platform fee", () => { expect(referralCommission(1000, 4, 20)).toBe(20); });
test("codes are normalised and invalid codes rejected", () => {
  expect(normalizeReferralCode(" vip_miner ")).toBe("VIP_MINER");
  expect(normalizeReferralCode("a-b")).toBe("");
});
