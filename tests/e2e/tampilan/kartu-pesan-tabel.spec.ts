import { expect, test, type Page } from "@playwright/test";
import { bukaDenganAuth, login } from "../../helpers/transfer-uji";
import { dariLonceng } from "../../helpers/lonceng-uji";

/*
 * Kartu pesan DataTable (PW48, temuan pemilik proyek 2 Desember 2026): di
 * mode kartu, pesan kosong dan "Memuat data..." selebar wadah tabel, sama
 * dengan kartu baris data. Sebelumnya selnya tetap table-cell di dalam
 * tbody yang sudah blok, sehingga kartunya selebar teks (190 dari 330 px
 * di Kelola Diskon 390 px). Komponennya bersama, jadi satu halaman per
 * keadaan mewakili seluruh pemakai DataTable.
 */

const URL_DISKON = "/dashboard/outlet/diskon";
const URL_PENJUALAN = "/dashboard/outlet/penjualan";
const TEKS_KOSONG = "Belum ada data diskon.";

/** Lebar dan tampilan sel pesan, barisnya, dan wadah tabel. */
async function ukurPesan(page: Page, teks: string) {
  const sel = page.locator("td").filter({ hasText: teks });
  await expect(sel).toBeVisible({ timeout: 15_000 });
  return sel.evaluate((td) => {
    const wadah = td.closest('[data-slot="table-container"]')!;
    return {
      sel: td.getBoundingClientRect().width,
      tampilSel: getComputedStyle(td).display,
      tampilBaris: getComputedStyle(td.closest("tr")!).display,
      wadah: wadah.getBoundingClientRect().width,
      // Teks di tengah kartu: jarak kiri dan kanan teks ke tepi sel sama.
      selisihTengah: (() => {
        const r = document.createRange();
        r.selectNodeContents(td);
        const t = r.getBoundingClientRect();
        const s = td.getBoundingClientRect();
        return Math.abs(t.left - s.left - (s.right - t.right));
      })(),
    };
  });
}

/** Kelola Diskon dengan pencarian yang tidak cocok, sehingga tabelnya kosong apa pun data toko uji. */
async function bukaDiskonKosong(page: Page) {
  await bukaDenganAuth(page, URL_DISKON);
  const cari = page.getByRole("searchbox", { name: /cari nama diskon/i });
  await expect(cari).toBeVisible({ timeout: 15_000 });
  await cari.fill(`zzz-tidak-ada-${Date.now()}`);
}

test.describe("kartu pesan DataTable", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("HP 390 px: kartu pesan kosong selebar wadah, teks di tengah", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await bukaDiskonKosong(page);
    const u = await ukurPesan(page, TEKS_KOSONG);
    expect(Math.abs(u.sel - u.wadah), `sel ${u.sel} px, wadah ${u.wadah} px`).toBeLessThanOrEqual(1);
    expect(u.tampilBaris).toBe("block");
    expect(u.selisihTengah).toBeLessThanOrEqual(2);
  });

  test("HP 390 px: kartu Memuat data selebar wadah selama daftar dimuat", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    let lepas!: () => void;
    const ditahan = new Promise<void>((r) => (lepas = r));
    // Permintaan daftar ditahan lalu diteruskan (keputusan rancangan butir
    // 21); permintaan lonceng ke endpoint yang sama tidak ditahan.
    await page.route(/\/api\/penjualan\?/, async (route) => {
      if (dariLonceng(route.request().url())) return route.continue();
      await ditahan;
      await route.continue();
    });
    await page.goto(URL_PENJUALAN, { waitUntil: "commit" });
    try {
      const u = await ukurPesan(page, "Memuat data...");
      expect(Math.abs(u.sel - u.wadah), `sel ${u.sel} px, wadah ${u.wadah} px`).toBeLessThanOrEqual(1);
      expect(u.tampilBaris).toBe("block");
    } finally {
      lepas();
    }
  });

  test("lebar meja 1280 px: pesan kosong tetap sel tabel selebar wadah", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await bukaDiskonKosong(page);
    const u = await ukurPesan(page, TEKS_KOSONG);
    expect(u.tampilSel).toBe("table-cell");
    expect(u.tampilBaris).toBe("table-row");
    expect(Math.abs(u.sel - u.wadah), `sel ${u.sel} px, wadah ${u.wadah} px`).toBeLessThanOrEqual(1);
  });
});
