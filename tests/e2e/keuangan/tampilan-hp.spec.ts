import { expect, test, type Locator, type Page } from "@playwright/test";
import { login } from "../../helpers/transfer-uji";

/*
 * Tampilan laman Keuangan di lebar HP (perbaikan HP Keuangan, pratinjau Revisi 1
 * disetujui pemilik proyek 6 November 2026): kartu ringkasan dua kolom berjudul
 * pendek, tombol header Akun Kas bertumpuk penuh tanpa label terpotong, dan
 * halaman tidak menggulir ke samping. Sejak 12 November 2026 laman Keuangan
 * dibuka dari sub-menu Keuangan dan Laporan di sidebar, dan bar tab dibuang
 * (pemilik proyek). Skenario desktop memastikan tampilan sejak sm tidak ikut
 * berubah.
 */

const URL_AKUN = "/dashboard/outlet/keuangan/akunkas";
const URL_LABA_RUGI = "/dashboard/outlet/keuangan/ringkasanLabaRugi";
const HP = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 900 };

async function kotak(loc: Locator) {
  const k = await loc.boundingBox();
  expect(k, "elemen harus punya ukuran di layar").not.toBeNull();
  return k!;
}

/** Teks di dalam elemen tidak terpotong oleh truncate atau overflow tersembunyi. */
const tidakTerpotong = (loc: Locator) => loc.evaluate((el) => el.scrollWidth <= el.clientWidth);

async function bukaAkunKas(page: Page, ukuran: { width: number; height: number }) {
  await page.setViewportSize(ukuran);
  await login(page);
  await page.goto(URL_AKUN);
  await expect(page.getByRole("heading", { name: "Daftar Akun Kas & Bank" })).toBeVisible({
    timeout: 20_000,
  });
}

