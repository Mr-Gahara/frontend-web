import { expect, test, type Page } from "@playwright/test";
import { api, bukaDenganAuth, login, type Auth } from "../../../helpers/transfer-uji";
import { masukSebagai } from "../../../helpers/terkunci-uji";

/*
 * Hapus barang gudang yang salah dimasukkan (PW78, frontend-web#3; backend
 * P95, butir 203): hanya baris stok 0 tanpa riwayat di gudang itu. Bahan uji
 * disiapkan lewat API. Bahan berriwayat bernama tetap dan dipakai ulang,
 * karena backend tidak mengizinkannya dihapus.
 */
const URL_GUDANG = "/dashboard/gudang/inventaris";
const NAMA_RIWAYAT = "E2E Hapus Gudang Berriwayat";
type Berid = { id?: string; _id?: string };
type Baris = Berid & { stok: number; item: (Berid & { nama?: string }) | null };
const idDari = (x: Berid | null | undefined) => String(x?.id ?? x?._id ?? "");

async function lokasiUji(page: Page, auth: Auth) {
  const r = await api<(Berid & { tipe?: string })[]>(page, auth, "GET", "/location");
  const cari = (tipe: string) => idDari((r.data ?? []).find((l) => l.tipe === tipe));
  expect(cari("Outlet") && cari("Gudang"), "tenant uji punya outlet dan gudang").toBeTruthy();
  return { outlet: cari("Outlet"), gudang: cari("Gudang") };
}

async function barisGudang(page: Page, auth: Auth, gudang: string, nama: string) {
  const r = await api<Baris[]>(page, auth, "GET", `/inventory?page=1&limit=20&locationID=${gudang}&cari=${encodeURIComponent(nama)}`);
  expect(r.status, `baca inventory ${nama}: ${r.pesan}`).toBe(200);
  return (r.data ?? []).find((i) => i.item?.nama === nama);
}

/** Bahan master beserta barisnya di gudang; mengembalikan id bahan master. */
async function masukkan(page: Page, auth: Auth, l: { outlet: string; gudang: string }, nama: string, stok: number) {
  const bahan = await api<Berid>(page, auth, "POST", "/bahanbaku", { namaBahan: nama, satuan: "pcs", stok: 0, stokMinimum: 0, locationID: l.outlet });
  expect(bahan.status, `buat bahan ${nama}: ${bahan.pesan}`).toBe(201);
  const r = await api(page, auth, "POST", "/inventory", { bahanBakuID: idDari(bahan.data), locationID: l.gudang, stok, stokMinimum: 0 });
  expect(r.status, `masukkan ${nama} ke gudang: ${r.pesan}`).toBe(201);
  return idDari(bahan.data);
}

async function bukaMenu(page: Page, nama: string) {
  await page.getByPlaceholder("Cari barang di gudang...").fill(nama);
  const baris = page.locator("tbody tr").filter({ hasText: nama });
  await expect(baris).toHaveCount(1, { timeout: 20_000 });
  // Klik tepat saat dialog dilepas (0 ms) sesekali tertelan pengembalian fokus
  // Radix; dengan jeda 50 ms menu selalu terbuka, jadi cukup diulang.
  const menu = page.getByRole("menuitem", { name: "Sesuaikan stok" });
  await expect(async () => {
    if (!(await menu.isVisible())) await baris.getByRole("button", { name: "Buka menu" }).click({ timeout: 2_000 });
    await expect(menu).toBeVisible({ timeout: 1_500 });
  }).toPass({ timeout: 15_000 });
}

const tungguHapus = (page: Page) =>
  page.waitForResponse((r) => r.request().method() === "DELETE" && /\/api\/inventory\/[a-f0-9]{24}$/i.test(r.url()));
const menuHapus = (page: Page) => page.getByRole("menuitem", { name: "Hapus dari gudang" });

