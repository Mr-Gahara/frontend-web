import { test, expect, type Page } from "@playwright/test";
import { BASIS, login } from "../../helpers/transfer-uji";

/*
 * Judul tab, favicon, dan bahasa halaman (PW35, uji produksi 30 November
 * 2026 butir 1). Seluruh aplikasi bertab "Tachyon POS"; laman utama dan 404
 * tetap berjudul sendiri. Template root layout ikut berlaku di 404 (judul
 * sempat ganda), sehingga 404 memakai title.absolute.
 * Ikon dibangkitkan dari TandaTachyon: icon.svg, apple-icon.png, dan
 * favicon.ico.
 */

async function ikonDiHead(page: Page) {
  return page.evaluate(() =>
    [...document.head.querySelectorAll<HTMLLinkElement>('link[rel="icon"], link[rel="apple-touch-icon"]')].map((l) => ({
      rel: l.rel,
      href: new URL(l.href).pathname,
      type: l.type,
      sizes: l.getAttribute("sizes"),
    })),
  );
}

test("halaman login: judul Tachyon POS, lang id, dan ketiga ikon terpasang serta tersaji", async ({ page }) => {
  await page.goto(BASIS + "/login");
  await expect(page).toHaveTitle("Tachyon POS");
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /^Aplikasi kasir untuk kafe/);

  const ikon = await ikonDiHead(page);
  expect(ikon.some((l) => l.rel === "icon" && l.href === "/favicon.ico"), JSON.stringify(ikon)).toBe(true);
  expect(ikon.some((l) => l.rel === "icon" && l.href.startsWith("/icon.svg") && l.type === "image/svg+xml")).toBe(true);
  expect(ikon.some((l) => l.rel === "apple-touch-icon" && l.href.startsWith("/apple-icon.png") && l.sizes === "180x180")).toBe(
    true,
  );

  for (const { href, jenis } of [
    { href: "/favicon.ico", jenis: /image\/(x-icon|vnd\.microsoft\.icon)/ },
    { href: ikon.find((l) => l.href.startsWith("/icon.svg"))!.href, jenis: /image\/svg\+xml/ },
    { href: ikon.find((l) => l.rel === "apple-touch-icon")!.href, jenis: /image\/png/ },
  ]) {
    const res = await page.request.get(BASIS + href);
    expect(res.status(), href).toBe(200);
    expect(res.headers()["content-type"], href).toMatch(jenis);
  }
  // Warna TandaTachyon (token --karamel dan --navy di app/globals.css).
  const svg = await (await page.request.get(BASIS + "/icon.svg")).text();
  expect(svg).toContain('fill="#D4A373"');
  expect(svg).toContain('stroke="#0A2947"');
});

test("dashboard bertab Tachyon POS; laman utama dan 404 tetap berjudul sendiri tanpa template ganda", async ({ page }) => {
  await page.goto(BASIS + "/");
  await expect(page).toHaveTitle("Tachyon POS: kasir, stok, keuangan, dan shift dalam satu aplikasi");

  await login(page);
  await page.goto(BASIS + "/dashboard/outlet/penjualan");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page).toHaveTitle("Tachyon POS");

  await page.goto(BASIS + "/dashboard/halaman-yang-tidak-ada");
  await expect(page.getByRole("heading", { level: 1, name: "Halaman tidak ditemukan" })).toBeVisible();
  await expect(page).toHaveTitle("Halaman tidak ditemukan · Tachyon POS");

  await page.goto(BASIS + "/tidak-ada-sama-sekali");
  await expect(page.getByRole("heading", { level: 1, name: "Halaman tidak ditemukan" })).toBeVisible();
  await expect(page).toHaveTitle("Halaman tidak ditemukan · Tachyon POS");
});
