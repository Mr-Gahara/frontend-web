import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { intentBukaAplikasi, PAKET_ANDROID, perangkatAndroid } from "@/features/setup/buka-aplikasi";
import { TombolAplikasi } from "@/features/setup/tombol-aplikasi";

/* Tombol aplikasi di setup selesai (PW91, keputusan Nizar di frontend-web#18). */
const UA_ANDROID = "Mozilla/5.0 (Linux; Android 13; SM-A145F) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36";
const UA_LAPTOP = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36";
const UA_IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile Safari/604.1";

describe("buka-aplikasi", () => {
  it("mengenali Android, termasuk tablet, dan bukan laptop atau iPhone", () => {
    expect(perangkatAndroid(UA_ANDROID)).toBe(true);
    expect(perangkatAndroid("Mozilla/5.0 (Linux; Android 12; SM-X200) AppleWebKit/537.36 Safari/537.36")).toBe(true);
    expect(perangkatAndroid(UA_LAPTOP)).toBe(false);
    expect(perangkatAndroid(UA_IPHONE)).toBe(false);
  });

  it("intent membuka paket aplikasi dengan cadangan /unduh di origin situs", () => {
    expect(intentBukaAplikasi("https://app.tachyonpos.com")).toBe(
      `intent://#Intent;package=${PAKET_ANDROID};S.browser_fallback_url=https%3A%2F%2Fapp.tachyonpos.com%2Funduh;end`,
    );
    expect(intentBukaAplikasi("http://localhost:3000")).toContain(
      "S.browser_fallback_url=http%3A%2F%2Flocalhost%3A3000%2Funduh;",
    );
  });
});

describe("TombolAplikasi", () => {
  afterEach(() => vi.unstubAllGlobals());
  const pakaiUa = (ua: string) => vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue(ua);

  it("di Android: Buka aplikasi lewat intent", () => {
    pakaiUa(UA_ANDROID);
    render(<TombolAplikasi />);
    const tautan = screen.getByRole("link", { name: "Buka aplikasi" });
    expect(tautan.getAttribute("href")).toBe(intentBukaAplikasi(window.location.origin));
  });

  it.each([
    ["laptop", UA_LAPTOP],
    ["iPhone", UA_IPHONE],
  ])("di %s: Unduh aplikasi Android ke /unduh", (_nama, ua) => {
    pakaiUa(ua);
    render(<TombolAplikasi />);
    expect(screen.getByRole("link", { name: "Unduh aplikasi Android" }).getAttribute("href")).toBe("/unduh");
    expect(screen.queryByRole("link", { name: "Buka aplikasi" })).toBeNull();
  });
});