test("barang stok 0 tanpa riwayat terhapus dari gudang; barang berstok tidak punya menu Hapus", async ({ page }) => {
  test.setTimeout(90_000);
  await login(page);
  const auth = await bukaDenganAuth(page, URL_GUDANG);
  const l = await lokasiUji(page, auth);
  const cap = Date.now();
  const salah = `E2E Hapus Gudang Salah ${cap}`;
  const berstok = `E2E Hapus Gudang Berstok ${cap}`;
  const idBahan = [await masukkan(page, auth, l, salah, 0), await masukkan(page, auth, l, berstok, 3)];
  try {
    await page.reload();
    await bukaMenu(page, berstok);
    await expect(menuHapus(page)).toHaveCount(0);
    await page.keyboard.press("Escape");

    await bukaMenu(page, salah);
    await menuHapus(page).click();
    const dialog = page.getByRole("alertdialog", { name: "Hapus dari Gudang?" });
    await dialog.getByRole("button", { name: "Batal" }).click();
    await expect(dialog).toBeHidden();
    expect(await barisGudang(page, auth, l.gudang, salah), "Batal tidak menghapus").toBeTruthy();

    await bukaMenu(page, salah);
    await menuHapus(page).click();
    const t = tungguHapus(page);
    await dialog.getByRole("button", { name: "Ya, Hapus" }).click();
    expect((await t).status(), "DELETE /inventory/:id").toBe(200);
    await expect(page.getByText("Barang Dihapus dari Gudang")).toBeVisible();
    await expect(dialog).toBeHidden();
    await expect(page.locator("tbody tr").filter({ hasText: salah })).toHaveCount(0);
    expect(await barisGudang(page, auth, l.gudang, salah), "baris gudang hilang").toBeFalsy();
    const master = await api<(Berid & { namaBahan: string })[]>(page, auth, "GET", "/bahanbaku");
    expect((master.data ?? []).some((b) => b.namaBahan === salah), "data master tetap ada").toBe(true);
  } finally {
    for (const id of idBahan) await api(page, auth, "DELETE", `/bahanbaku/${id}`);
  }
});

test("barang stok 0 yang punya riwayat ditolak: alasan backend tampil di dialog dan barisnya tetap", async ({ page }) => {
  test.setTimeout(90_000);
  await login(page);
  const auth = await bukaDenganAuth(page, URL_GUDANG);
  const l = await lokasiUji(page, auth);
  let baris = await barisGudang(page, auth, l.gudang, NAMA_RIWAYAT);
  if (!baris) {
    await masukkan(page, auth, l, NAMA_RIWAYAT, 2);
    baris = await barisGudang(page, auth, l.gudang, NAMA_RIWAYAT);
  }
  if (baris!.stok !== 0) {
    const r = await api(page, auth, "POST", `/inventory/${idDari(baris)}/opname`, { fisikAktual: 0, catatan: "E2E PW78 riwayat" });
    expect(r.status, `opname ke 0: ${r.pesan}`).toBe(200);
  }
  await page.reload();
  await bukaMenu(page, NAMA_RIWAYAT);
  await menuHapus(page).click();
  const dialog = page.getByRole("alertdialog", { name: "Hapus dari Gudang?" });
  const t = tungguHapus(page);
  await dialog.getByRole("button", { name: "Ya, Hapus" }).click();
  expect((await t).status(), "DELETE ditolak").toBe(409);
  await expect(dialog.getByRole("alert")).toContainText("sudah punya riwayat di lokasi ini");
  await expect(dialog.getByRole("button", { name: "Ya, Hapus" })).toHaveCount(0);
  await dialog.getByRole("button", { name: "Tutup" }).click();
  await expect(dialog).toBeHidden();
  expect(await barisGudang(page, auth, l.gudang, NAMA_RIWAYAT), "baris tetap ada").toBeTruthy();
});

test("tanpa delete-inventory menu Hapus tidak tampil di barang stok 0", async ({ page }) => {
  test.setTimeout(90_000);
  await login(page);
  const auth = await bukaDenganAuth(page, URL_GUDANG);
  const l = await lokasiUji(page, auth);
  const nama = `E2E Hapus Gudang Izin ${Date.now()}`;
  const id = await masukkan(page, auth, l, nama, 0);
  try {
    await masukSebagai(page, {
      nama: "E2E Gudang Tanpa Hapus",
      pin: "864245",
      deskripsi: "Peran uji e2e: izin baca Owner dan opname inventory, tanpa delete-inventory",
      izin: (n) => n.startsWith("read-") || n === "opname-inventory" || n === "akses-lintas-outlet",
    });
    await page.goto(URL_GUDANG);
    await bukaMenu(page, nama);
    await expect(menuHapus(page)).toHaveCount(0);
  } finally {
    await page.context().clearCookies();
    await login(page);
    const lagi = await bukaDenganAuth(page, URL_GUDANG);
    await api(page, lagi, "DELETE", `/bahanbaku/${id}`);
  }
});
