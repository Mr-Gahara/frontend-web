import { test, expect, Locator, Page, Response } from "@playwright/test";
import { masukTanpaIzinLintas } from "../../../helpers/terkunci-uji";
import { masuk, PENGGUNA_UJI } from "../../../helpers/masuk-uji";
import { dariLonceng } from "../../../helpers/lonceng-uji";

const URL_OUTLET = "http://localhost:3000/dashboard/outlet/inventaris/stok";
const URL_GUDANG = "http://localhost:3000/dashboard/gudang/inventaris";
const KOSONG_OUTLET = "Tidak ada data stok yang ditemukan.";
const CATATAN_OPNAME = "Uji e2e opname tanpa selisih";

type InventoryMentah = {
  id: string;
  item: { nama: string | null } | null;
  lokasi: { id: string; nama: string | null; tipe: string | null } | null;
  stok: number;
  stokMinimum: number;
  isStokKritis: boolean;
};
type LokasiMentah = { id?: string; _id?: string; nama: string; tipe: string };

// ============================================================
// HELPER: Login
// ============================================================
async function login(page: Page) {
  await masuk(page);
}

// ============================================================
// HELPER: Respons server sebagai sumber data uji
// ============================================================
function getInventory(syarat?: (url: URL) => boolean) {
  return (r: Response) => {
    if (r.request().method() !== "GET") return false;
    if (!/\/api\/inventory(\?|$)/.test(r.url())) return false;
    // Hitungan stok kritis lonceng topbar (limit=1) bukan daftar halaman (LN7a).
    if (dariLonceng(r.url())) return false;
    return syarat ? syarat(new URL(r.url())) : true;
  };
}

function getLokasi(r: Response) {
  return r.request().method() === "GET" && /\/api\/location(\?|$)/.test(r.url());
}

function getLokasiAktif(r: Response) {
  return r.request().method() === "GET" && /\/api\/location\/current(\?|$)/.test(r.url());
}

/**
 * Menunggu respons dan langsung membaca isinya. Isi respons dibuang browser
 * bila halaman memuat ulang data sebelum isinya sempat dibaca.
 */
function tunggu<T>(page: Page, syarat: (r: Response) => boolean): Promise<T> {
  return page.waitForResponse(syarat).then(async (r) => {
    expect(r.status()).toBe(200);
    return ((await r.json()) as { data: T }).data;
  });
}

type HalamanMentah = { data: InventoryMentah[]; total: number; kueri: URLSearchParams };

/**
 * Satu halaman inventory (P79, B342; PV1a): lokasi, tipe lokasi, pencarian,
 * dan stok kritis disaring server, sehingga harapan dibaca dari
 * pagination.total, bukan dihitung ulang dari isi halaman.
 */
function tungguHalaman(page: Page, syarat: (r: Response) => boolean): Promise<HalamanMentah> {
  return page.waitForResponse(syarat).then(async (r) => {
    expect(r.status()).toBe(200);
    const body = (await r.json()) as { data: InventoryMentah[]; pagination?: { total: number } };
    expect(body.pagination, "daftar berhalaman memuat pagination").toBeTruthy();
    return { data: body.data, total: body.pagination!.total, kueri: new URL(r.url()).searchParams };
  });
}

