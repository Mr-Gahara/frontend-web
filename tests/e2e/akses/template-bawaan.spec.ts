import { expect, test, type Page } from "@playwright/test";
import { login } from "../../helpers/transfer-uji";
import { masukSebagai, siapkanPeran, type PeranUji } from "../../helpers/terkunci-uji";
import { ROLE_TEMPLATES } from "../../../lib/roleTemplates";

/**
 * Template peran bawaan sesudah PW60 (pemilik proyek, 5 Desember 2026),
 * dengan peran uji yang izinnya persis template:
 * - Guest tidak lagi terpental ke Profil: /dashboard mengarah ke laman
 *   ruang outlet pertama yang boleh dibukanya, Dashboard outlet dan Promo &
 *   Diskon tertutup, dan daftar penjualan terkunci ke outlet tenant lewat
 *   /location/current tanpa read-location (backend B397).
 * - Kasir membuka Stok, Bahan Baku, dan Stock Opname outlet tanpa
 *   read-location, tanpa meminta daftar lokasi, dengan aksi menurut izinnya.
 * - Dialog pengguna memperingatkan peran kelola stok tanpa lokasi kerja.
 */
const izinTemplate = (id: string) => ROLE_TEMPLATES.find((t) => t.id === id)!.permissions;

const PERAN_GUEST: PeranUji = {
  nama: "E2E Bawaan Guest",
  pin: "582923",
  deskripsi: "Peran uji berizin persis template Guest (PW60)",
  izin: (nama) => izinTemplate("guest").includes(nama),
  level: 5,
};

const PERAN_KASIR: PeranUji = {
  nama: "E2E Bawaan Kasir",
  pin: "582924",
  deskripsi: "Peran uji berizin persis template Kasir (PW60)",
  izin: (nama) => izinTemplate("kasir").includes(nama),
  level: 20,
};

const PESAN_TANPA_IZIN = /Anda tidak memiliki izin membuka/;

/** Mencatat permintaan daftar lokasi (GET /api/location tanpa /current dan id). */
function catatDaftarLokasi(page: Page): string[] {
  const tercatat: string[] = [];
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (r.method() === "GET" && /^\/api\/location\/?$/.test(u.pathname)) tercatat.push(u.pathname + u.search);
  });
  return tercatat;
}

test.describe("template Guest", () => {
  test("mendarat di Penjualan, bukan Profil; Dashboard outlet dan Promo & Diskon tertutup", async ({ page }) => {
    test.setTimeout(90_000);
    await login(page);
    await masukSebagai(page, PERAN_GUEST);

    const daftarLokasi = catatDaftarLokasi(page);
    const penjualan = page.waitForResponse(
      (r) => /\/api\/penjualan\?/.test(r.url()) && r.request().method() === "GET" && /locationID=/.test(r.url()),
    );
    await page.goto("/dashboard");
    await page.waitForURL("**/dashboard/outlet/penjualan");
    const respons = await penjualan;
    expect(respons.status(), "daftar penjualan terkunci ke outlet tenant").toBe(200);
    expect(daftarLokasi, "daftar lokasi tidak diminta tanpa read-location").toEqual([]);

    const sidebar = page.locator('[data-sidebar="sidebar"]');
    await expect(sidebar.getByText("Keuangan", { exact: true })).toBeVisible();
    await expect(sidebar.getByText("Promo & Diskon", { exact: true })).toHaveCount(0);
    await expect(sidebar.getByText("Dashboard", { exact: true })).toHaveCount(0);

    // Laman lain yang diizinkan terbuka tanpa terpental.
    await sidebar.getByText("Keuangan", { exact: true }).click();
    await sidebar.getByText("Akun Kas & Bank", { exact: true }).click();
    await page.waitForURL("**/dashboard/outlet/keuangan/akunkas");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.waitForTimeout(1500);
    expect(new URL(page.url()).pathname).toBe("/dashboard/outlet/keuangan/akunkas");

    for (const rute of ["/dashboard/outlet/diskon", "/dashboard/outlet"]) {
      await page.goto(rute);
      await expect(page.getByText(PESAN_TANPA_IZIN), rute).toBeVisible();
      expect(new URL(page.url()).pathname, rute).toBe(rute);
    }
  });
});

