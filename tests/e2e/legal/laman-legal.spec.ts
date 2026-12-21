import { expect, test } from "@playwright/test";
import { LEBAR_UJI, tanpaGulirSamping } from "../../helpers/tata-letak-uji";

/*
 * Laman legal publik PW87 (frontend-web#14): dapat dibuka tanpa login di HP
 * dan desktop, tanpa harga maupun tautan ke daftar atau langganan, dan
 * ditautkan dari login, /unduh, serta kaki laman satu sama lain.
 */
const LAMAN = [
  { url: "/kebijakan-privasi", judul: "Kebijakan Privasi Tachyon POS", bagian: "9. Hak Anda" },
  { url: "/hapus-akun", judul: "Hapus Akun dan Data Tachyon POS", bagian: "Penghapusan otomatis" },
] as const;

for (const laman of LAMAN) {
  test(`${laman.url} terbuka tanpa login di HP dan desktop, tanpa harga dan tautan daftar`, async ({ page }) => {
    for (const lebar of [LEBAR_UJI[0], LEBAR_UJI[2]]) {
      await page.setViewportSize({ width: lebar.width, height: lebar.height });
      const res = await page.goto(laman.url);
      expect(res?.status(), `${laman.url} (${lebar.nama})`).toBe(200);
      await expect(page).toHaveURL(new RegExp(`${laman.url}$`));
      await expect(page.getByRole("heading", { level: 1, name: laman.judul })).toBeVisible();
      await expect(page.getByRole("heading", { level: 2, name: laman.bagian })).toBeVisible();
      await tanpaGulirSamping(page, `${laman.url} (${lebar.nama})`);
    }
    await expect(page.locator('a[href^="/daftar"], a[href*="langganan"], a[href^="/dashboard"]')).toHaveCount(0);
    await expect(page.getByText(/Rp\s?\d/)).toHaveCount(0);
  });
}

test("kaki laman legal saling menautkan, dan login serta /unduh menautkan keduanya", async ({ page }) => {
  await page.goto("/kebijakan-privasi");
  const kaki = page.getByRole("navigation", { name: "Informasi legal" });
  await kaki.getByRole("link", { name: "Hapus Akun dan Data" }).click();
  await expect(page).toHaveURL(/\/hapus-akun$/);
  await page.getByRole("navigation", { name: "Informasi legal" }).getByRole("link", { name: "Kebijakan Privasi" }).click();
  await expect(page).toHaveURL(/\/kebijakan-privasi$/);

  for (const asal of ["/login", "/unduh"]) {
    await page.goto(asal);
    await expect(page.getByRole("link", { name: "Kebijakan Privasi" })).toHaveAttribute("href", "/kebijakan-privasi");
    await expect(page.getByRole("link", { name: "Hapus Akun dan Data" })).toHaveAttribute("href", "/hapus-akun");
  }
});
