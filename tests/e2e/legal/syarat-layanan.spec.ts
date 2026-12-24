import { expect, test, type Page } from "@playwright/test";
import { VERSI_SYARAT } from "../../../features/legal/berlaku";
import type { StatusSyarat } from "../../../features/syarat-layanan/api";
import { masuk } from "../../helpers/masuk-uji";
import { LEBAR_UJI, tanpaGulirSamping } from "../../helpers/tata-letak-uji";
import { masukBacaSaja } from "../../helpers/terkunci-uji";

/*
 * Syarat layanan dan persetujuan toko PW109 (frontend-web#57). Selama
 * VERSI_SYARAT kosong hanya bagian pertama yang berjalan; sesudah terisi
 * bagian kedua yang berjalan. Status Owner dijawab spec ini, karena batas 14
 * hari tidak dapat ditunggu dan akun uji tidak boleh tercatat menyetujui.
 */
const POLA_STATUS = /\/api\/akun\/syarat$/;
const POLA_PENGINGAT = /\/api\/akun\/syarat\/pengingat$/;
const POLA_SETUJUI = /\/api\/akun\/syarat\/setujui$/;
const POLA_DAFTAR = /\/api\/akun\/auth\/register$/;
const JUDUL_PENAHAN = "Setujui syarat layanan untuk melanjutkan";
const SEHARI = 86_400_000;

const status = (u: Partial<StatusSyarat> = {}): StatusSyarat => ({
  versiBerlaku: VERSI_SYARAT,
  perluPersetujuan: true,
  diingatkanPada: null,
  batasPada: null,
  lewatBatas: false,
  persetujuanTerakhir: null,
  ...u,
});

/** Menjawab ketiga endpoint syarat, dan mencatat isi permintaannya. */
async function jawabSyarat(page: Page, awal: StatusSyarat) {
  const catatan = { status: 0, pengingat: 0, setujui: [] as unknown[] };
  let kini = awal;
  const jawab = () => ({ json: { message: "ok", data: kini } });
  await page.route(POLA_STATUS, (r) => {
    catatan.status++;
    // simulasi: status persetujuan bergantung pada env SYARAT_LAYANAN_VERSI
    // dan batas 14 hari di server, yang tidak dapat diatur dari spec.
    return r.fulfill(jawab());
  });
  await page.route(POLA_PENGINGAT, (r) => {
    catatan.pengingat++;
    const kiniMs = Date.now();
    if (kini.perluPersetujuan && !kini.diingatkanPada)
      kini = { ...kini, diingatkanPada: new Date(kiniMs).toISOString(), batasPada: new Date(kiniMs + 14 * SEHARI).toISOString() };
    // simulasi: sama dengan status; hitungan 14 hari dimulai di server.
    return r.fulfill(jawab());
  });
  await page.route(POLA_SETUJUI, (r) => {
    catatan.setujui.push(r.request().postDataJSON());
    kini = status({ perluPersetujuan: false });
    // simulasi: sama dengan status; server menolak versi selain env-nya.
    return r.fulfill(jawab());
  });
  return catatan;
}

test.describe("Syarat layanan, versi belum diisi", () => {
  test.skip(VERSI_SYARAT !== null, "VERSI_SYARAT sudah terisi");

  test("laman 404, tanpa tautan dan kotak persetujuan, dan pendaftaran tetap terbuka", async ({ page }) => {
    expect((await page.goto("/syarat-layanan"))?.status()).toBe(404);
    for (const asal of ["/login", "/kebijakan-privasi", "/daftar"]) {
      await page.goto(asal);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator('a[href="/syarat-layanan"]'), asal).toHaveCount(0);
    }
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Daftar", exact: true })).toBeEnabled();
  });

  test("Owner masuk tanpa permintaan status maupun dialog", async ({ page }) => {
    const catatan = await jawabSyarat(page, status({ lewatBatas: true }));
    await masuk(page);
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(catatan.status).toBe(0);
  });
});

