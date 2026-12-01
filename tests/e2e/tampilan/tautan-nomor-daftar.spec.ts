import { test, expect, type Page } from "@playwright/test";
import { BASIS, bukaDenganAuth, login, siapkanSuratJalan, tutupSuratJalanUji } from "../../helpers/transfer-uji";

/*
 * Nomor dokumen di daftar menjadi tautan ke detail (PW39, uji produksi
 * 30 November 2026 butir 5; keputusan TD1a sampai TD3a di modul/ui-ux.md).
 * Setiap daftar dibuka sebagai Owner, tautan nomor pertama yang menuju
 * `<daftar>/<id>` dicari, lalu diklik: URL dan halaman detail harus sama
 * dengan tujuan tautan. Daftar kosong dilewati dengan alasan, karena isi
 * daftar bergantung pada data uji. Terima Barang outlet menyiapkan surat
 * jalan DIKIRIM sendiri (siapkanSuratJalan) lalu menutupnya; Terima Barang
 * gudang memakai komponen yang sama dan hanya berisi bila ada pengembalian
 * dari outlet yang sedang dikirim.
 */

const DAFTAR = [
  { nama: "penjualan", url: "/dashboard/outlet/penjualan" },
  { nama: "pengajuan stok outlet", url: "/dashboard/outlet/inventaris/pengajuanStok" },
  { nama: "pengajuan stok gudang", url: "/dashboard/gudang/pengajuanStok" },
  { nama: "Kirim Barang outlet", url: "/dashboard/outlet/inventaris/pengirimanBarang" },
  { nama: "surat jalan gudang", url: "/dashboard/gudang/transferStok" },
  { nama: "Terima Barang gudang", url: "/dashboard/gudang/penerimaanStok" },
  { nama: "stock opname outlet", url: "/dashboard/outlet/inventaris/stockOpname" },
  { nama: "stock opname gudang", url: "/dashboard/gudang/stockOpname" },
  { nama: "stock adjustment outlet", url: "/dashboard/outlet/inventaris/stockAdjustment" },
  { nama: "stock adjustment gudang", url: "/dashboard/gudang/stockAdjustment" },
];

const POLA_ID = /\/[0-9a-f]{24}$/;

/** Tautan nomor pertama di isi daftar (di luar sidebar) yang menuju <url>/<id>. */
async function tautanNomor(page: Page, url: string) {
  const isi = page.locator("main");
  const tautan = isi.locator(`a[href^="${url}/"]`).filter({ hasText: /\S/ });
  // Tunggu daftar selesai memuat: tautan nomor atau keadaan kosong.
  await expect
    .poll(async () => (await tautan.count()) > 0 || (await isi.getByText(/belum ada|tidak ada|kosong/i).count()) > 0, {
      timeout: 20_000,
      message: "daftar termuat",
    })
    .toBe(true);
  for (const a of await tautan.all()) {
    const href = await a.getAttribute("href");
    if (href && POLA_ID.test(href)) return { a, href };
  }
  return null;
}

test.describe("Nomor dokumen di daftar membuka detail (PW39)", () => {
  test.setTimeout(120_000);

  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  for (const { nama, url } of DAFTAR) {
    test(`${nama}: nomor adalah tautan dan membuka halaman detailnya`, async ({ page }) => {
      await page.goto(BASIS + url);
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
      const hasil = await tautanNomor(page, url);
      test.skip(!hasil, `daftar ${nama} kosong di data uji`);
      const { a, href } = hasil!;
      await expect(a, "nomor berperan tautan").toHaveRole("link");
      await a.click();
      await page.waitForURL((u) => u.pathname === href);
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    });
  }

  test("Terima Barang outlet: nomor surat jalan DIKIRIM adalah tautan ke halaman terima, sama dengan Proses Terima", async ({
    page,
  }) => {
    const url = "/dashboard/outlet/inventaris/penerimaanBarang";
    const auth = await bukaDenganAuth(page, BASIS + url);
    const suratJalan = await siapkanSuratJalan(page, auth);
    const id = suratJalan.id;
    try {
      await page.goto(BASIS + url);
      const tautan = page.locator("main").locator(`a[href="${url}/${id}"]`);
      await expect(tautan).toBeVisible({ timeout: 20_000 });
      await expect(tautan).toHaveRole("link");
      await tautan.click();
      await page.waitForURL((u) => u.pathname === `${url}/${id}`);
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    } finally {
      await tutupSuratJalanUji(page, auth, id);
    }
  });

  test("HP 390 px: nomor di kartu daftar penjualan tetap tautan ke detail", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const url = "/dashboard/outlet/penjualan";
    await page.goto(BASIS + url);
    const hasil = await tautanNomor(page, url);
    test.skip(!hasil, "daftar penjualan kosong di data uji");
    const { a, href } = hasil!;
    await expect(a).toBeVisible();
    const kotak = await a.boundingBox();
    expect(kotak!.x + kotak!.width, "tautan di dalam layar").toBeLessThanOrEqual(390);
    await a.click();
    await page.waitForURL((u) => u.pathname === href);
  });
});
