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
 * - Dialog pengguna memperingatkan peran kelola stok tanpa lokasi kerja,
 *   dan lokasi kerja Gudang bagi peran tanpa read-dashboard-gudang (PW75).
 * - Staff dan Supervisor tidak membuka Aset, Tarif, dan Kategori Aset; Staff
 *   juga tidak membuka Metode Pembayaran (GR6b, PW135).
 */
/** Membuka grup sidebar bila masih tertutup; grup laman aktif sudah terbuka. */
async function bukaGrup(page: Page, nama: string) {
  const tombol = page.locator('[data-sidebar="sidebar"]').getByRole("button", { name: nama, exact: true });
  if ((await tombol.getAttribute("aria-expanded")) !== "true") await tombol.click();
}

const izinTemplate = (id: string) => ROLE_TEMPLATES.find((t) => t.id === id)!.permissions;

const PERAN_GUEST: PeranUji = {
  nama: "E2E Bawaan Guest",
  pin: "582923",
  deskripsi: "Peran uji berizin persis template Guest (PW60)",
  izin: (nama) => izinTemplate("guest").includes(nama),
  level: 5,
};

const PERAN_STAFF: PeranUji = {
  nama: "E2E Bawaan Staff",
  pin: "582926",
  deskripsi: "Peran uji berizin persis template Staff (PW135)",
  izin: (nama) => izinTemplate("staff").includes(nama),
  level: 10,
};

const PERAN_KASIR: PeranUji = {
  nama: "E2E Bawaan Kasir",
  pin: "582924",
  deskripsi: "Peran uji berizin persis template Kasir (PW60)",
  izin: (nama) => izinTemplate("kasir").includes(nama),
  level: 20,
};

const PERAN_SUPERVISOR: PeranUji = {
  nama: "E2E Bawaan Supervisor",
  pin: "582925",
  deskripsi: "Peran uji berizin persis template Supervisor (PW75)",
  izin: (nama) => izinTemplate("supervisor").includes(nama),
  level: 40,
};

const PESAN_TANPA_IZIN = /Anda tidak memiliki izin membuka/;
const PESAN_PERAN_KASIR = "Halaman ini tidak termasuk peran kasir. Minta Owner mengubah peran Anda bila Anda perlu membukanya.";
const PESAN_PERAN_KEUANGAN = "Peran Anda hanya untuk membaca Keuangan dan Laporan. Minta Owner menambahkan izin bila Anda perlu membuka halaman ini.";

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

    for (const rute of ["/dashboard/outlet/diskon", "/dashboard/outlet"]) {
      await page.goto(rute);
      await expect(page.getByText(PESAN_TANPA_IZIN), rute).toBeVisible();
      expect(new URL(page.url()).pathname, rute).toBe(rute);
    }
  });

  test("hanya Penjualan, Ringkasan Laba/Rugi, dan Profil; menu dan laman lain tertutup (GR11a)", async ({ page }) => {
    test.setTimeout(120_000);
    await login(page);
    await masukSebagai(page, PERAN_GUEST);
    await page.goto("/dashboard/outlet/penjualan");
    await expect(page.getByRole("heading", { name: "Data Penjualan" })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("button", { name: "Buat Penjualan" }), "tanpa create-penjualan").toHaveCount(0);

    const sidebar = page.locator('[data-sidebar="sidebar"]');
    await bukaGrup(page, "Keuangan");
    await expect(sidebar.getByText("Penjualan", { exact: true })).toBeVisible();
    await bukaGrup(page, "Laporan");
    await expect(sidebar.getByText("Ringkasan Laba/Rugi", { exact: true })).toBeVisible();
    for (const menu of ["Akun Kas & Bank", "Mutasi Kas", "Arus Kas", "Pembayaran per Metode", "Pengaturan Outlet"]) {
      await expect(sidebar.getByText(menu, { exact: true }), menu).toHaveCount(0);
    }

    await sidebar.getByText("Ringkasan Laba/Rugi", { exact: true }).click();
    await page.waitForURL("**/dashboard/outlet/keuangan/ringkasanLabaRugi");
    await expect(page.getByText(PESAN_PERAN_KEUANGAN)).toHaveCount(0);

    for (const rute of [
      "/dashboard/outlet/keuangan/akunkas",
      "/dashboard/outlet/keuangan/akunkas/pindahDana",
      "/dashboard/outlet/keuangan/mutasiArusKas",
      "/dashboard/outlet/keuangan/arusKas",
      "/dashboard/outlet/keuangan/pembayaranMetode",
      "/dashboard/outlet/pengaturan",
      "/dashboard/outlet/pengaturan/toko",
      "/dashboard/outlet/pengaturan/metodePembayaran",
      "/dashboard/outlet/reservasi/aset",
    ]) {
      const diminta: string[] = [];
      const catat = (r: { url: () => string }) => {
        // GET /tenant/:id dipanggil kerangka aplikasi (nama toko di sidebar) di setiap laman.
        if (/\/api\/(akunkas|laporan|jurnaltransfer|metodepembayaran|aset)/i.test(r.url())) diminta.push(r.url());
      };
      await page.goto(rute);
      page.on("request", catat);
      // Izin keduanya tidak dipegang Guest, sehingga pesannya menyebut izin
      // yang dibutuhkan (GR6b), bukan batas peran baca keuangan.
      const pesan = /metodePembayaran|reservasi/.test(rute) ? PESAN_TANPA_IZIN : PESAN_PERAN_KEUANGAN;
      await expect(page.getByText(pesan), rute).toBeVisible({ timeout: 20_000 });
      await page.waitForLoadState("networkidle");
      page.off("request", catat);
      expect(new URL(page.url()).pathname, rute).toBe(rute);
      expect(diminta, `${rute}: data laman tidak diminta`).toEqual([]);
    }
  });
});

