import { test, expect, Page } from "@playwright/test";
import { BASIS, api, bukaDenganAuth } from "../../../helpers/transfer-uji";
import { siapkanFixture } from "../../../helpers/penjualan-uji";
import { masukSebagai, type PeranUji } from "../../../helpers/terkunci-uji";
import { masuk } from "../../../helpers/masuk-uji";
import { tanpaLuberWadah } from "../../../helpers/tata-letak-uji";

// ============================================================
// HELPER: Login
// ============================================================
async function login(page: Page) {
  await masuk(page);
}

// ============================================================
// HELPER: Navigasi ke halaman daftar produk
// ============================================================
async function bukaHalamanProduk(page: Page) {
  await page.goto("http://localhost:3000/dashboard/outlet/inventaris/produk");
  await expect(
    page.getByRole("heading", { name: /data produk/i }),
  ).toBeVisible();
}

// ============================================================
// HELPER: Navigasi ke halaman buat produk baru
// ============================================================
async function bukaBuatProduk(page: Page) {
  await page.getByRole("button", { name: /tambah produk/i }).click();
  await page.waitForURL("**/inventaris/produk/buatProduk");
  await expect(
    page.getByRole("heading", { name: /tambah produk/i }),
  ).toBeVisible();
}

// ============================================================
// HELPER: Isi field dasar form produk (nama, kategori, harga)
// ============================================================
async function isiFormDasarProduk(
  page: Page,
  opts: {
    nama: string;
    hargaDasar?: string;
    hargaJual?: string;
    keterangan?: string;
  },
) {
  await page.getByLabel(/nama produk/i).fill(opts.nama);

  // Pilih kategori pertama yang tersedia
  await page.getByRole("combobox").first().click();
  await page.getByRole("option").first().click();

  if (opts.hargaDasar) {
    // Input harga pakai keyboard karena ada formatting rupiah
    const inputDasar = page.getByLabel(/harga dasar/i);
    await inputDasar.click();
    await inputDasar.fill(opts.hargaDasar);
    await inputDasar.blur();
  }

  if (opts.hargaJual) {
    const inputJual = page.getByLabel(/harga jual/i);
    await inputJual.click();
    await inputJual.fill(opts.hargaJual);
    await inputJual.blur();
  }

  if (opts.keterangan) {
    await page.getByLabel(/keterangan/i).fill(opts.keterangan);
  }
}

// ============================================================
// HELPER: Tambah produk baru sampai berhasil, kembali ke list
// ============================================================
async function tambahProdukBaru(page: Page, nama: string): Promise<void> {
  await bukaBuatProduk(page);
  await isiFormDasarProduk(page, {
    nama,
    hargaDasar: "10000",
    hargaJual: "15000",
  });
  await page.getByRole("button", { name: /simpan produk baru/i }).click();
  await expect(
    page.getByText(/produk baru berhasil ditambahkan/i),
  ).toBeVisible();
  await page.waitForURL("**/inventaris/produk");
}

// ============================================================
// HELPER: Klik tombol aksi di baris tabel (ikon tanpa label)
// ============================================================
async function klikTombolAksiProduk(row: ReturnType<Page["getByRole"]>) {
  const aksiCell = row.getByRole("cell").last();
  await aksiCell.getByRole("button").click();
}

// ============================================================
// HELPER: Pemicu pemilih bahan baku di baris resep yang belum terisi.
// Dipilih lewat teks yang tampil, bukan urutan combobox
// (docs/referensi/playwright.md, Catatan Playwright).
// ============================================================
const pemilihBahan = (page: Page) =>
  page.getByRole("combobox").filter({ hasText: /pilih bahan/i });

