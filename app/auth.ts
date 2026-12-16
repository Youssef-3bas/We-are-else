import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "else_admin";

export function signature(until: string) {
  return createHmac("sha256", process.env.ADMIN_PASSWORD || "")
    .update(until)
    .digest("hex");
}

export function verifyAdminCookie(value: string | undefined): boolean {
  if (!value || !process.env.ADMIN_PASSWORD) return false;
  const parts = value.split(".");
  if (parts.length !== 2) return false;
  const [until, mac] = parts;
  if (!until || !mac || !(Number(until) > Date.now())) return false;
  const expected = signature(until);
  const macBuf = Buffer.from(mac);
  const expectedBuf = Buffer.from(expected);
  return (
    macBuf.length === expectedBuf.length && timingSafeEqual(macBuf, expectedBuf)
  );
}
