import { test, expect, type Page } from "@playwright/test";
import { login } from "../../helpers/transfer-uji";
import { isiLoginAkun, isiLoginPengguna, AKUN_UJI, PENGGUNA_UJI } from "../../helpers/masuk-uji";

/*
 * PW134: gangguan saat memperpanjang sesi (5xx, jaringan putus) tidak lagi
 * membuang pengguna ke /login. Yang dipalsukan hanya kegagalannya; pulihnya
 * dibuktikan dari jawaban backend yang nyata. Tidak ada data yang ditulis.
 */

const POLA_REFRESH_AKUN = /\/api\/akun\/auth\/refreshtoken(\?|$)/i;
const POLA_REFRESH_PENGGUNA = /\/api\/pengguna\/pin-refresh(\?|$)/i;
const URL_PELANGGAN = "/dashboard/outlet/pelanggan";

const judulTerganggu = (page: Page) =>
  page.getByRole("heading", { level: 1, name: "Server sedang terganggu" });
const menuPelanggan = (page: Page) =>
  page.locator("[data-sidebar=sidebar]").first().getByText("Pelanggan", { exact: true });
const galat = (status: number) => ({
  status,
  contentType: "application/json",
  body: JSON.stringify({ status: "error", message: "uji gangguan" }),
});

test.describe("Halaman dimuat saat server terganggu", () => {
  for (const { nama, pola } of [
    { nama: "sesi akun", pola: POLA_REFRESH_AKUN },
    { nama: "sesi pengguna", pola: POLA_REFRESH_PENGGUNA },
  ]) {
    test(`perpanjangan ${nama} 500: pesan tampil, lalu halaman yang sama terbuka sendiri`, async ({ page }) => {
      await login(page);
      await page.route(pola, (route) => route.fulfill(galat(500)));
      await page.goto(URL_PELANGGAN);
      await expect(judulTerganggu(page)).toBeVisible({ timeout: 15_000 });
      await expect(page).toHaveURL(new RegExp(`${URL_PELANGGAN}$`));

      await page.unroute(pola);
      await expect(menuPelanggan(page)).toBeVisible({ timeout: 25_000 });
      await expect(judulTerganggu(page)).toHaveCount(0);
      await expect(page).toHaveURL(new RegExp(`${URL_PELANGGAN}$`));
    });
  }

  test("jaringan putus: Coba lagi membuka halaman yang sama, tanpa melebar di HP", async ({ page }) => {
    await login(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route(POLA_REFRESH_AKUN, (route) => route.abort());
    await page.goto(URL_PELANGGAN);
    await expect(judulTerganggu(page)).toBeVisible({ timeout: 15_000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

    await page.unroute(POLA_REFRESH_AKUN);
    const pulih = page.waitForResponse((r) => POLA_REFRESH_AKUN.test(r.url()));
    await page.getByRole("button", { name: "Coba lagi" }).click();
    expect((await pulih).status()).toBe(200);
    await expect(judulTerganggu(page)).toHaveCount(0, { timeout: 15_000 });
    await expect(page).toHaveURL(new RegExp(`${URL_PELANGGAN}$`));
  });

  test("perpanjangan ditolak 401: tetap menuju halaman login", async ({ page }) => {
    await login(page);
    await page.route(POLA_REFRESH_AKUN, (route) => route.fulfill(galat(401)));
    await page.route(POLA_REFRESH_PENGGUNA, (route) => route.fulfill(galat(401)));
    await page.goto(URL_PELANGGAN);
    await page.waitForURL(/\/login$/, { timeout: 15_000 });
    await expect(page.getByLabel("Email")).toBeVisible();
  });
});

test("gangguan di tengah pemakaian: pengguna tetap di halamannya, lalu Coba lagi berhasil", async ({ page }) => {
  await login(page);
  await page.goto(URL_PELANGGAN);
  await expect(menuPelanggan(page)).toBeVisible({ timeout: 15_000 });
  await page.waitForLoadState("networkidle");

  // Token dianggap kedaluwarsa, dan perpanjangannya terganggu.
  const POLA_DATA = /\/api\/diskon(\?|$)/i;
  let refreshGagal = 0;
  await page.route(POLA_DATA, (route) => route.fulfill(galat(401)));
  await page.route(/\/api\/(akun\/auth\/refreshtoken|pengguna\/pin-refresh)(\?|$)/i, (route) => {
    refreshGagal += 1;
    return route.fulfill(galat(503));
  });
  await page.locator("[data-sidebar=sidebar]").first().getByText("Promo & Diskon", { exact: true }).click();
  const gagal = page.getByText(/gagal memuat/i).first();
  await expect(gagal).toBeVisible({ timeout: 15_000 });
  expect(refreshGagal).toBeGreaterThan(0);
  await expect(page).toHaveURL(/\/dashboard\/outlet\/diskon$/);
  await expect(menuPelanggan(page)).toBeVisible();

  await page.unrouteAll();
  const data = page.waitForResponse((r) => POLA_DATA.test(r.url()));
  await page.getByRole("button", { name: /coba lagi/i }).first().click();
  expect((await data).status(), "sesinya masih berlaku, tanpa login ulang").toBe(200);
  await expect(gagal).toHaveCount(0);
});

test.describe("/login dengan sesi yang masih berlaku", () => {
  test("langsung menuju dashboard", async ({ page }) => {
    await login(page);
    await page.goto("/login");
    await page.waitForURL(/\/dashboard/, { timeout: 15_000 });
    await expect(menuPelanggan(page)).toBeVisible({ timeout: 15_000 });
  });

  test("sesudah toko dibekukan formulir tetap tampil, dan login berikutnya berhasil", async ({ page }) => {
    await login(page);
    await page.goto(URL_PELANGGAN);
    await expect(menuPelanggan(page)).toBeVisible({ timeout: 15_000 });
    await page.waitForLoadState("networkidle");
    // Cookie refresh masih diterima backend, hanya datanya yang ditolak.
    await page.route("**/api/**", (route) =>
      /\/api\/(akun\/auth|pengguna\/pin)/.test(route.request().url())
        ? route.continue()
        : route.fulfill({
            ...galat(403),
            body: JSON.stringify({ message: "Akses ditolak. Toko/Tenant terkait sedang dibekukan." }),
          }),
    );
    await page.reload({ waitUntil: "commit" });
    await page.waitForURL(/\/login$/, { timeout: 20_000 });
    await page.waitForResponse((r) => POLA_REFRESH_PENGGUNA.test(r.url()) && r.status() === 200);
    let berpindah = 0;
    page.on("framenavigated", () => (berpindah += 1));
    await page.waitForLoadState("networkidle");
    await expect(page.getByLabel("Email")).toBeVisible();
    expect(berpindah, "tidak dialihkan bolak-balik").toBe(0);

    await page.unrouteAll();
    await isiLoginAkun(page, AKUN_UJI.email, AKUN_UJI.password);
    await page.waitForURL("**/login/pengguna");
    await isiLoginPengguna(page, PENGGUNA_UJI.nama, PENGGUNA_UJI.pin);
    await page.waitForURL("**/dashboard/**", { timeout: 15_000 });
  });
});