// ============================================================
// HELPER: Hapus produk via tabel (untuk cleanup)
// ============================================================
async function hapusProduk(page: Page, nama: string) {
  const searchInput = page.getByPlaceholder(/cari nama produk/i);
  await searchInput.clear();
  await searchInput.fill(nama);

  const row = page.getByRole("row", { name: new RegExp(nama, "i") }).first();
  await expect(row).toBeVisible();
  await klikTombolAksiProduk(row);

  await page.getByRole("menuitem", { name: /hapus produk/i }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.getByRole("button", { name: /^hapus$/i }).click();
  await expect(page.getByText(/produk berhasil dihapus/i)).toBeVisible();
}

// ============================================================
// TEST SUITE
// ============================================================
test.describe("E2E - Manajemen Produk (CRUD + Business Logic)", () => {
  test.setTimeout(120000);

  test("HP 390 px: tab Semua Produk dan Stok Kritis tidak keluar dari layar (LT9a)", async ({ page }) => {
    await login(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await bukaHalamanProduk(page);
    const tab = page.getByRole("button", { name: "Stok Kritis" });
    await expect(tab).toBeVisible();
    expect((await tab.boundingBox())!.x + (await tab.boundingBox())!.width).toBeLessThanOrEqual(390);
    await tanpaLuberWadah(page, "data produk 390 px");
  });

  test("?tab=stok-kritis membuka tab Stok Kritis yang disaring server, dan Semua Produk menghapusnya dari URL (LN16a)", async ({
    page,
  }) => {
    await login(page);
    await page.goto("/dashboard/outlet/inventaris/produk?tab=stok-kritis", { waitUntil: "commit" });
    const r = await page.waitForResponse(
      (x) => x.request().method() === "GET" && /\/api\/produk\?/.test(x.url()) && new URL(x.url()).searchParams.get("stokKritis") === "true",
    );
    const isi = (await r.json()) as { data: { isStokKritis?: boolean }[] };
    expect(isi.data.every((p) => p.isStokKritis === true), "server hanya mengirim produk kritis").toBe(true);
    await expect(page.getByRole("button", { name: "Stok Kritis" })).toHaveClass(/bg-rose-500/);

    const tSemua = page.waitForResponse(
      (x) => x.request().method() === "GET" && /\/api\/produk\?/.test(x.url()) && !new URL(x.url()).searchParams.has("stokKritis"),
    );
    await page.getByRole("button", { name: "Semua Produk" }).click();
    await tSemua;
    await expect(page).toHaveURL(/\/dashboard\/outlet\/inventaris\/produk$/);
  });

  // Bug cache rute Next.js 16.2.3 (vercel/next.js#94144, PW114). Hanya merah
  // terhadap hasil build; next dev tidak menyimpan rute statis.
  test("sesudah ?tab=stok-kritis, menu Produk Jualan membuka Semua Produk tanpa parameter lama (PW114)", async ({ page }) => {
    await login(page);
    await page.goto("/dashboard/outlet/inventaris/produk?tab=stok-kritis", { waitUntil: "commit" });
    await expect(page.getByRole("button", { name: "Stok Kritis" })).toHaveClass(/bg-rose-500/);
    await page.getByRole("link", { name: "Kategori", exact: true }).click();
    await page.waitForURL("**/inventaris/kategori");
    await page.getByRole("link", { name: "Produk Jualan", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Data Produk" })).toBeVisible();
    await expect(page).toHaveURL(/\/dashboard\/outlet\/inventaris\/produk$/);
    await expect(page.getByRole("button", { name: "Stok Kritis" })).not.toHaveClass(/bg-rose-500/);
  });

  // ----------------------------------------------------------
  // [1] HAPPY PATH: Tambah produk sederhana (tanpa resep)
  // ----------------------------------------------------------
  test("happy path: tambah produk baru tanpa resep → muncul di tabel", async ({
    page,
  }) => {
    const namaProduk = `Produk E2E Test Polos ${Date.now()}`;

    await test.step("Login dan navigasi", async () => {
      await login(page);
      await bukaHalamanProduk(page);
    });

    await test.step("Buat produk baru", async () => {
      await tambahProdukBaru(page, namaProduk);
    });

    await test.step("Verifikasi produk muncul di tabel", async () => {
      const searchInput = page.getByPlaceholder(/cari nama produk/i);
      await searchInput.fill(namaProduk);
      await expect(
        page.getByRole("row", { name: new RegExp(namaProduk, "i") }),
      ).toBeVisible();
    });

    await test.step("Cleanup", async () => {
      await hapusProduk(page, namaProduk);
    });
  });

  test("stok minimal: produk berstok di bawah batas ditandai Kritis dan tampil di tab Stok Kritis (B237)", async ({
    page,
  }) => {
    const namaProduk = `Produk E2E Kritis ${Date.now()}`;
    await login(page);
    await bukaHalamanProduk(page);
    await bukaBuatProduk(page);
    await isiFormDasarProduk(page, { nama: namaProduk, hargaDasar: "10000", hargaJual: "15000" });
    await page.locator("#stok").fill("3");
    await page.getByLabel("Stok minimal").fill("5");
    const tPost = page.waitForResponse((r) => r.request().method() === "POST" && /\/api\/produk$/i.test(r.url()));
    await page.getByRole("button", { name: /simpan produk baru/i }).click();
    const res = await tPost;
    expect(res.status(), "POST /produk").toBe(201);
    expect(res.request().postDataJSON()).toMatchObject({ stok: 3, stokMinimum: 5, isUnlimitedStok: false });
    await page.waitForURL("**/inventaris/produk");
    try {
      // PV1a, B340: pencarian dan tab Stok Kritis disaring server bersama paginasinya.
      const tCari = page.waitForRequest(
        (r) => r.method() === "GET" && /\/api\/produk\?/.test(r.url()) && new URL(r.url()).searchParams.get("cari") === namaProduk,
      );
      await page.getByPlaceholder(/cari nama produk/i).fill(namaProduk);
      const qCari = new URL((await tCari).url()).searchParams;
      expect([qCari.get("page"), qCari.get("limit")]).toEqual(["1", "10"]);
      const baris = page.getByRole("row", { name: new RegExp(namaProduk, "i") });
      await expect(baris).toContainText("Kritis", { timeout: 15_000 });
      const tKritis = page.waitForRequest(
        (r) => r.method() === "GET" && /\/api\/produk\?/.test(r.url()) && new URL(r.url()).searchParams.get("stokKritis") === "true",
      );
      await page.getByRole("button", { name: "Stok Kritis" }).click();
      expect(new URL((await tKritis).url()).searchParams.get("cari")).toBe(namaProduk);
      await expect(baris).toBeVisible();
      await page.getByRole("button", { name: "Semua Produk" }).click();
    } finally {
      await hapusProduk(page, namaProduk);
    }
  });

  // ----------------------------------------------------------
  // [2] HAPPY PATH: Tambah produk dengan stok unlimited
  // ----------------------------------------------------------
  test("happy path: tambah produk unlimited stok → badge Unlimited tampil di tabel", async ({
    page,
  }) => {
    const namaProduk = `Produk E2E Unlimited ${Date.now()}`;

    await test.step("Login dan navigasi", async () => {
      await login(page);
      await bukaHalamanProduk(page);
    });

    await test.step("Buat produk dengan checkbox unlimited", async () => {
      await bukaBuatProduk(page);
      await isiFormDasarProduk(page, {
        nama: namaProduk,
        hargaDasar: "10000",
        hargaJual: "20000",
      });

      // Centang checkbox unlimited
      await page.getByLabel(/produk tanpa stok/i).click();

      // Gunakan id langsung karena tidak ada htmlFor yang terpasang ke label stok
      await expect(page.getByRole("spinbutton", { name: /stok awal/i })).toBeDisabled();

      await page.getByRole("button", { name: /simpan produk baru/i }).click();
      await expect(
        page.getByText(/produk baru berhasil ditambahkan/i),
      ).toBeVisible();
      await page.waitForURL("**/inventaris/produk");
    });

    await test.step("Verifikasi badge Unlimited di tabel", async () => {
      const searchInput = page.getByPlaceholder(/cari nama produk/i);
      await searchInput.fill(namaProduk);

      const row = page
        .getByRole("row", { name: new RegExp(namaProduk, "i") })
        .first();
      await expect(row).toBeVisible();
      await expect(row.getByText("Unlimited", { exact: true })).toBeVisible();
    });

    await test.step("Cleanup", async () => {
      await hapusProduk(page, namaProduk);
    });
  });

  // ----------------------------------------------------------
  // [3] HAPPY PATH: Tambah produk dengan resep bahan baku
  // Memverifikasi: stok disabled saat ada resep, unlimited disabled
  // ----------------------------------------------------------
  test("happy path: tambah produk dengan resep → stok dan unlimited ter-disable", async ({
    page,
  }) => {
    const namaProduk = `Produk E2E Dengan Resep ${Date.now()}`;

    await test.step("Login dan navigasi", async () => {
      await login(page);
      await bukaHalamanProduk(page);
    });

    await test.step("Buat produk dan tambah bahan baku ke resep", async () => {
      await bukaBuatProduk(page);
      await isiFormDasarProduk(page, {
        nama: namaProduk,
        hargaJual: "25000",
      });

      // Klik tombol "Tambah Bahan"
      await page.getByRole("button", { name: /tambah bahan/i }).click();

      // Pilih bahan baku pertama di combobox resep
      const bahanCombobox = pemilihBahan(page);
      await bahanCombobox.click();
      await page.getByRole("option").first().click();

      // Isi jumlah bahan
      await page.getByPlaceholder("0").last().fill("100");

      // Verifikasi: setelah ada resep, stok harus disabled
      await expect(page.getByRole("spinbutton", { name: /stok awal/i })).toBeDisabled();

      // Verifikasi: checkbox unlimited harus disabled
      await expect(page.getByLabel(/produk tanpa stok/i)).toBeDisabled();

      await page.getByRole("button", { name: /simpan produk baru/i }).click();
      await expect(
        page.getByText(/produk baru berhasil ditambahkan/i),
      ).toBeVisible();
      await page.waitForURL("**/inventaris/produk");
    });

    await test.step("Cleanup", async () => {
      await hapusProduk(page, namaProduk);
    });
  });

  // ----------------------------------------------------------
  // [3b] RESEP: pilihan satuan mengikuti satuan bahan terpilih (FC4a)
  // ----------------------------------------------------------
  test("resep: pilihan satuan hanya menawarkan satuan yang sah untuk bahan terpilih", async ({
    page,
  }) => {
    await login(page);
    await bukaHalamanProduk(page);
    await bukaBuatProduk(page);

    await page.getByRole("button", { name: /tambah bahan/i }).click();
    await pemilihBahan(page).click();
    const opsiBahan = page.getByRole("option").first();
    const teksBahan = (await opsiBahan.textContent()) ?? "";
    const satuanBahan = teksBahan.match(/\(([a-z]+)\)\s*$/i)?.[1]?.toLowerCase() ?? "";
    expect(satuanBahan, `satuan terbaca dari pilihan bahan: "${teksBahan}"`).not.toBe("");
    await opsiBahan.click();

    // Memilih bahan mengisi satuan resep dengan satuan bahan itu.
    const pemicuSatuan = page
      .getByRole("combobox")
      .filter({ hasText: new RegExp(`^${satuanBahan}$`, "i") });
    await expect(pemicuSatuan).toBeVisible();
    await pemicuSatuan.click();

    // Positif lebih dulu: daftar memang terbuka dan memuat satuan bahan.
    await expect(page.getByRole("option", { name: satuanBahan, exact: true })).toBeVisible();

    // Satuan dari kelompok lain tidak ditawarkan: backend fc29433 menolaknya
    // saat penjualan difinalisasi.
    const kelompokLain = ["ml", "liter"].includes(satuanBahan) ? "gram" : "ml";
    await expect(page.getByRole("option", { name: kelompokLain, exact: true })).toHaveCount(0);
    if (satuanBahan !== "pcs") {
      await expect(page.getByRole("option", { name: "pcs", exact: true })).toHaveCount(0);
    }
    await page.keyboard.press("Escape");
  });

  // ----------------------------------------------------------
  // [3c] RESEP: bahan bersatuan pak dipakai dengan satuan pak (B38 Yoga)
  // ----------------------------------------------------------
  test("resep: bahan bersatuan pak memakai satuan pak, dan produknya tersimpan", async ({
    page,
  }) => {
    // Bahan uji tetap: dibuat sekali lewat API dan tidak dihapus, karena
    // menghapus bahan baku meninggalkan inventory dan resep yatim
    // (kontrak/temuan.md butir 47).
    const NAMA_BAHAN_PAK = "E2E Bahan Pak";
    const API_BAHAN = "http://localhost:3000/api/bahanbaku";
    const namaProduk = `Produk E2E Resep Pak ${Date.now()}`;

    await login(page);
    const auth = await bukaDenganAuth(
      page,
      "http://localhost:3000/dashboard/outlet/inventaris/produk",
    );
    const daftar = await page.request.get(API_BAHAN, {
      headers: { Authorization: auth() },
    });
    expect(daftar.status(), "GET /bahanbaku").toBe(200);
    const sudahAda = ((await daftar.json()).data as { namaBahan: string }[]).some(
      (b) => b.namaBahan === NAMA_BAHAN_PAK,
    );
    if (!sudahAda) {
      const buat = await page.request.post(API_BAHAN, {
        headers: { Authorization: auth() },
        data: { namaBahan: NAMA_BAHAN_PAK, satuan: "pak" },
      });
      const isi = await buat.json().catch(() => ({}));
      expect(buat.ok(), "POST /bahanbaku: " + String(isi.message)).toBeTruthy();
    }

    // Dimuat ulang penuh agar daftar bahan di form memuat bahan uji.
    await bukaHalamanProduk(page);
    await bukaBuatProduk(page);
    await isiFormDasarProduk(page, { nama: namaProduk, hargaJual: "25000" });

    await page.getByRole("button", { name: /tambah bahan/i }).click();
    await pemilihBahan(page).click();
    await page.getByRole("option", { name: new RegExp(NAMA_BAHAN_PAK) }).click();

    // Memilih bahan mengisi satuan resep dengan pak, dan hanya pak yang ditawarkan.
    const pemicuSatuan = page.getByRole("combobox").filter({ hasText: /^pak$/i });
    await expect(pemicuSatuan).toBeVisible();
    await pemicuSatuan.click();
    await expect(page.getByRole("option", { name: "pak", exact: true })).toBeVisible();
    await expect(page.getByRole("option", { name: "pcs", exact: true })).toHaveCount(0);
    await expect(page.getByRole("option", { name: "gram", exact: true })).toHaveCount(0);
    await page.keyboard.press("Escape");

    await page.getByPlaceholder("0").last().fill("1");
    const tSimpan = page.waitForResponse(
      (r) => r.request().method() === "POST" && /\/api\/produk$/i.test(r.url()),
    );
    await page.getByRole("button", { name: /simpan produk baru/i }).click();
    const res = await tSimpan;
    const resep = (res.request().postDataJSON() as { resep: { satuan: string }[] }).resep;
    expect(resep.map((r) => r.satuan)).toEqual(["pak"]);
    expect(res.status(), "POST /produk dengan resep bersatuan pak").toBe(201);
    await page.waitForURL("**/inventaris/produk");

    await hapusProduk(page, namaProduk);
  });

  // ----------------------------------------------------------
  // [4] HAPPY PATH: Edit produk — ubah nama dan harga
  // ----------------------------------------------------------
  test("happy path: edit nama dan harga produk → perubahan tersimpan", async ({
    page,
  }) => {
    const namaAwal = `Produk E2E Pre-Edit ${Date.now()}`;
    const namaUpdate = `Produk E2E Post-Edit ${Date.now()}`;

    await test.step("Login, navigasi, dan buat produk", async () => {
      await login(page);
      await bukaHalamanProduk(page);
      await tambahProdukBaru(page, namaAwal);
    });

    await test.step("Buka halaman edit produk", async () => {
      const searchInput = page.getByPlaceholder(/cari nama produk/i);
      await searchInput.fill(namaAwal);

      const row = page
        .getByRole("row", { name: new RegExp(namaAwal, "i") })
        .first();
      await klikTombolAksiProduk(row);
      await page.getByRole("menuitem", { name: /edit produk/i }).click();

      await page.waitForURL("**/edit");
      await expect(
        page.getByRole("heading", { name: /edit produk/i }),
      ).toBeVisible();
    });

    await test.step("Ubah nama produk", async () => {
      const namaInput = page.getByLabel(/nama produk/i);
      await namaInput.clear();
      await namaInput.fill(namaUpdate);

      await page.getByRole("button", { name: /simpan perubahan/i }).click();
      await expect(
        page.getByText(/perubahan produk berhasil disimpan/i),
      ).toBeVisible();
      await page.waitForURL("**/inventaris/produk");
    });

    await test.step("Verifikasi nama baru muncul di tabel", async () => {
      const searchInput = page.getByPlaceholder(/cari nama produk/i);
      await searchInput.fill(namaUpdate);
      await expect(
        page.getByRole("row", { name: new RegExp(namaUpdate, "i") }),
      ).toBeVisible();
    });

    await test.step("Cleanup", async () => {
      await hapusProduk(page, namaUpdate);
    });
  });

  // ----------------------------------------------------------
  // [4a] EDIT: Halaman edit terisi data produk dari server
  // ----------------------------------------------------------
  test("edit: halaman edit terisi data produk dari server", async ({
    page,
  }) => {
    const namaProduk = `Produk E2E Prefill ${Date.now()}`;

    await test.step("Login, navigasi, dan buat produk", async () => {
      await login(page);
      await bukaHalamanProduk(page);
      await tambahProdukBaru(page, namaProduk);
    });

    await test.step("Buka halaman edit dan periksa isian awal", async () => {
      const searchInput = page.getByPlaceholder(/cari nama produk/i);
      await searchInput.fill(namaProduk);

      const row = page
        .getByRole("row", { name: new RegExp(namaProduk, "i") })
        .first();
      await klikTombolAksiProduk(row);
      await page.getByRole("menuitem", { name: /edit produk/i }).click();
      await page.waitForURL("**/edit");

      await expect(page.getByLabel(/nama produk/i)).toHaveValue(namaProduk);
      await expect(page.getByLabel(/harga dasar/i)).toHaveValue(/10\.?000/);
      await expect(page.getByLabel(/harga jual/i)).toHaveValue(/15\.?000/);
    });

    await test.step("Cleanup", async () => {
      await bukaHalamanProduk(page);
      await hapusProduk(page, namaProduk);
    });
  });

  // ----------------------------------------------------------
  // [4b] HAPUS: Konfirmasi hapus, produk hilang dari tabel
  // ----------------------------------------------------------
  test("hapus: konfirmasi hapus → produk hilang dari tabel", async ({
    page,
  }) => {
    const namaProduk = `Produk E2E Hapus Tuntas ${Date.now()}`;

    await test.step("Login, navigasi, dan buat produk", async () => {
      await login(page);
      await bukaHalamanProduk(page);
      await tambahProdukBaru(page, namaProduk);
    });

    await test.step("Hapus produk lewat dialog konfirmasi", async () => {
      await hapusProduk(page, namaProduk);
    });

    await test.step("Verifikasi baris hilang dari tabel", async () => {
      const searchInput = page.getByPlaceholder(/cari nama produk/i);
      await searchInput.fill(namaProduk);
      await expect(
        page.getByRole("row", { name: new RegExp(namaProduk, "i") }),
      ).toHaveCount(0);
      await expect(page.getByText(/belum ada produk/i)).toBeVisible();
    });
  });

  // ----------------------------------------------------------
  // [4c] EDIT: Produk tanpa resep, stok tidak kembali ke 0
  // ----------------------------------------------------------
  test("edit produk tanpa resep: stok tidak kembali ke 0", async ({ page }) => {
    const namaAwal = `Produk E2E Stok Tetap ${Date.now()}`;
    const namaUpdate = `Produk E2E Stok Tetap Diubah ${Date.now()}`;

    await test.step("Login dan buat produk dengan stok 25", async () => {
      await login(page);
      await bukaHalamanProduk(page);
      await bukaBuatProduk(page);
      await isiFormDasarProduk(page, {
        nama: namaAwal,
        hargaDasar: "10000",
        hargaJual: "15000",
      });
      await page.getByRole("spinbutton", { name: /stok awal/i }).fill("25");
      await page.getByRole("button", { name: /simpan produk baru/i }).click();
      await expect(
        page.getByText(/produk baru berhasil ditambahkan/i),
      ).toBeVisible();
      await page.waitForURL("**/inventaris/produk");
    });

    await test.step("Edit nama saja lalu simpan", async () => {
      await page.getByPlaceholder(/cari nama produk/i).fill(namaAwal);
      const row = page
        .getByRole("row", { name: new RegExp(namaAwal, "i") })
        .first();
      await klikTombolAksiProduk(row);
      await page.getByRole("menuitem", { name: /edit produk/i }).click();
      await page.waitForURL("**/edit");
      await expect(
        page.getByRole("spinbutton", { name: /stok sistem/i }),
      ).toHaveValue("25");

      const namaInput = page.getByLabel(/nama produk/i);
      await namaInput.clear();
      await namaInput.fill(namaUpdate);
      await page.getByRole("button", { name: /simpan perubahan/i }).click();
      await expect(
        page.getByText(/perubahan produk berhasil disimpan/i),
      ).toBeVisible();
      await page.waitForURL("**/inventaris/produk");
    });

    await test.step("Buka edit lagi: nama baru dan stok tetap 25", async () => {
      await page.getByPlaceholder(/cari nama produk/i).fill(namaUpdate);
      const row = page
        .getByRole("row", { name: new RegExp(namaUpdate, "i") })
        .first();
      await klikTombolAksiProduk(row);
      await page.getByRole("menuitem", { name: /edit produk/i }).click();
      await page.waitForURL("**/edit");
      await expect(page.getByLabel(/nama produk/i)).toHaveValue(namaUpdate);
      await expect(
        page.getByRole("spinbutton", { name: /stok sistem/i }),
      ).toHaveValue("25");
    });

    await test.step("Cleanup", async () => {
      await bukaHalamanProduk(page);
      await hapusProduk(page, namaUpdate);
    });
  });

  // ----------------------------------------------------------
  // [4d] EDIT: Resep dihapus seluruhnya, petunjuk stok muncul
  // ----------------------------------------------------------
  test("edit produk: resep dihapus seluruhnya → petunjuk stok muncul, dan stok yang diisi tersimpan", async ({
    page,
  }) => {
    const namaProduk = `Produk E2E Resep Dihapus ${Date.now()}`;

    await test.step("Login dan buat produk dengan resep", async () => {
      await login(page);
      await bukaHalamanProduk(page);
      await bukaBuatProduk(page);
      await isiFormDasarProduk(page, {
        nama: namaProduk,
        hargaDasar: "10000",
        hargaJual: "15000",
      });
      await page.getByRole("button", { name: /tambah bahan/i }).click();
      await pemilihBahan(page).click();
      await page
        .getByRole("option", { name: /\((gram|ml|pcs|kg|liter)\)/i })
        .first()
        .click();
      await page.locator("input[name=\"resep.0.jumlah\"]").fill("1");
      await page.getByRole("button", { name: /simpan produk baru/i }).click();
      await expect(
        page.getByText(/produk baru berhasil ditambahkan/i),
      ).toBeVisible();
      await page.waitForURL("**/inventaris/produk");
    });

    await test.step("Buka edit dan hapus seluruh resep", async () => {
      await page.getByPlaceholder(/cari nama produk/i).fill(namaProduk);
      const row = page
        .getByRole("row", { name: new RegExp(namaProduk, "i") })
        .first();
      await klikTombolAksiProduk(row);
      await page.getByRole("menuitem", { name: /edit produk/i }).click();
      await page.waitForURL("**/edit");

      const tombolHapus = page.locator("button.text-rose-500").first();
      await tombolHapus.click();
      await expect(tombolHapus).not.toBeVisible();
      await expect(
        page.getByText(/resep dihapus: isi stok produk ini sebelum menyimpan/i),
      ).toBeVisible();
    });

    await test.step("Isi stok lalu simpan: stok tersimpan apa adanya (backend yoga a66980c)", async () => {
      await page.locator("#stok").fill("7");
      const tunggu = page.waitForResponse(
        (r) => r.request().method() === "PUT" && /\/api\/produk\/[a-f0-9]{24}$/i.test(r.url()),
      );
      await page.getByRole("button", { name: /simpan/i }).click();
      const res = await tunggu;
      expect(res.status(), `PUT produk: ${(await res.text()).slice(0, 200)}`).toBe(200);
      expect(res.request().postDataJSON()).toMatchObject({ resep: [], stok: 7 });
      await page.waitForURL("**/inventaris/produk");

      await page.getByPlaceholder(/cari nama produk/i).fill(namaProduk);
      const row = page.getByRole("row", { name: new RegExp(namaProduk, "i") }).first();
      await klikTombolAksiProduk(row);
      await page.getByRole("menuitem", { name: /edit produk/i }).click();
      await page.waitForURL("**/edit");
      await expect(page.locator("#stok"), "stok tersimpan dari isian").toHaveValue("7");
    });

    await test.step("Cleanup", async () => {
      await bukaHalamanProduk(page);
      await hapusProduk(page, namaProduk);
    });
  });

  // ----------------------------------------------------------
  // [5] UNHAPPY: Submit form buat produk tanpa nama → error validasi
  // ----------------------------------------------------------
  test("unhappy: submit form buat produk tanpa nama → pesan error muncul", async ({
    page,
  }) => {
    await test.step("Login dan navigasi", async () => {
      await login(page);
      await bukaHalamanProduk(page);
    });

    await test.step("Submit tanpa nama produk → error", async () => {
      await bukaBuatProduk(page);

      // Isi harga saja, tanpa nama dan kategori
      const inputJual = page.getByLabel(/harga jual/i);
      await inputJual.click();
      await inputJual.fill("10000");
      await inputJual.blur();

      await page.getByRole("button", { name: /simpan produk baru/i }).click();

      // Pesan error dari Zod: "Nama produk wajib diisi"
      await expect(page.getByText(/nama produk wajib diisi/i)).toBeVisible();

      // Halaman tidak berpindah
      await expect(page).toHaveURL(/.*\/buatProduk/);
    });
  });

  // ----------------------------------------------------------
  // [6] UNHAPPY: Submit form buat produk tanpa kategori → error validasi
  // ----------------------------------------------------------
  test("unhappy: submit form buat produk tanpa kategori → pesan error muncul", async ({
    page,
  }) => {
    await test.step("Login dan navigasi", async () => {
      await login(page);
      await bukaHalamanProduk(page);
    });

    await test.step("Isi nama saja, skip kategori, submit → error", async () => {
      await bukaBuatProduk(page);

      await page.getByLabel(/nama produk/i).fill("Produk Tanpa Kategori");

      await page.getByRole("button", { name: /simpan produk baru/i }).click();

      // Pesan error dari Zod: "Kategori wajib dipilih"
      await expect(page.getByText(/kategori wajib dipilih/i)).toBeVisible();

      await expect(page).toHaveURL(/.*\/buatProduk/);
    });
  });

  // ----------------------------------------------------------
  // [7] UNHAPPY: Submit resep dengan jumlah 0 → error validasi
  // ----------------------------------------------------------
  test("unhappy: tambah bahan ke resep dengan jumlah 0 → pesan error muncul", async ({
    page,
  }) => {
    await test.step("Login dan navigasi", async () => {
      await login(page);
      await bukaHalamanProduk(page);
    });

    await test.step("Tambah bahan dengan jumlah 0 → error", async () => {
      await bukaBuatProduk(page);
      await isiFormDasarProduk(page, { nama: "Produk Resep Jumlah Nol" });

      await page.getByRole("button", { name: /tambah bahan/i }).click();

      // Pilih bahan baku
      const bahanCombobox = pemilihBahan(page);
      await bahanCombobox.click();
      await page.getByRole("option").first().click();

      // Biarkan jumlah = 0 (default)
      await page.getByRole("button", { name: /simpan produk baru/i }).click();

      // Pesan error dari Zod: "Jumlah harus lebih dari 0"
      await expect(page.getByText(/jumlah harus lebih dari 0/i)).toBeVisible();

      await expect(page).toHaveURL(/.*\/buatProduk/);
    });
  });

  // ----------------------------------------------------------
  // [8] BUSINESS LOGIC: Checkbox unlimited ter-disable saat ada resep
  // (verifikasi reaktivitas UI tanpa submit)
  // ----------------------------------------------------------
  test("business logic: menambah resep secara otomatis disable checkbox unlimited", async ({
    page,
  }) => {
    await test.step("Login dan navigasi", async () => {
      await login(page);
      await bukaHalamanProduk(page);
    });

    await test.step("Verifikasi disable cascade saat resep ditambah", async () => {
      await bukaBuatProduk(page);

      // Awalnya checkbox unlimited enabled
      await expect(page.getByLabel(/produk tanpa stok/i)).not.toBeDisabled();

      // Tambah bahan ke resep
      await page.getByRole("button", { name: /tambah bahan/i }).click();

      // Sekarang checkbox unlimited harus disabled
      await expect(page.getByLabel(/produk tanpa stok/i)).toBeDisabled();

      const tombolHapus = page.locator("button.text-rose-500").first();
      await tombolHapus.click();

      // Memanfaatkan mekanisme auto-retrying Playwright
      await expect(tombolHapus).not.toBeVisible();

      // Sekarang checkbox harus enabled
      await expect(page.getByLabel(/produk tanpa stok/i)).not.toBeDisabled();
    });
  });

  // ----------------------------------------------------------
  // [8b] BUSINESS LOGIC: Centang unlimited lalu tambah resep
  // Resep dan stok unlimited saling eksklusif. Saat resep ditambah,
  // isUnlimitedStok di-reset ke false dan Checkbox di-remount lewat
  // key berbasis hasResep agar tampilannya tidak basi.
  // ----------------------------------------------------------
  test("business logic: unlimited yang sudah dicentang otomatis batal saat resep ditambah", async ({
    page,
  }) => {
    await test.step("Login dan navigasi", async () => {
      await login(page);
      await bukaHalamanProduk(page);
    });

    await test.step("Centang unlimited, tambah resep, lalu hapus resep", async () => {
      await bukaBuatProduk(page);

      const checkboxUnlimited = page.getByLabel(/produk tanpa stok/i);

      // Centang unlimited terlebih dahulu
      await checkboxUnlimited.click();
      await expect(checkboxUnlimited).toBeChecked();

      // Tambah bahan ke resep: unlimited harus batal dan terkunci
      await page.getByRole("button", { name: /tambah bahan/i }).click();
      await expect(checkboxUnlimited).toBeDisabled();
      await expect(checkboxUnlimited).not.toBeChecked();

      // Hapus resep: unlimited aktif kembali, tetapi tetap tidak tercentang
      const tombolHapus = page.locator("button.text-rose-500").first();
      await tombolHapus.click();
      await expect(tombolHapus).not.toBeVisible();

      await expect(checkboxUnlimited).not.toBeDisabled();
      await expect(checkboxUnlimited).not.toBeChecked();
    });
  });

  // ----------------------------------------------------------
  // [9] DIALOG HAPUS: Klik "Batal" → dialog tutup, data tetap ada
  // ----------------------------------------------------------
  test("dialog hapus: klik batal → dialog tutup, produk tidak terhapus", async ({
    page,
  }) => {
    const namaProduk = `Produk E2E Batal Hapus ${Date.now()}`;

    await test.step("Login, navigasi, dan buat produk", async () => {
      await login(page);
      await bukaHalamanProduk(page);
      await tambahProdukBaru(page, namaProduk);
    });

    await test.step("Buka dialog hapus lalu klik Batal", async () => {
      await expect(
        page.getByText(/produk baru berhasil ditambahkan/i),
      ).not.toBeVisible({ timeout: 10000 });

      const searchInput = page.getByPlaceholder(/cari nama produk/i);
      await searchInput.fill(namaProduk);

      const row = page
        .getByRole("row", { name: new RegExp(namaProduk, "i") })
        .first();
      await klikTombolAksiProduk(row);
      await page.getByRole("menuitem", { name: /hapus produk/i }).click();

      await expect(page.getByRole("alertdialog")).toBeVisible();

      // Klik Batal
      await page.getByRole("button", { name: /batal/i }).click();

      // Dialog harus hilang
      await expect(page.getByRole("alertdialog")).not.toBeVisible();

      // Produk masih ada
      await expect(
        page.getByRole("row", { name: new RegExp(namaProduk, "i") }),
      ).toBeVisible();

      // Tidak ada toast hapus
      await expect(
        page.getByText(/produk berhasil dihapus/i),
      ).not.toBeVisible();
    });

    await test.step("Cleanup", async () => {
      await hapusProduk(page, namaProduk);
    });
  });

  // ----------------------------------------------------------
  // DIALOG HAPUS: hapus gagal, dialog bertahan (keputusan Fase 0)
  // ----------------------------------------------------------
  test("dialog hapus: hapus gagal → dialog bertahan dan pesan tampil, lalu berhasil setelah diulang", async ({
    page,
  }) => {
    const namaProduk = `Produk E2E Hapus Gagal ${Date.now()}`;
    const polaHapus = /\/api\/produk\/[a-f0-9]{24}$/i;
    let terhapus = false;

    await test.step("Login, navigasi, dan buat produk", async () => {
      await login(page);
      await bukaHalamanProduk(page);
      await tambahProdukBaru(page, namaProduk);
    });

    try {
      await test.step("Hapus dijawab gagal: dialog bertahan dan pesan tampil", async () => {
        await expect(
          page.getByText(/produk baru berhasil ditambahkan/i),
        ).not.toBeVisible({ timeout: 10000 });
        await page.route(polaHapus, async (route) => {
          if (route.request().method() !== "DELETE") return route.continue();
          await route.fulfill({
            status: 500,
            contentType: "application/json",
            body: JSON.stringify({ status: "error", message: "Simulasi gagal hapus produk" }),
          });
        });

        await page.getByPlaceholder(/cari nama produk/i).fill(namaProduk);
        const row = page
          .getByRole("row", { name: new RegExp(namaProduk, "i") })
          .first();
        await klikTombolAksiProduk(row);
        await page.getByRole("menuitem", { name: /hapus produk/i }).click();
        const dialog = page.getByRole("alertdialog");
        await expect(dialog).toBeVisible();

        const tungguGagal = page.waitForResponse(
          (r) => r.request().method() === "DELETE" && polaHapus.test(r.url()),
        );
        await dialog.getByRole("button", { name: /^hapus$/i }).click();
        expect((await tungguGagal).status()).toBe(500);

        await expect(
          page.getByText(/Simulasi gagal hapus produk|Gagal menghapus produk/),
        ).toBeVisible();
        await expect(dialog, "dialog bertahan saat hapus gagal").toBeVisible();
      });

      await test.step("Pencegat dilepas: hapus yang sama berhasil dan dialog tertutup", async () => {
        await page.unroute(polaHapus);
        const dialog = page.getByRole("alertdialog");
        const tungguHapus = page.waitForResponse(
          (r) => r.request().method() === "DELETE" && polaHapus.test(r.url()),
        );
        await dialog.getByRole("button", { name: /^hapus$/i }).click();
        expect((await tungguHapus).ok(), "DELETE /produk/:id berhasil").toBeTruthy();
        terhapus = true;
        await expect(dialog).not.toBeVisible();
        await expect(
          page.getByRole("row", { name: new RegExp(namaProduk, "i") }),
        ).toHaveCount(0);
      });
    } finally {
      if (!terhapus) {
        await page.unroute(polaHapus).catch(() => {});
        await page
          .getByRole("button", { name: /batal/i })
          .click({ timeout: 2000 })
          .catch(() => {});
        await hapusProduk(page, namaProduk).catch(() => {});
      }
    }
  });

  test("dialog hapus: produk yang sudah dihapus pengguna lain ditolak backend sungguhan (404): dialog tertutup dan daftar dimuat ulang", async ({
    page,
  }) => {
    const namaProduk = `Produk E2E Hapus Ganda ${Date.now()}`;
    const polaHapus = /\/api\/produk\/[a-f0-9]{24}$/i;

    await login(page);
    await bukaHalamanProduk(page);
    await tambahProdukBaru(page, namaProduk);

    await page.getByPlaceholder(/cari nama produk/i).fill(namaProduk);
    const row = page.getByRole("row", { name: new RegExp(namaProduk, "i") }).first();
    await klikTombolAksiProduk(row);
    await page.getByRole("menuitem", { name: /hapus produk/i }).click();
    const dialog = page.getByRole("alertdialog");
    await expect(dialog).toBeVisible();

    // Pengguna lain di tab kedua menghapus produk yang sama lebih dulu.
    const lain = await page.context().newPage();
    await bukaHalamanProduk(lain);
    await hapusProduk(lain, namaProduk);
    await lain.close();

    // Tab kedua memutar sesi, sehingga DELETE pertama dapat dijawab 401 lalu
    // diulang apiClient sesudah pin-refresh; yang dinilai jawaban akhirnya.
    const tHapus = page.waitForResponse(
      (r) => r.request().method() === "DELETE" && polaHapus.test(r.url()) && r.status() !== 401,
    );
    await dialog.getByRole("button", { name: /^hapus$/i }).click();
    const res = await tHapus;
    expect(res.status(), "backend menolak produk yang sudah tidak ada").toBe(404);
    // Keputusan pemilik proyek (24 November 2026): 404 menutup dialog dan
    // memuat ulang daftar, karena produknya sudah tidak ada.
    await expect(page.getByText("Produk sudah dihapus.", { exact: true })).toBeVisible();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("row", { name: new RegExp(namaProduk, "i") })).toHaveCount(0);
    await expect(page.getByText(/produk berhasil dihapus/i)).toHaveCount(0);
  });

  // ----------------------------------------------------------
  // [10] READ: Pencarian produk yang tidak ada → pesan kosong
  // ----------------------------------------------------------
  test("search: nama produk tidak ditemukan → tabel tampilkan pesan kosong", async ({
    page,
  }) => {
    await test.step("Login dan navigasi", async () => {
      await login(page);
      await bukaHalamanProduk(page);
    });

    await test.step("Cari nama yang tidak ada → pesan kosong", async () => {
      const searchInput = page.getByPlaceholder(/cari nama produk/i);
      await searchInput.fill("XYZXYZ_PRODUK_TIDAK_ADA_999");

      await expect(page.getByText(/belum ada produk/i)).toBeVisible();
    });
  });

  // ----------------------------------------------------------
  // [11] NAVIGASI: Tombol "Kembali" di halaman buat produk
  // ----------------------------------------------------------
  test("navigasi: tombol kembali di halaman buat produk → redirect ke daftar", async ({
    page,
  }) => {
    await test.step("Login dan navigasi", async () => {
      await login(page);
      await bukaHalamanProduk(page);
    });

    await test.step("Buka buat produk lalu klik kembali", async () => {
      await bukaBuatProduk(page);
      await page
        .getByRole("button", { name: /kembali ke daftar produk/i })
        .click();

      await page.waitForURL("**/inventaris/produk");
      await expect(
        page.getByRole("heading", { name: /data produk/i }),
      ).toBeVisible();
    });
  });
});

test.describe("Ubah Produk tanpa read-bahan (SR5a)", () => {
  const PERAN_UBAH_TANPA_BAHAN: PeranUji = {
    nama: "E2E Ubah Produk Tanpa Bahan",
    pin: "864254",
    deskripsi: "Peran uji e2e: ubah produk tanpa izin baca bahan baku",
    izin: (n) => ["read-produk", "read-kategori", "update-produk", "read-dashboard-outlet"].includes(n),
  };

  test("bagian resep tidak tampil, bahan tidak diminta, dan menyimpan mengirim resep yang sudah ada apa adanya", async ({
    page,
  }) => {
    await login(page);
    const auth = await bukaDenganAuth(page, BASIS + "/dashboard/outlet");
    const fx = await siapkanFixture(page, auth, 20);
    const asal = await api<{ resep: { bahanBakuID: string; jumlah: number; satuan: string }[] }>(
      page, auth, "GET", "/produk/" + fx.produkId,
    );
    expect(asal.data.resep.length, "produk uji beresep").toBeGreaterThan(0);

    await masukSebagai(page, PERAN_UBAH_TANPA_BAHAN);
    let mintaBahan = 0;
    page.on("request", (r) => {
      if (r.method() === "GET" && /\/api\/bahanbaku(\?|$)/.test(r.url())) mintaBahan += 1;
    });
    await page.goto("/dashboard/outlet/inventaris/produk/" + fx.produkId + "/edit");
    await expect(page.locator('input[name="namaProduk"]')).toHaveValue(/E2E Penjualan Produk/, { timeout: 15_000 });
    // Penanda bagian resep (bagian-resep-produk.tsx): tombol Tambah Bahan.
    await expect(page.getByRole("button", { name: "Tambah Bahan" })).toHaveCount(0);
    const tPut = page.waitForResponse((r) => r.request().method() === "PUT" && /\/api\/produk\/[a-f0-9]{24}$/.test(r.url()));
    await page.getByRole("button", { name: /simpan/i }).last().click();
    const put = await tPut;
    expect(put.status(), "simpan ubah produk").toBe(200);
    expect(
      (put.request().postDataJSON().resep ?? []).map((r: { bahanBakuID: string; jumlah: number }) => [r.bahanBakuID, r.jumlah]),
      "resep lama dikirim apa adanya",
    ).toEqual(asal.data.resep.map((r) => [r.bahanBakuID, r.jumlah]));
    expect(mintaBahan, "GET /bahanbaku tidak dikirim").toBe(0);
  });
});