test.describe("Syarat layanan, versi terisi", () => {
  test.skip(VERSI_SYARAT === null, "menunggu teks final syarat layanan (frontend-web#57)");

  test("laman terbuka tanpa login di HP dan desktop, tanpa harga dan tautan daftar", async ({ page }) => {
    for (const lebar of [LEBAR_UJI[0], LEBAR_UJI[2]]) {
      await page.setViewportSize({ width: lebar.width, height: lebar.height });
      expect((await page.goto("/syarat-layanan"))?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1, name: "Syarat Layanan Tachyon POS" })).toBeVisible();
      await tanpaGulirSamping(page, `/syarat-layanan (${lebar.nama})`);
    }
    await expect(page.locator('a[href^="/daftar"], a[href*="langganan"], a[href^="/dashboard"]')).toHaveCount(0);
    await expect(page.getByText(/Rp\s?\d/)).toHaveCount(0);
    for (const asal of ["/login", "/kebijakan-privasi", "/unduh"]) {
      await page.goto(asal);
      await expect(page.getByRole("link", { name: "Syarat Layanan" })).toHaveAttribute("href", "/syarat-layanan");
    }
  });

  test("daftar: tombol mati sebelum dicentang, lalu versi yang ditampilkan ikut terkirim", async ({ page }) => {
    const terkirim: { versiSyarat?: string }[] = [];
    await page.route(POLA_DAFTAR, (r) => {
      terkirim.push(r.request().postDataJSON());
      return r.fulfill({
        status: 409,
        json: { status: "error", code: "SYARAT_VERSI_BERUBAH", message: "Syarat layanan sudah berubah. Muat ulang halaman lalu baca versi terbarunya." },
      });
    });
    await page.goto("/daftar");
    await page.getByLabel("Email").fill("baru@contoh.test");
    await page.getByLabel("Password", { exact: true }).fill("Daftar1234");
    await page.getByLabel("Ulangi password").fill("Daftar1234");
    const kotak = page.getByRole("checkbox");
    const tombol = page.getByRole("button", { name: "Daftar", exact: true });
    await expect(kotak).not.toBeChecked();
    await expect(tombol).toBeDisabled();
    await page.getByLabel("Ulangi password").press("Enter");
    expect(terkirim, "Enter tidak melewati tombol yang mati").toEqual([]);
    await kotak.click();
    await tombol.click();
    // Versi server yang sudah berganti dijawab 409; pesannya meminta muat ulang.
    await expect(page.getByText(/Muat ulang halaman lalu baca versi terbarunya/)).toBeVisible();
    expect(terkirim.map((t) => t.versiSyarat)).toEqual([VERSI_SYARAT]);
  });

  test("Owner toko lama: Nanti saja sampai login berikutnya, lalu menyetujui", async ({ page }) => {
    const catatan = await jawabSyarat(page, status());
    await masuk(page);
    const dialog = page.getByRole("dialog", { name: "Syarat layanan Tachyon POS" });
    await expect(dialog.getByText(/Setujui paling lambat \d+ \S+ \d{4}/)).toBeVisible({ timeout: 15_000 });
    expect(catatan.pengingat).toBeGreaterThan(0);
    await dialog.getByRole("button", { name: "Nanti saja" }).click();
    await expect(dialog).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("button", { name: /^Pemberitahuan/ })).toBeVisible({ timeout: 15_000 });
    await page.waitForLoadState("networkidle");
    await expect(dialog, "muat ulang tidak memunculkannya lagi").toHaveCount(0);

    const tabBaru = await page.context().newPage();
    const catatanBaru = await jawabSyarat(tabBaru, status());
    await tabBaru.goto("/dashboard");
    await expect(tabBaru.getByRole("button", { name: /^Pemberitahuan/ })).toBeVisible({ timeout: 15_000 });
    await expect.poll(() => catatanBaru.status).toBeGreaterThan(0);
    await tabBaru.waitForLoadState("networkidle");
    await expect(tabBaru.getByRole("dialog", { name: "Syarat layanan Tachyon POS" }), "tab baru tidak memunculkannya lagi").toHaveCount(0);
    await tabBaru.close();

    await page.context().clearCookies();
    await masuk(page);
    await expect(dialog, "login berikutnya mengingatkan lagi").toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByRole("button", { name: "Setujui" })).toBeDisabled();
    await dialog.getByRole("checkbox").click();
    await dialog.getByRole("button", { name: "Setujui" }).click();
    await expect(page.getByText("Persetujuan syarat layanan tersimpan.")).toBeVisible();
    await expect(dialog).toHaveCount(0);
    expect(catatan.setujui).toEqual([{ versi: VERSI_SYARAT }]);
  });

  test("Owner di 3 hari terakhir diingatkan lagi esok harinya tanpa login ulang", async ({ page }) => {
    const kini = Date.now();
    await jawabSyarat(
      page,
      status({ diingatkanPada: new Date(kini - 12 * SEHARI).toISOString(), batasPada: new Date(kini + 2 * SEHARI).toISOString() }),
    );
    await masuk(page);
    const dialog = page.getByRole("dialog", { name: "Syarat layanan Tachyon POS" });
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await dialog.getByRole("button", { name: "Nanti saja" }).click();
    await expect(dialog).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("button", { name: /^Pemberitahuan/ })).toBeVisible({ timeout: 15_000 });
    await page.waitForLoadState("networkidle");
    await expect(dialog, "hari yang sama tidak muncul lagi").toHaveCount(0);

    // Hari menundanya dimundurkan satu hari, pengganti menunggu sampai besok.
    await page.evaluate((sehari) => {
      const kunci = "tachyon.syarat.ditunda";
      const [id, hari] = (localStorage.getItem(kunci) ?? "").split("|");
      localStorage.setItem(kunci, `${id}|${new Date(Date.parse(hari) - sehari).toISOString().slice(0, 10)}`);
    }, SEHARI);
    await page.reload();
    await expect(dialog, "esok harinya muncul lagi").toBeVisible({ timeout: 15_000 });
  });

  test("Owner sesudah 14 hari ditahan di setiap menu kecuali Akun Toko, di HP dan desktop", async ({ page }) => {
    const catatan = await jawabSyarat(page, status({ lewatBatas: true }));
    await masuk(page);
    const judul = page.getByRole("heading", { name: JUDUL_PENAHAN });
    await expect(judul).toBeVisible({ timeout: 15_000 });
    for (const lebar of [LEBAR_UJI[0], LEBAR_UJI[2]]) {
      await page.setViewportSize({ width: lebar.width, height: lebar.height });
      await page.goto("/dashboard/outlet/penjualan");
      await expect(judul).toBeVisible({ timeout: 15_000 });
      await tanpaGulirSamping(page, `penahan syarat (${lebar.nama})`);
    }
    await page.getByRole("link", { name: "menghapus akun dan toko" }).click();
    await expect(page.getByRole("button", { name: "Hapus akun", exact: true })).toBeVisible({ timeout: 15_000 });
    await expect(judul).toHaveCount(0);
    await page.getByRole("button", { name: /Ridho/ }).click();
    await expect(page.getByRole("menuitem", { name: "Keluar dari toko" })).toBeVisible();
    await page.keyboard.press("Escape");

    await page.goto("/dashboard/outlet/penjualan");
    await page.getByRole("checkbox").click();
    await page.getByRole("button", { name: "Setujui dan lanjutkan" }).click();
    await expect(judul).toHaveCount(0);
    expect(catatan.setujui).toEqual([{ versi: VERSI_SYARAT }]);
  });

  test("pengguna selain Owner tidak diingatkan, tidak ditahan, dan tidak meminta statusnya", async ({ page }) => {
    const catatan = await jawabSyarat(page, status({ lewatBatas: true }));
    await masuk(page);
    await masukBacaSaja(page);
    // Helper membuka dashboard sebagai Owner lebih dulu; yang dihitung hanya
    // permintaan sesudah pengguna lain masuk.
    catatan.status = 0;
    await page.goto("/dashboard/outlet/penjualan");
    await expect(page.getByRole("button", { name: /^Pemberitahuan/ })).toBeVisible({ timeout: 15_000 });
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { name: JUDUL_PENAHAN })).toHaveCount(0);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(catatan.status).toBe(0);
  });
});