test.describe("tampilan laman Keuangan", () => {
  test("di lebar HP kartu ringkasan dan tombol Akun Kas tampil utuh tanpa bar tab dan tanpa gulir ke samping", async ({
    page,
  }) => {
    await bukaAkunKas(page, HP);

    await test.step("bar tab Keuangan tidak ada lagi", async () => {
      await expect(page.getByRole("navigation", { name: "Navigasi Keuangan" })).toHaveCount(0);
    });

    await test.step("kartu ringkasan dua kolom dengan judul pendek", async () => {
      const laba = page.getByText("Laba bersih", { exact: true });
      const saldo = page.getByText("Saldo kas total", { exact: true });
      await expect(laba).toBeVisible();
      await expect(saldo).toBeVisible();
      await expect(page.getByText("Saldo Kas Total", { exact: true })).toBeHidden();
      const kLaba = await kotak(laba);
      const kSaldo = await kotak(saldo);
      expect(Math.abs(kLaba.y - kSaldo.y), "kedua kartu sebaris").toBeLessThan(2);
      expect(kSaldo.x, "kartu kedua di kanan kartu pertama").toBeGreaterThan(kLaba.x + kLaba.width);
    });

    // Sejak TK4a (19 November 2026, menggantikan susunan bertumpuk KH1a):
    // kedua tombol sebaris, berbagi lebar isi sama rata, setinggi 32 px.
    await test.step("Pindah Dana dan Tambah Akun sebaris, berbagi lebar isi, 32 px, dan labelnya utuh", async () => {
      const tambah = page.getByRole("link", { name: "Tambah Akun" });
      const pindah = page.getByRole("link", { name: "Pindah Dana" });
      const kTambah = await kotak(tambah);
      const kPindah = await kotak(pindah);
      expect(Math.abs(kTambah.y - kPindah.y), "kedua tombol sebaris").toBeLessThan(2);
      expect(kTambah.x, "Tambah Akun di kanan Pindah Dana").toBeGreaterThan(kPindah.x + kPindah.width);
      // Lebar isi halaman diukur dari judul di atasnya, bukan dari lebar layar,
      // karena kerangka dashboard punya padding sendiri.
      const kJudul = await kotak(page.getByRole("heading", { name: "Daftar Akun Kas & Bank" }));
      expect(kJudul.width, "isi halaman di HP tidak disempitkan padding berlapis").toBeGreaterThanOrEqual(320);
      for (const [nama, k] of [
        ["Tambah Akun", kTambah],
        ["Pindah Dana", kPindah],
      ] as const) {
        expect(Math.round(k.height), `${nama} setinggi ukuran HP tombol aksi`).toBe(32);
      }
      expect(Math.abs(kTambah.width - kPindah.width), "lebar kedua tombol sama").toBeLessThan(2);
      expect(Math.abs(kPindah.x - kJudul.x), "Pindah Dana rata kiri dengan judul").toBeLessThan(2);
      expect(
        Math.abs(kTambah.x + kTambah.width - (kJudul.x + kJudul.width)),
        "Tambah Akun rata kanan dengan isi",
      ).toBeLessThan(2);
      expect(await tidakTerpotong(tambah.locator("span")), "label Tambah Akun utuh").toBe(true);
      expect(await tidakTerpotong(pindah.locator("span")), "label Pindah Dana utuh").toBe(true);
    });

    await test.step("halaman tidak menggulir ke samping", async () => {
      const lebar = await page.evaluate(() => ({
        isi: document.documentElement.scrollWidth,
        layar: window.innerWidth,
      }));
      expect(lebar.isi, "lebar isi tidak melebihi layar").toBeLessThanOrEqual(lebar.layar);
    });
  });

  test("di lebar HP isi laman Akun Kas dan Ringkasan Laba/Rugi selebar judul layout tanpa padding tambahan", async ({
    page,
  }) => {
    await page.setViewportSize(HP);
    await login(page);
    for (const url of [URL_AKUN, URL_LABA_RUGI]) {
      await page.goto(url);
      // Baris judul layout Keuangan selebar kolom layout; elemen pertama
      // halaman berada di pembungkus terakhir layout itu.
      const judul = page.getByRole("heading", { name: "Manajemen Keuangan" }).locator("..");
      await expect(judul).toBeVisible({ timeout: 20_000 });
      const isi = judul.locator("xpath=following-sibling::div[last()]/*[1]");
      await expect(isi).toBeVisible({ timeout: 20_000 });
      const kJudul = await kotak(judul);
      const kIsi = await kotak(isi);
      expect(Math.abs(kIsi.x - kJudul.x), `${url}: isi rata kiri dengan judul layout`).toBeLessThan(2);
      expect(Math.abs(kIsi.width - kJudul.width), `${url}: isi ${kIsi.width}px selebar judul ${kJudul.width}px`).toBeLessThan(2);
    }
  });

  test("di lebar desktop tampilan tetap: judul kartu lengkap, sub-menu sidebar aktif, dan tombol sebaris", async ({
    page,
  }) => {
    await bukaAkunKas(page, DESKTOP);
    await expect(page.getByText("Saldo Kas Total", { exact: true })).toBeVisible();
    await expect(page.getByText("Saldo kas total", { exact: true })).toBeHidden();

    // Laman Keuangan dibuka dari sub-menu sidebar (12 November 2026).
    await expect(page.getByRole("navigation", { name: "Navigasi Keuangan" })).toHaveCount(0);
    for (const nama of ["Penjualan", "Pengeluaran", "Akun Kas & Bank", "Mutasi Kas", "Belanja Stok", "Mesin Kasir"]) {
      await expect(page.getByRole("link", { name: nama, exact: true }), `sub-menu ${nama}`).toBeVisible();
    }
    await expect(page.getByRole("link", { name: "Akun Kas & Bank", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const kPindah = await kotak(page.getByRole("link", { name: "Pindah Dana" }));
    const kTambah = await kotak(page.getByRole("link", { name: "Tambah Akun" }));
    expect(Math.abs(kPindah.y - kTambah.y), "kedua tombol sebaris").toBeLessThan(2);
    expect(kTambah.x, "Tambah Akun di kanan Pindah Dana").toBeGreaterThan(kPindah.x);
  });

  // PW49 (temuan pemilik proyek di produksi, 2 Desember 2026): mulai 640 px
  // kedua tautan selebar baris karena w-full, sehingga Tambah Akun keluar
  // dari halaman (1710 sampai 2058 px di layar 1900 px, wadah berakhir di
  // 1698 px). Sesuai TK2a, mulai 640 px lebar tombol mengikuti teks dan
  // tombol terakhir rata kanan dengan isi.
  for (const lebar of [768, 1280, 1900]) {
    test(`di lebar ${lebar} px Pindah Dana dan Tambah Akun di dalam isi, Tambah Akun rata kanan, lebar mengikuti teks`, async ({
      page,
    }) => {
      await bukaAkunKas(page, { width: lebar, height: 900 });
      const pindah = page.getByRole("link", { name: "Pindah Dana" });
      const tambah = page.getByRole("link", { name: "Tambah Akun" });
      // Baris judul layout Keuangan selebar kolom isi (skenario HP di atas).
      const kIsi = await kotak(page.getByRole("heading", { name: "Manajemen Keuangan" }).locator(".."));
      const kPindah = await kotak(pindah);
      const kTambah = await kotak(tambah);
      const kananIsi = kIsi.x + kIsi.width;
      expect(Math.abs(kPindah.y - kTambah.y), "kedua tombol sebaris").toBeLessThan(2);
      expect(kTambah.x, "Tambah Akun di kanan Pindah Dana").toBeGreaterThanOrEqual(kPindah.x + kPindah.width);
      expect(kPindah.x, "Pindah Dana di dalam isi").toBeGreaterThanOrEqual(kIsi.x - 1);
      expect(
        Math.abs(kTambah.x + kTambah.width - kananIsi),
        `Tambah Akun berakhir di ${kTambah.x + kTambah.width} px, isi di ${kananIsi} px`,
      ).toBeLessThan(2);
      // Lebar mengikuti teks: isi tautan (ikon, jarak, label) ditambah
      // padding 24 px kiri dan kanan serta border, bukan selebar baris.
      for (const [nama, tautan, k] of [
        ["Pindah Dana", pindah, kPindah],
        ["Tambah Akun", tambah, kTambah],
      ] as const) {
        const lebarIsi = await tautan.evaluate((el) =>
          [...el.children].reduce((n, c) => n + c.getBoundingClientRect().width, 0),
        );
        expect(k.width, `${nama} ${k.width} px, isinya ${lebarIsi} px`).toBeLessThan(lebarIsi + 24 * 2 + 8 + 4);
        expect(await tidakTerpotong(tautan.locator("span")), `label ${nama} utuh`).toBe(true);
      }
      const gulir = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(gulir, "halaman tidak menggulir ke samping").toBeLessThanOrEqual(0);
    });
  }
});