/** Pola angka yang menerima pemisah ribuan titik, misalnya 35000 atau 35.000. */
function polaAngka(n: number) {
  return new RegExp(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\\.?"));
}

function baris(page: Page) {
  return page.locator("table tbody tr");
}

/**
 * Ukuran halaman awal tabel stok. Baris di luar halaman pertama dibuktikan
 * lewat kaki tabel, dan target ubah serta opname diambil dari halaman
 * pertama karena tabel mempertahankan urutan respons server.
 */
const UKURAN_AWAL = 10;

/** Indeks sel per tabel: stok outlet berkolom Lokasi, inventaris gudang tidak (TB17a). */
const KOLOM_OUTLET = { stok: 2, minimum: 3 };
const KOLOM_GUDANG = { stok: 1, minimum: 2 };
type KolomStok = typeof KOLOM_OUTLET;

async function periksaBaris(page: Page, jumlah: number, teksKosong?: string) {
  if (jumlah === 0 && teksKosong) {
    await expect(baris(page)).toHaveCount(1);
    await expect(baris(page).first()).toContainText(teksKosong);
  } else {
    await expect(baris(page)).toHaveCount(Math.min(jumlah, UKURAN_AWAL));
  }
  await expect(page.getByText(`${jumlah} total data`, { exact: true })).toBeVisible();
}

async function bukaOutlet(page: Page) {
  // Penunggu dipasang setelah dokumen baru ter-commit, agar respons dari
  // halaman sebelumnya (dashboard setelah login) tidak ikut tertangkap.
  // Hanya dipakai setelah login akun uji Owner, pemegang izin lintas outlet
  // lewat seed, yang memuat stok seluruh lokasi (tanpa locationID). Jalur
  // terkunci membuka halamannya sendiri lewat masukTanpaIzinLintas.
  await page.goto(URL_OUTLET, { waitUntil: "commit" });
  const pLokasi = tunggu<LokasiMentah[]>(page, getLokasi);
  const pInventory = tungguHalaman(
    page,
    getInventory((u) => !u.searchParams.has("locationID")),
  );
  const [lokasi, halaman] = await Promise.all([pLokasi, pInventory]);
  await expect(page.getByRole("columnheader", { name: "Nama Barang" })).toBeVisible();
  return { lokasi, inventory: halaman.data, total: halaman.total, kueri: halaman.kueri };
}

async function bukaGudang(page: Page) {
  await page.goto(URL_GUDANG, { waitUntil: "commit" });
  const halaman = await tungguHalaman(
    page,
    getInventory((u) => u.searchParams.has("locationID")),
  );
  await expect(page.getByRole("columnheader", { name: "Nama Barang" })).toBeVisible();
  return halaman;
}

// ============================================================
// HELPER: Dialog stok minimum dan opname
// ============================================================
/**
 * pelaku: nama yang harus tampil di keterangan "Terakhir diubah oleh" dialog
 * (PW104, backend B403), diperiksa sebelum mengubah; dipakai pada ubahan
 * kedua, sesudah ubahan pertama oleh pengguna uji tercatat.
 */
async function ubahStokMinimum(page: Page, target: Locator, nilai: number, kolom: KolomStok, pelaku?: string) {
  await target.getByRole("button", { name: "Buka menu" }).click();
  await page.getByRole("menuitem", { name: "Ubah batas minimum" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  if (pelaku) await expect(dialog.getByText(`Terakhir diubah oleh ${pelaku}, `)).toBeVisible();
  await dialog.locator("input").first().fill(String(nilai));

  const tPatch = page.waitForResponse(
    (r) =>
      r.request().method() === "PATCH" && /\/api\/inventory\/[^/]+\/minimum-stok/.test(r.url()),
  );
  await dialog.getByRole("button", { name: "Simpan Perubahan" }).click();
  const res = await tPatch;
  expect(res.status()).toBe(200);
  expect(res.request().postDataJSON()).toEqual({ stokMinimum: nilai });

  await expect(dialog).toBeHidden();
  await expect(target.getByRole("cell").nth(kolom.minimum)).toContainText(polaAngka(nilai));
}

async function opnameTanpaSelisih(
  page: Page,
  target: Locator,
  stok: number,
  kolom: KolomStok,
  placeholderFisik: string,
  placeholderCatatan: string,
) {
  await target.getByRole("button", { name: "Buka menu" }).click();
  await page.getByRole("menuitem", { name: "Sesuaikan stok" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByPlaceholder(placeholderFisik).fill(String(stok));

  // Catatan wajib: tombol eksekusi nonaktif sampai catatan diisi.
  const tombol = dialog.getByRole("button", { name: "Eksekusi Koreksi" });
  await expect(tombol).toBeDisabled();
  await dialog.getByPlaceholder(placeholderCatatan).fill(CATATAN_OPNAME);
  await expect(tombol).toBeEnabled();

  const tPost = page.waitForResponse(
    (r) => r.request().method() === "POST" && /\/api\/inventory\/[^/]+\/opname/.test(r.url()),
  );
  await tombol.click();
  const res = await tPost;
  expect(res.status()).toBe(200);
  const body = res.request().postDataJSON() as { fisikAktual: number; catatan?: string };
  expect(body.fisikAktual).toBe(stok);
  expect(body.catatan).toBe(CATATAN_OPNAME);

  await expect(dialog).toBeHidden();
  await expect(target.getByRole("cell").nth(kolom.stok)).toContainText(polaAngka(stok));
}

// ============================================================
// SKENARIO
// ============================================================
test.describe("Stok outlet", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("lintas outlet: semua lokasi hanya stok di lokasi bertipe outlet", async ({ page }) => {
    const { inventory, total, kueri } = await bukaOutlet(page);
    expect([kueri.get("tipeLokasi"), kueri.get("page"), kueri.get("limit")]).toEqual(["Outlet", "1", String(UKURAN_AWAL)]);
    expect(inventory.every((i) => i.lokasi?.tipe === "Outlet"), "hanya lokasi Outlet").toBe(true);
    await periksaBaris(page, total, KOSONG_OUTLET);
  });

  test("tanpa izin lintas outlet: stok outlet tenant tanpa pemilih lokasi", async ({ page }) => {
    await masukTanpaIzinLintas(page);
    await page.goto(URL_OUTLET, { waitUntil: "commit" });
    const pAktif = tunggu<LokasiMentah | null>(page, getLokasiAktif);
    const tInventory = page.waitForRequest(
      (r) => r.method() === "GET" && /\/api\/inventory(\?|$)/.test(r.url()) && !dariLonceng(r.url()),
    );
    const aktif = await pAktif;
    const idAktif = aktif?.id ?? aktif?._id;
    expect(idAktif, "outlet tenant dari /location/current").toBeTruthy();
    expect(new URL((await tInventory).url()).searchParams.get("locationID")).toBe(idAktif);
    await expect(page.getByRole("columnheader", { name: "Nama Barang" })).toBeVisible();
    await expect(page.getByText("Semua Lokasi", { exact: true })).toHaveCount(0);
  });

  test("tab stok kritis menyaring stok di bawah batas minimum", async ({ page }) => {
    await bukaOutlet(page);
    const pKritis = tungguHalaman(page, getInventory((u) => u.searchParams.get("stokKritis") === "true"));
    await page.getByText("Stok Kritis").first().click();
    const kritis = await pKritis;
    expect(kritis.kueri.get("tipeLokasi")).toBe("Outlet");
    expect(kritis.data.every((i) => i.isStokKritis), "hanya stok kritis").toBe(true);
    await periksaBaris(page, kritis.total, KOSONG_OUTLET);
  });

  test("pencarian mengirim kata kunci ke server dan menampilkan hasilnya", async ({ page }) => {
    const { inventory } = await bukaOutlet(page);
    const nama = inventory.find((i) => i.item?.nama)?.item?.nama;
    test.skip(!nama, "Belum ada stok outlet bernama barang");

    const pCari = tungguHalaman(
      page,
      getInventory((u) => u.searchParams.get("cari") === nama),
    );
    await page.getByPlaceholder("Cari nama barang...").fill(nama!);
    const hasil = await pCari;

    await periksaBaris(page, hasil.total, KOSONG_OUTLET);
  });

  test("lintas outlet: pilih lokasi mengirim locationID dan menampilkan stok lokasi itu", async ({ page }) => {
    const { lokasi } = await bukaOutlet(page);
    const outlet = lokasi.find((l) => l.tipe === "Outlet");
    test.skip(!outlet, "Belum ada lokasi bertipe outlet");
    const idOutlet = outlet!.id ?? outlet!._id;

    const pLokasi = tungguHalaman(
      page,
      getInventory((u) => u.searchParams.get("locationID") === idOutlet),
    );
    await page.getByText("Semua Lokasi", { exact: true }).click();
    await page.getByRole("option", { name: outlet!.nama }).click();
    const hasil = await pLokasi;

    await periksaBaris(page, hasil.total, KOSONG_OUTLET);
  });

  test("ubah batas minimum lalu kembalikan ke nilai semula", async ({ page }) => {
    const { inventory } = await bukaOutlet(page);
    const inv = inventory.slice(0, UKURAN_AWAL).find((i) => i.item?.nama && i.lokasi?.nama);
    test.skip(!inv, "Belum ada stok outlet yang bisa diuji");

    const target = baris(page)
      .filter({ hasText: inv!.item!.nama! })
      .filter({ hasText: inv!.lokasi!.nama! })
      .first();
    await ubahStokMinimum(page, target, inv!.stokMinimum + 1, KOLOM_OUTLET);
    await ubahStokMinimum(page, target, inv!.stokMinimum, KOLOM_OUTLET, PENGGUNA_UJI.nama);
  });

  test("opname tanpa selisih mengirim fisik aktual dan menutup dialog", async ({ page }) => {
    const { inventory } = await bukaOutlet(page);
    const inv = inventory.slice(0, UKURAN_AWAL).find((i) => i.item?.nama && i.lokasi?.nama);
    test.skip(!inv, "Belum ada stok outlet yang bisa diuji");

    const target = baris(page)
      .filter({ hasText: inv!.item!.nama! })
      .filter({ hasText: inv!.lokasi!.nama! })
      .first();
    await opnameTanpaSelisih(
      page,
      target,
      inv!.stok,
      KOLOM_OUTLET,
      "Masukkan hitungan fisik riil...",
      "Contoh: Barang tumpah, kemasan rusak...",
    );
  });

  test("daftar stok yang gagal dimuat menampilkan pesan galat, bukan tabel kosong", async ({ page }) => {
    // Setiap GET daftar stok dijawab 500; React Query mengulang sekali (retry 1).
    await page.route(/\/api\/inventory(\?|$)/, (route) =>
      route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ status: "error", message: "uji gagal memuat stok" }),
      }),
    );
    await page.goto(URL_OUTLET, { waitUntil: "commit" });
    await expect(page.getByRole("alert").filter({ hasText: "Gagal memuat stok." })).toBeVisible();
    await expect(page.locator("table")).toHaveCount(0);
  });
});

