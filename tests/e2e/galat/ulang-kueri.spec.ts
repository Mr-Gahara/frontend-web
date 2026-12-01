import { test, expect, type Page } from "@playwright/test";
import { BASIS, login } from "../../helpers/transfer-uji";

/*
 * Kueri tidak mengulang galat 4xx (PW37, uji produksi 30 November 2026
 * butir 4): Sesi Booking, Pengajuan, Terima Barang, dan Kirim Barang
 * memanggil API dua kali saat dijawab 403. Galat 5xx tetap diulang. Respons
 * yang disimulasikan hanya status gagal (keputusan rancangan butir 21),
 * dipasang sesudah halaman termuat lalu dimuat ulang (Urutan debug, 403
 * yang mengalihkan halaman sebelumnya). Pesan 403 tidak memuat
 * "dinonaktifkan", sehingga sesi tidak diakhiri apiClient.
 *
 * Hitungan per URL: halaman dapat meminta endpoint yang sama dengan query
 * berbeda, dan masing-masing kueri dihitung sendiri.
 */

const tunda = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function hitungSesudahGalat(page: Page, pola: RegExp, status: number) {
  const perUrl = new Map<string, number>();
  await page.route(pola, (route) =>
    route.request().method() === "GET"
      ? route.fulfill({
          status,
          contentType: "application/json",
          body: JSON.stringify({ status: "error", message: status === 403 ? "Akses ditolak" : "Terjadi kesalahan server." }),
        })
      : route.continue(),
  );
  page.on("request", (r) => {
    if (r.method() === "GET" && pola.test(r.url())) perUrl.set(r.url(), (perUrl.get(r.url()) ?? 0) + 1);
  });
  await page.reload({ waitUntil: "commit" });
  return perUrl;
}

const DAFTAR_PELANGGAN = BASIS + "/dashboard/outlet/pelanggan";
const POLA_PELANGGAN = /\/api\/pelanggan(\?|$)/;
// Detail penjualan memakai batas 3 (usePenjualan); id tidak perlu ada karena dijawab simulasi.
const DETAIL_PENJUALAN = BASIS + "/dashboard/outlet/penjualan/000000000000000000000000";
const POLA_DETAIL = /\/api\/penjualan\/000000000000000000000000(\?|$)/;

test.describe("Kueri tidak mengulang galat 4xx (PW37)", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("daftar pelanggan (bawaan QueryClient): 403 sekali, 500 diulang sekali", async ({ page }) => {
    await page.goto(DAFTAR_PELANGGAN);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const ditolak = await hitungSesudahGalat(page, POLA_PELANGGAN, 403);
    await expect.poll(() => ditolak.size, { message: "permintaan daftar terkirim" }).toBeGreaterThan(0);
    // Jeda pengulangan pertama React Query 1 detik; tunggu jauh melewatinya.
    await tunda(3_500);
    for (const [url, n] of ditolak) expect(n, `403 tidak diulang: ${url}`).toBe(1);

    await page.unrouteAll({ behavior: "wait" });
    const gagalServer = await hitungSesudahGalat(page, POLA_PELANGGAN, 500);
    await expect
      .poll(() => [...gagalServer.values()].every((n) => n === 2) && gagalServer.size > 0, {
        message: "500 diulang tepat sekali per kueri",
        timeout: 10_000,
      })
      .toBe(true);
    await tunda(3_500);
    for (const [url, n] of gagalServer) expect(n, `500 berhenti sesudah satu ulangan: ${url}`).toBe(2);
  });

  test("detail penjualan (batas 3 di hook): 403 sekali, 500 diulang tiga kali", async ({ page }) => {
    await page.goto(BASIS + "/dashboard/outlet/penjualan");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goto(DETAIL_PENJUALAN, { waitUntil: "commit" });

    const ditolak = await hitungSesudahGalat(page, POLA_DETAIL, 403);
    await expect.poll(() => ditolak.size, { message: "permintaan detail terkirim" }).toBe(1);
    await tunda(3_500);
    expect([...ditolak.values()], "403 tidak diulang").toEqual([1]);

    await page.unrouteAll({ behavior: "wait" });
    const gagalServer = await hitungSesudahGalat(page, POLA_DETAIL, 500);
    // Jeda React Query 1, 2, lalu 4 detik: empat permintaan dalam sekitar 7 detik.
    await expect
      .poll(() => [...gagalServer.values()][0] ?? 0, { message: "500 diulang tiga kali", timeout: 15_000 })
      .toBe(4);
    await tunda(3_000);
    expect([...gagalServer.values()], "berhenti sesudah tiga ulangan").toEqual([4]);
  });
});
