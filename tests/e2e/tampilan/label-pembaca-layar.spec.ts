import { test, expect, type Page } from "@playwright/test";
import { BASIS, bukaDenganAuth, login } from "../../helpers/transfer-uji";
import { kontrolTanpaLabel, pelanggaranNama } from "../../helpers/aksesibel-uji";

/*
 * Label pembaca layar untuk tombol ikon dan pilihan form (PW40, uji
 * produksi 30 November 2026 butir 6; keputusan NA1a sampai NA6a di
 * modul/ui-ux.md). Setiap halaman yang diperbaiki diperiksa dengan aturan
 * nama axe-core dan pemeriksaan label tersambung (tests/helpers/aksesibel-uji.ts),
 * dalam keadaan tertutup lalu dengan popover dan dialog utamanya terbuka.
 * Nama yang dibacakan dibuktikan lewat getByRole({ name }) dan getByLabel.
 */

async function bersih(page: Page, lingkup?: string) {
  await expect.poll(async () => pelanggaranNama(page, lingkup), { message: "aturan nama axe", timeout: 10_000 }).toEqual([]);
  expect(await kontrolTanpaLabel(page), "kontrol tanpa label tersambung").toEqual([]);
}

async function buka(page: Page, url: string) {
  await page.goto(BASIS + url);
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await page.waitForLoadState("networkidle").catch(() => {});
}

const HALAMAN = [
  "/dashboard/outlet/inventaris/produk/buatProduk",
  "/dashboard/outlet/inventaris/bahanBaku/buatBahanBaku",
  "/dashboard/outlet/inventaris/stok",
  "/dashboard/outlet/inventaris/stockOpname/buatStockOpname",
  "/dashboard/gudang/stockOpname/buatStockOpname",
  "/dashboard/outlet/keuangan/akunkas/buatAkunKas",
  "/dashboard/outlet/reservasi/aset/buatAset",
  "/dashboard/outlet/reservasi/tipeAset/buatTipeAset",
  "/dashboard/outlet/reservasi/tarif/buatTarif",
  "/dashboard/outlet/reservasi/buatReservasi",
  "/dashboard/outlet/pengaturan/roles/buatRole/kostum",
  "/dashboard/outlet/penjualan/buatPenjualan",
];