test.describe("template Kasir", () => {
  test("Dashboard outlet lengkap kecuali status staf; Laporan tertutup; Sesi Booking, master reservasi, dan Membership terbuka (GR12a)", async ({ page }) => {
    test.setTimeout(150_000);
    await login(page);
    await masukSebagai(page, PERAN_KASIR);
    const labaRugi = page.waitForResponse((r) => /\/api\/laporan\/laba-rugi/.test(r.url()) && r.request().method() === "GET");
    await page.goto("/dashboard/outlet");
    expect((await labaRugi).status(), "laba rugi dashboard terbaca dengan read-laporan").toBe(200);
    for (const judul of ["Omzet Hari Ini", "Transaksi Hari Ini", "Laba Bersih (Kemarin)", "HPP (Kemarin)", "Pendapatan Bulan Ini"]) {
      await expect(page.getByText(judul, { exact: true }).first(), judul).toBeVisible({ timeout: 20_000 });
    }
    await expect(page.getByText("Status Venue", { exact: true })).toBeVisible();

    const sidebar = page.locator('[data-sidebar="sidebar"]');
    await expect(sidebar.getByText("Laporan", { exact: true })).toHaveCount(0);
    for (const menu of ["Sesi Booking & Reservasi", "Membership"]) {
      await expect(sidebar.getByText(menu, { exact: true }).first(), menu).toBeVisible();
    }
    for (const rute of [
      "/dashboard/outlet/keuangan/ringkasanLabaRugi",
      "/dashboard/outlet/keuangan/arusKas",
      "/dashboard/outlet/keuangan/pembayaranMetode",
    ]) {
      await page.goto(rute);
      await expect(page.getByText(PESAN_PERAN_KASIR), rute).toBeVisible({ timeout: 20_000 });
      expect(new URL(page.url()).pathname, rute).toBe(rute);
    }

    // Terbuka tanpa penolakan dan tanpa 401/403; tombol tambah tampil, hapus master tidak.
    for (const rute of [
      "/dashboard/outlet/reservasi",
      "/dashboard/outlet/reservasi/buatReservasi",
      "/dashboard/outlet/reservasi/aset",
      "/dashboard/outlet/reservasi/aset/buatAset",
      "/dashboard/outlet/reservasi/tarif",
      "/dashboard/outlet/reservasi/tarif/buatTarif",
      "/dashboard/outlet/reservasi/tipeAset",
      "/dashboard/outlet/reservasi/tipeAset/buatTipeAset",
      "/dashboard/outlet/membership",
    ]) {
      const tolak: string[] = [];
      const catat = (r: { url: () => string; status: () => number }) => {
        if (/\/api\//.test(r.url()) && [401, 403].includes(r.status())) tolak.push(`${r.status()} ${r.url()}`);
      };
      page.on("response", catat);
      await page.goto(rute);
      await expect(page.getByRole("heading", { level: 1 }).first(), rute).toBeVisible({ timeout: 20_000 });
      await page.waitForLoadState("networkidle");
      page.off("response", catat);
      await expect(page.getByText(PESAN_TANPA_IZIN), rute).toHaveCount(0);
      await expect(page.getByText(PESAN_PERAN_KASIR), rute).toHaveCount(0);
      expect(tolak, rute).toEqual([]);
    }
  });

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

test.describe("data induk booking dan metode pembayaran (GR6b, PW135)", () => {
  const MASTER = ["aset", "tarif", "tipeAset"].map((m) => `/dashboard/outlet/reservasi/${m}`);
  const METODE = "/dashboard/outlet/pengaturan/metodePembayaran";

  for (const { peran, tutup, metode } of [
    { peran: PERAN_STAFF, tutup: [...MASTER, METODE], metode: false },
    { peran: PERAN_SUPERVISOR, tutup: MASTER, metode: true },
  ]) {
    test(`${peran.nama}: laman tertutup tanpa permintaan data, Status Venue tetap tampil`, async ({ page }) => {
      test.setTimeout(120_000);
      await login(page);
      await masukSebagai(page, peran);

      const aset = page.waitForResponse((r) => /\/api\/aset(\?|$)/.test(r.url()) && r.request().method() === "GET");
      await page.goto("/dashboard/outlet");
      await expect(page.getByText("Status Venue", { exact: true })).toBeVisible({ timeout: 20_000 });
      expect((await aset).status(), "panel Status Venue membaca aset").toBe(200);

      for (const rute of tutup) {
        const diminta: string[] = [];
        const catat = (r: { url: () => string }) => {
          if (/\/api\/(aset|tarif|tipeaset|metodepembayaran)(\/|\?|$)/i.test(r.url())) diminta.push(r.url());
        };
        await page.goto("/dashboard/profil");
        await page.waitForLoadState("networkidle");
        page.on("request", catat);
        await page.goto(rute);
        await expect(page.getByText(PESAN_TANPA_IZIN), rute).toBeVisible({ timeout: 20_000 });
        await page.waitForLoadState("networkidle");
        page.off("request", catat);
        expect(diminta, `${rute}: data laman tidak diminta`).toEqual([]);
      }

      await page.goto("/dashboard/outlet/pengaturan");
      await expect(page.getByText("Profil Toko", { exact: true }).first()).toBeVisible({ timeout: 20_000 });
      await expect(page.getByRole("main").getByText("Metode Pembayaran", { exact: true })).toHaveCount(metode ? 1 : 0);
    });
  }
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

  test("peringatan lokasi kerja Gudang bagi peran tanpa ruang gudang (PW75)", async ({ page }) => {
    test.setTimeout(90_000);
    await login(page);
    await siapkanPeran(page, PERAN_KASIR);
    await siapkanPeran(page, PERAN_SUPERVISOR);
    await page.goto("/dashboard/outlet/pengguna");
    await expect(page.getByRole("heading", { name: /kelola pengguna/i })).toBeVisible();
    await page.getByRole("button", { name: /tambah pengguna/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const peringatan = dialog.getByText(
      "Posisi ini tidak dapat membuka ruang gudang, sehingga pengguna berlokasi kerja Gudang hanya dapat membuka Profil.",
    );
    const pilih = async (isian: string, opsi: string | RegExp) => {
      await dialog.getByRole("combobox", { name: isian }).click();
      await page.getByRole("option", { name: opsi }).first().click();
    };

    // Kasir tidak memegang read-dashboard-gudang: Gudang memunculkan peringatan.
    await pilih("Peran / Role", PERAN_KASIR.nama);
    await expect(peringatan).toHaveCount(0);
    await pilih("Lokasi Kerja", /\(Gudang\)$/);
    await expect(peringatan).toBeVisible();
    // Outlet dan Tidak dibatasi tidak memunculkannya.
    await pilih("Lokasi Kerja", /\(Outlet\)$/);
    await expect(peringatan).toHaveCount(0);
    await pilih("Lokasi Kerja", /\(Gudang\)$/);
    await expect(peringatan).toBeVisible();
    await pilih("Lokasi Kerja", "Tidak dibatasi");
    await expect(peringatan).toHaveCount(0);
    // Supervisor memegang read-dashboard-gudang: Gudang tanpa peringatan.
    await pilih("Lokasi Kerja", /\(Gudang\)$/);
    await pilih("Peran / Role", PERAN_SUPERVISOR.nama);
    await expect(peringatan).toHaveCount(0);
    // Peringatan tidak menahan simpan: tombol simpan tetap aktif.
    await pilih("Peran / Role", PERAN_KASIR.nama);
    await expect(peringatan).toBeVisible();
    await expect(dialog.getByRole("button", { name: /simpan/i })).toBeEnabled();
  });
});