test.describe("template Kasir", () => {
  test("membuka stok, bahan baku, dan stock opname outlet tanpa read-location, dengan aksi menurut izin", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await login(page);
    await masukSebagai(page, PERAN_KASIR);
    const daftarLokasi = catatDaftarLokasi(page);

    const stok = page.waitForResponse(
      (r) => /\/api\/inventory\?/.test(r.url()) && /locationID=/.test(r.url()) && r.request().method() === "GET",
    );
    await page.goto("/dashboard/outlet/inventaris/stok");
    expect((await stok).status(), "stok outlet terbaca").toBe(200);
    await expect(page.getByText(PESAN_TANPA_IZIN)).toHaveCount(0);
    const menu = page.getByRole("button", { name: "Buka menu" }).first();
    if (await menu.count()) {
      await menu.click();
      await expect(page.getByRole("menuitem", { name: "Ubah batas minimum" })).toBeVisible();
      await expect(page.getByRole("menuitem", { name: "Sesuaikan stok" })).toBeVisible();
      await page.keyboard.press("Escape");
    }

    const bahan = page.waitForResponse(
      (r) => /\/api\/inventory\?/.test(r.url()) && /locationID=/.test(r.url()) && r.request().method() === "GET",
    );
    await page.goto("/dashboard/outlet/inventaris/bahanBaku");
    expect((await bahan).status(), "bahan baku outlet terbaca").toBe(200);
    await expect(page.getByRole("heading", { name: "Bahan Baku" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Tambah Bahan Baru/ })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Buka menu" }), "tanpa Edit dan Hapus bahan").toHaveCount(0);

    await page.goto("/dashboard/outlet/inventaris/stockOpname");
    await expect(page.getByRole("button", { name: /Buat Opname Baru/ })).toBeVisible();
    await expect(page.getByText(PESAN_TANPA_IZIN)).toHaveCount(0);

    expect(daftarLokasi, "daftar lokasi tidak diminta tanpa read-location").toEqual([]);
  });
});

test.describe("sidebar di laman gudang yang ditolak", () => {
  test("Kasir tanpa akses ruang gudang tetap melihat menu outlet, bukan menu gudang (PW64)", async ({ page }) => {
    test.setTimeout(90_000);
    await login(page);
    await masukSebagai(page, PERAN_KASIR);
    // Penjualan sebagai jangkar berizin sebelum laman yang ditolak.
    await page.goto("/dashboard/outlet/penjualan");
    const sidebar = page.locator('[data-sidebar="sidebar"]');
    await expect(sidebar.getByText("Keuangan", { exact: true })).toBeVisible();

    // Barang Gudang menuntut read-location yang tidak dipegang Kasir, sehingga
    // gerbang rute menolaknya di tempat tanpa pengalihan.
    await page.goto("/dashboard/gudang/inventaris");
    await expect(page.getByText(PESAN_TANPA_IZIN)).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/dashboard/gudang/inventaris");
    await expect(sidebar.getByText("Keuangan", { exact: true })).toBeVisible();
    await expect(sidebar.getByText("Dashboard WMS", { exact: true })).toHaveCount(0);
    await expect(sidebar.getByText("Outlet Ops.", { exact: true })).toBeVisible();
  });
});

test.describe("dialog pengguna", () => {
  test("peringatan lokasi kerja untuk peran kelola stok tanpa lokasi kerja", async ({ page }) => {
    test.setTimeout(90_000);
    await login(page);
    await siapkanPeran(page, PERAN_KASIR);
    await page.goto("/dashboard/outlet/pengguna");
    await expect(page.getByRole("heading", { name: /kelola pengguna/i })).toBeVisible();
    await page.getByRole("button", { name: /tambah pengguna/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const peringatan = dialog.getByText("Isi lokasi kerja Outlet agar pengguna ini hanya mengelola stok outlet.");
    await dialog.getByRole("combobox", { name: "Peran / Role" }).click();
    await page.getByRole("option", { name: PERAN_KASIR.nama }).click();
    await expect(peringatan).toBeVisible();

    await dialog.getByRole("combobox", { name: "Lokasi Kerja" }).click();
    await page.getByRole("option", { name: /\(Outlet\)$/ }).first().click();
    await expect(peringatan).toHaveCount(0);

    await dialog.getByRole("combobox", { name: "Lokasi Kerja" }).click();
    await page.getByRole("option", { name: "Tidak dibatasi" }).click();
    await expect(peringatan).toBeVisible();
  });
});