test.describe("Label pembaca layar (PW40)", () => {
  test.setTimeout(90_000);

  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  for (const url of HALAMAN) {
    test(`${url.replace("/dashboard/", "")}: tombol dan isian bernama`, async ({ page }) => {
      await buka(page, url);
      await bersih(page);
    });
  }

  test("daftar penjualan, produk, dan kategori: tombol menu Aksi bernama per baris (NA2a)", async ({ page }) => {
    for (const { url, pola } of [
      { url: "/dashboard/outlet/penjualan", pola: /^Aksi penjualan \S+/ },
      { url: "/dashboard/outlet/inventaris/produk", pola: /^Aksi produk \S+/ },
      { url: "/dashboard/outlet/inventaris/kategori", pola: /^Aksi kategori \S+/ },
    ]) {
      await buka(page, url);
      const aksi = page.getByRole("button", { name: pola });
      await expect(aksi.first(), url).toBeVisible({ timeout: 20_000 });
      const nama = await aksi.evaluateAll((el) => el.map((e) => e.getAttribute("aria-label")));
      expect(new Set(nama).size, `${url}: nama Aksi berbeda per baris`).toBe(nama.length);
      await bersih(page);
    }
  });

  test("HP 390 px: tombol Aksi di kartu daftar penjualan tetap bernama", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await buka(page, "/dashboard/outlet/penjualan");
    await expect(page.getByRole("button", { name: /^Aksi penjualan \S+/ }).first()).toBeVisible({ timeout: 20_000 });
    await bersih(page);
  });

  test("Buat Penjualan: pemilih bernama label, kotak cari dan hapus item bernama", async ({ page }) => {
    await buka(page, "/dashboard/outlet/penjualan/buatPenjualan");
    await expect(page.getByRole("combobox", { name: "Jenis Penjualan" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Pelanggan", exact: true })).toBeVisible();
    await page.getByRole("combobox", { name: "Produk", exact: true }).first().click();
    await expect(page.getByRole("combobox", { name: "Cari produk" })).toBeVisible();
    await pelanggaranNama(page, "[data-slot=popover-content]").then((v) => expect(v).toEqual([]));
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /tambah item/i }).click();
    await expect(page.getByRole("button", { name: "Hapus item #2" })).toBeVisible();
    await bersih(page);
  });

  test("Terima Pembayaran: Metode Pembayaran tersambung ke labelnya", async ({ page }) => {
    const auth = await bukaDenganAuth(page, BASIS + "/dashboard/outlet/penjualan");
    const res = await page.request.get("http://localhost:4000/api/penjualan?limit=100", { headers: { Authorization: auth() } });
    const daftar = ((await res.json()).data ?? []) as { id: string; statusBayar: string; statusPenjualan: string; sisaTagihan: number }[];
    const p = daftar.find((x) => x.statusBayar !== "PAID" && !["DRAFT", "VOID"].includes(x.statusPenjualan) && x.sisaTagihan > 0);
    test.skip(!p, "tidak ada penjualan Belum Bayar di 100 penjualan terakhir data uji");
    await buka(page, `/dashboard/outlet/penjualan/${p!.id}/pembayaran`);
    await expect(page.getByRole("combobox", { name: "Metode Pembayaran" })).toBeVisible();
    await expect(page.getByLabel("Jumlah Bayar (Rp)")).toBeVisible();
    await bersih(page);
  });

  test("Buat Produk: baris resep bernama Bahan Baku, Jumlah, dan Satuan", async ({ page }) => {
    await buka(page, "/dashboard/outlet/inventaris/produk/buatProduk");
    await expect(page.getByRole("combobox", { name: "Kategori" })).toBeVisible();
    await page.getByRole("button", { name: /tambah bahan/i }).click();
    await expect(page.getByRole("combobox", { name: "Bahan Baku" })).toBeVisible();
    await expect(page.getByRole("spinbutton", { name: "Jumlah" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Satuan" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Hapus bahan #1" })).toBeVisible();
    await page.getByRole("combobox", { name: "Bahan Baku" }).click();
    await expect(page.getByRole("combobox", { name: "Cari bahan baku" })).toBeVisible();
    await page.keyboard.press("Escape");
    await bersih(page);
  });

  test("Buat Reservasi: kelompok Durasi Sewa, status tombol durasi, dan pemilih bulan kalender", async ({ page }) => {
    await buka(page, "/dashboard/outlet/reservasi/buatReservasi");
    const durasi = page.getByRole("group", { name: "Durasi Sewa" });
    await expect(durasi).toBeVisible();
    const duaJam = durasi.getByRole("button", { name: "2 jam" });
    await duaJam.click();
    await expect(duaJam).toHaveAttribute("aria-pressed", "true");
    await expect(durasi.getByRole("button", { name: "1 jam" })).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByRole("combobox", { name: "Pilih Pelanggan Penyewa" })).toBeVisible();

    await page.getByRole("button", { name: /^Tanggal Fasilitas #1/ }).click();
    await expect(page.getByRole("combobox", { name: "Pilih bulan" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Pilih tahun" })).toBeVisible();
    await pelanggaranNama(page, "[data-slot=popover-content]").then((v) => expect(v).toEqual([]));
  });

  test("Tarif: kelompok Hari Aktif dan Rentang Waktu, label Aktifkan Tarif mengubah sekali", async ({ page }) => {
    await buka(page, "/dashboard/outlet/reservasi/tarif/buatTarif");
    await expect(page.getByRole("group", { name: "Hari Aktif" })).toBeVisible();
    await expect(page.getByRole("group", { name: "Rentang Waktu Berlaku" })).toBeVisible();
    const aktif = page.getByRole("checkbox", { name: "Aktifkan Tarif Ini" });
    const awal = await aktif.getAttribute("aria-checked");
    await page.locator('label[for="tarif-aktif"]').click();
    await expect(aktif, "klik label membalik tepat sekali").not.toHaveAttribute("aria-checked", awal!);
  });

  test("Peran kostum: kelompok Wewenang Menu Sistem", async ({ page }) => {
    await buka(page, "/dashboard/outlet/pengaturan/roles/buatRole/kostum");
    await expect(page.getByRole("group", { name: "Wewenang Menu Sistem" })).toBeVisible();
  });

  test("Tambah Pengguna: Hak Akses Platform grup radio yang dapat dipilih lewat keyboard", async ({ page }) => {
    await buka(page, "/dashboard/outlet/pengguna");
    await page.getByRole("button", { name: /tambah pengguna/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("button", { name: "Tutup" })).toBeVisible();
    const grup = dialog.getByRole("radiogroup", { name: "Hak Akses Platform" });
    await expect(grup.getByRole("radio")).toHaveCount(3);

    const web = grup.getByRole("radio", { name: "Web Backoffice" });
    await web.focus();
    await page.keyboard.press("Space");
    await expect(web).toHaveAttribute("aria-checked", "true");
    await expect(grup.getByRole("radio", { checked: true })).toHaveCount(1);

    const keduanya = grup.getByRole("radio", { name: "Keduanya" });
    await page.keyboard.press("Tab");
    await expect(keduanya).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(keduanya).toHaveAttribute("aria-checked", "true");
    await expect(web).toHaveAttribute("aria-checked", "false");

    await expect(dialog.getByRole("combobox", { name: "Peran / Role" })).toBeVisible();
    await expect(dialog.getByRole("combobox", { name: "Status" })).toBeVisible();
    await bersih(page, "[role=dialog]");
  });
});

test.describe("Label pembaca layar laman publik", () => {
  test("unduh (PW95): keadaan galat bawaan dev, tombol Coba lagi bernama", async ({ page }) => {
    // versi.json tidak ada di dev (disajikan Caddy di produksi), sehingga keadaan
    // galat yang tampil; keadaan berhasil diperiksa di spec unduh-android.
    // 404 dev dapat lambat saat mesin sibuk; tunggu jawabannya lebih dulu.
    const versi = page.waitForResponse((r) => r.url().endsWith("/berkas/android/versi.json"));
    await page.goto(BASIS + "/unduh");
    expect((await versi).status()).toBe(404);
    await expect(page.getByRole("button", { name: "Coba lagi" })).toBeVisible();
    await bersih(page, "body");
  });
});