test.describe("Inventaris gudang", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("menampilkan stok gudang yang dikirim server", async ({ page }) => {
    const { total, kueri } = await bukaGudang(page);
    test.skip(total === 0, "Belum ada stok di gudang");
    expect([kueri.get("page"), kueri.get("limit")]).toEqual(["1", String(UKURAN_AWAL)]);
    await periksaBaris(page, total);
  });

  test("tab stok kritis menyaring stok di bawah batas minimum", async ({ page }) => {
    const bukaKritis = async () => {
      const pKritis = tungguHalaman(page, getInventory((u) => u.searchParams.get("stokKritis") === "true"));
      await page.getByText("Stok Kritis").first().click();
      return pKritis;
    };
    const { data } = await bukaGudang(page);
    let kritis = await bukaKritis();
    // Bila data uji tidak punya stok kritis, satu bahan dijadikan kritis lewat
    // dialog batas minimum (stokMinimum > 0 dan stok <= stokMinimum, aturan
    // isStokKritis backend), lalu dikembalikan di finally.
    let semula: InventoryMentah | null = null;
    if (kritis.total === 0) {
      const inv = data.find((i) => i.item?.nama);
      test.skip(!inv, "Belum ada stok gudang yang bisa diuji");
      semula = inv!;
      await bukaGudang(page);
      await ubahStokMinimum(page, baris(page).filter({ hasText: inv!.item!.nama! }).first(), Math.floor(inv!.stok) + 1, KOLOM_GUDANG);
      await bukaGudang(page);
      kritis = await bukaKritis();
    }
    try {
      expect(kritis.total, "stok kritis gudang setelah disiapkan").toBeGreaterThan(0);
      expect(kritis.data.every((i) => i.isStokKritis), "hanya stok kritis").toBe(true);
      await periksaBaris(page, kritis.total);
    } finally {
      if (semula) {
        await bukaGudang(page);
        await ubahStokMinimum(page, baris(page).filter({ hasText: semula.item!.nama! }).first(), semula.stokMinimum, KOLOM_GUDANG);
      }
    }
  });

  test("pencarian mengirim kata kunci ke server dan menampilkan hasilnya", async ({ page }) => {
    const { data: inventory } = await bukaGudang(page);
    const nama = inventory.find((i) => i.item?.nama)?.item?.nama;
    test.skip(!nama, "Belum ada stok gudang bernama barang");

    const pCari = tungguHalaman(
      page,
      getInventory((u) => u.searchParams.get("cari") === nama),
    );
    await page.getByPlaceholder("Cari barang di gudang...").fill(nama!);
    const hasil = await pCari;

    test.skip(hasil.total === 0, "Pencarian gudang tidak mengembalikan data");
    await periksaBaris(page, hasil.total);
  });

  test("ubah batas minimum lalu kembalikan ke nilai semula", async ({ page }) => {
    const { data: inventory } = await bukaGudang(page);
    const inv = inventory.slice(0, UKURAN_AWAL).find((i) => i.item?.nama);
    test.skip(!inv, "Belum ada stok gudang yang bisa diuji");

    const target = baris(page).filter({ hasText: inv!.item!.nama! }).first();
    await ubahStokMinimum(page, target, inv!.stokMinimum + 1, KOLOM_GUDANG);
    await ubahStokMinimum(page, target, inv!.stokMinimum, KOLOM_GUDANG, PENGGUNA_UJI.nama);
  });

  test("opname tanpa selisih mengirim fisik aktual dan menutup dialog", async ({ page }) => {
    const { data: inventory } = await bukaGudang(page);
    const inv = inventory.slice(0, UKURAN_AWAL).find((i) => i.item?.nama);
    test.skip(!inv, "Belum ada stok gudang yang bisa diuji");

    const target = baris(page).filter({ hasText: inv!.item!.nama! }).first();
    await opnameTanpaSelisih(
      page,
      target,
      inv!.stok,
      KOLOM_GUDANG,
      "Masukkan hitungan riil...",
      "Contoh: Barang tumpah...",
    );
  });

  test("dialog tambah barang terbuka dan tertutup tanpa menyimpan", async ({ page }) => {
    await bukaGudang(page);
    let adaPost = false;
    page.on("request", (r) => {
      if (r.method() === "POST" && /\/api\/inventory(\?|$)/.test(r.url())) adaPost = true;
    });

    await page.getByRole("button", { name: /masukkan master data/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText("Tarik Master Data ke Gudang")).toBeVisible();
    await dialog.getByRole("button", { name: "Batal" }).click();

    await expect(dialog).toBeHidden();
    expect(adaPost).toBe(false);
  });

  test("gagal tambah barang: pesan gagal tampil dan dialog tetap terbuka", async ({ page }) => {
    await bukaGudang(page);
    await page.getByRole("button", { name: /masukkan master data/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText("Tarik Master Data ke Gudang")).toBeVisible();

    await dialog.getByText("Pilih bahan baku...").click();
    const opsi = page.getByRole("option");
    await expect(
      opsi.first().or(page.getByText("Semua master data sudah ada di gudang.")),
    ).toBeVisible();
    test.skip((await opsi.count()) === 0, "Semua master data sudah ada di gudang");
    await opsi.first().click();
    await dialog.getByPlaceholder("0").nth(0).fill("1");
    await dialog.getByPlaceholder("0").nth(1).fill("0");

    const pola = "**/api/inventory";
    await page.route(pola, (route) =>
      route.request().method() === "POST"
        ? route.fulfill({
            status: 500,
            contentType: "application/json",
            body: JSON.stringify({ status: "error", message: "uji gagal tambah" }),
          })
        : route.continue(),
    );
    await dialog.getByRole("button", { name: "Simpan ke Gudang" }).click();

    await expect(page.getByText("Gagal Menambahkan Barang")).toBeVisible();
    await expect(dialog).toBeVisible();
    await page.unroute(pola);
  });

  test("daftar stok gudang yang gagal dimuat menampilkan pesan galat, bukan tabel kosong", async ({ page }) => {
    // Setiap GET daftar stok dijawab 500; React Query mengulang sekali (retry 1).
    await page.route(/\/api\/inventory(\?|$)/, (route) =>
      route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ status: "error", message: "uji gagal memuat stok" }),
      }),
    );
    await page.goto(URL_GUDANG, { waitUntil: "commit" });
    await expect(page.getByRole("alert").filter({ hasText: "Gagal memuat stok gudang." })).toBeVisible();
    await expect(page.locator("table")).toHaveCount(0);
  });
});
test.describe("Tab Stok Kritis dari URL (LN16a)", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  for (const { nama, url, lokasi } of [
    { nama: "stok outlet", url: URL_OUTLET, lokasi: false },
    { nama: "inventaris gudang", url: URL_GUDANG, lokasi: true },
  ]) {
    test(`${nama}: ?tab=stok-kritis membuka tab Stok Kritis yang disaring server, dan Semua menghapusnya dari URL`, async ({
      page,
    }) => {
      await page.goto(url + "?tab=stok-kritis", { waitUntil: "commit" });
      const kritis = await tungguHalaman(
        page,
        getInventory((u) => u.searchParams.get("stokKritis") === "true" && u.searchParams.has("locationID") === lokasi),
      );
      expect(kritis.data.every((i) => i.isStokKritis), "server hanya mengirim stok kritis").toBe(true);
      // Tab aktif berlatar rose (kelas tab Stok Kritis yang terpilih).
      await expect(page.getByRole("button", { name: "Stok Kritis" })).toHaveClass(/bg-rose-500/);

      const tSemua = tungguHalaman(page, getInventory((u) => !u.searchParams.has("stokKritis")));
      await page.getByRole("button", { name: /^Semua/ }).click();
      await tSemua;
      await expect(page).toHaveURL(url);
    });
  }
});
