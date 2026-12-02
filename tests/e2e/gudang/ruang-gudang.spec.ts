import { test, expect, type Page } from "@playwright/test";
import { BASIS, JAWAB_GAGAL, login } from "../../helpers/transfer-uji";
import { cocok } from "../../helpers/reservasi-uji";
import { masukSebagai, masukTanpaLokasi } from "../../helpers/terkunci-uji";

/*
 * Spec ruang gudang: verifikasi gudang di layout, pilihan Ruang Gudang di
 * sidebar, galat memuat lokasi, dan tenant tanpa gudang. Sejak PW43 gudang
 * didaftarkan hanya lewat wizard /setup, sehingga halaman Setup Gudang
 * beserta skenario payload, koordinat, dan radiusnya dibuang; ruang tanpa
 * gudang menampilkan ajakan melengkapi setup di tempat. Tenant uji sudah
 * punya gudang, sehingga keadaan tanpa gudang dibentuk dari respons nyata
 * ("// simulasi:"), dan POST dijawab gagal agar tidak ada lokasi tersimpan.
 */

const URL_GUDANG = BASIS + "/dashboard/gudang";
const POLA_LOKASI = /\/api\/location(\?|$)/i;

async function simulasikanTanpaGudang(page: Page) {
  await page.route(POLA_LOKASI, async (route) => {
    const method = route.request().method();
    if (method === "POST") {
      await route.fulfill(JAWAB_GAGAL);
      return;
    }
    if (method !== "GET") {
      await route.continue();
      return;
    }
    const asli = await route.fetch();
    const body = await asli.json();
    const data = Array.isArray(body.data)
      ? body.data.filter((l: { tipe?: string }) => l.tipe !== "Gudang")
      : body.data;
    // simulasi: tenant tanpa gudang hanya ada bila gudang tenant uji dihapus, padahal gudang itu menyimpan stok
    await route.fulfill({ status: asli.status(), json: { ...body, data } });
  });
}

test.describe("Ruang gudang", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("halaman gudang tampil setelah lokasi gudang diverifikasi", async ({ page }) => {
    for (const url of [URL_GUDANG, URL_GUDANG + "/jurnalStok"]) {
      await page.goto(url, { waitUntil: "commit" });
      const res = await page.waitForResponse(cocok("GET", POLA_LOKASI));
      expect(res.status()).toBe(200);
      const daftar = ((await res.json()).data ?? []) as { tipe: string }[];
      expect(
        daftar.some((l) => l.tipe === "Gudang"),
        "tenant uji harus punya lokasi Gudang",
      ).toBe(true);
      await expect(page.getByText("Memverifikasi data Gudang...")).toHaveCount(0, {
        timeout: 15_000,
      });
      await expect(page).toHaveURL(url);
      await expect(page.getByText("Gudang Ops.")).toBeVisible();
    }
  });

  test("sidebar menawarkan Ruang Gudang tanpa Setup Gudang Baru", async ({ page }) => {
    await expect(page).toHaveURL(/\/dashboard\/outlet/);
    await page.getByText("Outlet Ops.").click();
    const ruang = page.getByRole("menuitem", { name: /ruang gudang/i });
    await expect(ruang).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("menuitem", { name: /setup gudang baru/i })).toHaveCount(0);
    await ruang.click();
    await page.waitForURL(URL_GUDANG);
    await expect(page.getByText("Gudang Ops.")).toBeVisible({ timeout: 15_000 });
  });

  test("layout menampilkan pesan dan tombol coba lagi saat lokasi gagal dimuat", async ({ page }) => {
    test.setTimeout(60_000);
    await page.route(POLA_LOKASI, async (route) => {
      if (route.request().method() === "GET") await route.fulfill(JAWAB_GAGAL);
      else await route.continue();
    });
    await page.goto(URL_GUDANG);
    await expect(page.getByText("Gagal Memuat Data Gudang")).toBeVisible({ timeout: 25_000 });
    await expect(page).toHaveURL(URL_GUDANG);
    await page.unroute(POLA_LOKASI);
    const tMuatUlang = page.waitForResponse(cocok("GET", POLA_LOKASI));
    await page.getByRole("button", { name: "Coba Lagi" }).click();
    expect((await tMuatUlang).status()).toBe(200);
    await expect(page.getByText("Gagal Memuat Data Gudang")).toHaveCount(0);
    await expect(page.getByText("Memverifikasi data Gudang...")).toHaveCount(0);
    await expect(page).toHaveURL(URL_GUDANG);
  });

  test("tenant tanpa gudang: ajakan Lengkapi setup ke wizard di tempat, tanpa Setup Gudang (PW43)", async ({ page }) => {
    await simulasikanTanpaGudang(page);
    try {
      await page.goto(URL_GUDANG);
      await expect(page.getByText("Setup Gudang belum selesai")).toBeVisible({ timeout: 20_000 });
      await expect(page.getByRole("link", { name: "Lengkapi setup" })).toHaveAttribute("href", "/setup");
      await expect(page).toHaveURL(URL_GUDANG);
      await page.getByText("Gudang Ops.").click();
      await expect(page.getByRole("menuitem", { name: /setup gudang baru/i })).toHaveCount(0);
    } finally {
      await page.unroute(POLA_LOKASI);
    }
  });
});
/*
 * Jalur layout gudang selain Owner (utang pengujian, sebelumnya hanya unit
 * tentukanAksesGudang): pengguna uji berperan level 90.
 */
test.describe("Ruang gudang bagi pengguna bukan Owner", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("tanpa read-location: ruang gudang terbuka tanpa memuat lokasi", async ({
    page,
  }) => {
    await masukTanpaLokasi(page);
    let mintaLokasi = 0;
    page.on("request", (r) => {
      if (r.method() === "GET" && POLA_LOKASI.test(r.url())) mintaLokasi += 1;
    });
    await page.goto(URL_GUDANG + "/stockOpname");
    await expect(page.getByRole("heading", { level: 1, name: "Stok Opname Gudang" })).toBeVisible({ timeout: 20_000 });
    expect(mintaLokasi, "GET /location tidak diminta tanpa read-location").toBe(0);
  });

  test("tanpa create-location dan tenant tanpa gudang: diminta menghubungi pemilik toko, tanpa tombol setup (PW43)", async ({
    page,
  }) => {
    await masukSebagai(page, {
      nama: "E2E Gudang Tanpa Buat Lokasi",
      pin: "864242",
      deskripsi: "Peran uji e2e: izin baca Owner tanpa create-location",
      izin: (n) => n.startsWith("read-"),
    });
    await simulasikanTanpaGudang(page);
    try {
      await page.goto(URL_GUDANG);
      await expect(page.getByText("Setup Gudang belum selesai")).toBeVisible({ timeout: 20_000 });
      await expect(page.getByText("Hubungi pemilik toko untuk melengkapi setup.")).toBeVisible();
      await expect(page.getByRole("link", { name: "Lengkapi setup" })).toHaveCount(0);
      await expect(page).toHaveURL(URL_GUDANG);
    } finally {
      await page.unroute(POLA_LOKASI);
    }
  });
});
