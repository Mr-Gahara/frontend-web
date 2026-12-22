import { expect, type Locator, type Page, type Request, type Response } from "@playwright/test";
import { aksiBahanBaku } from "../../features/bahan-baku/izin";
import { aksiKategori } from "../../features/kategori/izin";
import { aksiProduk } from "../../features/produk/izin";
import { bolehHitungOpname, bolehTinjauOpname } from "../../features/stock-opname/izin";
import { opnameOwnerDiajukan, pembuatTidakMenyetujui } from "./opname-peran-uji";
import { PESAN_DOKUMEN_LUAR_LOKASI_KERJA } from "../../lib/api/error";
import { IZIN, IZIN_LINTAS_OUTLET } from "../../lib/auth/permissions";
import { dariLonceng } from "./lonceng-uji";
import { masukUlang } from "./masuk-uji";
import { masukPeran, type PeranTemplate, type Rekaman } from "./peran-uji";
import { unik } from "./reservasi-uji";
import {
  Catatan,
  LEBAR,
  aturLebar,
  boleh,
  bukaLaman,
  menuPerLebar,
  tombolPerLebar,
  tunggu,
  unduhBulan,
} from "./skenario-peran-uji";
import { api, bukaDenganAuth, type Auth } from "./transfer-uji";

/*
 * Skenario khusus per peran PW68 (produk, kategori, bahan baku, stok outlet,
 * jurnal stok, stock opname, dan stock adjustment outlet;
 * referensi/peta-uji-peran.md, Skenario PW68). Keputusan pemilik proyek lewat
 * dialog PW68 (7 Desember 2026):
 *
 * - Ubah batas minimum dan Sesuaikan stok memakai bahan fixture tetap
 *   "E2E Peran PW68 Stok" (stok outlet 10, tidak pernah dihapus): minimum
 *   diubah lalu dikembalikan, stok +1 lalu kembali, sehingga jurnal bertambah
 *   dua baris per template.
 * - Opname penuh per template: buat, isi seluruh hitungan sama dengan stok
 *   sistem, simpan, ajukan. Manajer dan General Manajer juga menolak,
 *   mengajukan ulang, dan menyetujui (adjustment selisih 0, rinciannya dibuka),
 *   lalu membuat opname kedua dan membatalkannya. Opname terbuka peran lain
 *   dibatalkan Owner sesudahnya.
 * - Guest ikut: ke-14 rute dibuka dan harus ditolak tanpa permintaan data.
 *
 * Harapan tombol dan menu dihitung dari features/<modul>/izin.ts. Data uji
 * berawalan "E2E Peran PW68" selain fixture dibersihkan Owner sesudahnya.
 */

const O = "/dashboard/outlet/inventaris";
const R = {
  produk: `${O}/produk`,
  buatProduk: `${O}/produk/buatProduk`,
  ubahProduk: `${O}/produk/[id]/edit`,
  kategori: `${O}/kategori`,
  bahan: `${O}/bahanBaku`,
  buatBahan: `${O}/bahanBaku/buatBahanBaku`,
  ubahBahan: `${O}/bahanBaku/[id]/edit`,
  stok: `${O}/stok`,
  opname: `${O}/stockOpname`,
  buatOpname: `${O}/stockOpname/buatStockOpname`,
  rincianOpname: `${O}/stockOpname/[id]`,
  adjustment: `${O}/stockAdjustment`,
  rincianAdjustment: `${O}/stockAdjustment/[id]`,
  jurnal: `${O}/jurnalStok`,
} as const;

/** Rute singkat untuk rekaman (peta memakai awalan O untuk ruang outlet). */
const singkat = (url: string) => url.replace("/dashboard/outlet", "O");

const AWALAN = "E2E Peran PW68";
export const NAMA_FIXTURE_STOK = `${AWALAN} Stok`;
const STOK_FIXTURE = 10;

/** Endpoint data halaman PW68: tidak boleh diminta di laman yang ditolak. */
const DATA_LAMAN = /\/api\/(produk|kategori|bahanbaku|inventory|stockopname|jurnalstok)(\/|\?|$)/i;

type Mentah = { id?: string; _id?: string };
const idDari = (x: Mentah | null | undefined) => String(x?.id ?? x?._id ?? "");
const jsonData = async <T>(r: Response) => ((await r.json()) as { data: T }).data;

interface Fixture {
  bahanId: string;
  inventoryId: string;
  stok: number;
  stokMinimum: number;
}

interface Data {
  outletId: string;
  fixture: Fixture;
  /** Dokumen ruang gudang untuk bukti penjaga ruang di rincian outlet. */
  opnameGudang?: { id: string; nomor: string };
  adjustmentGudang?: { id: string; nomor: string };
}

interface ItemOpname {
  itemId: string;
  namaSnapshot: string;
  qtySystemSnapshot: number;
  qtyPhysical: number | null;
}
interface DetailOpname {
  id: string;
  nomorOpname: string;
  status: string;
  items: ItemOpname[];
}

// --- Persiapan dan pembersihan Owner ---

async function bacaInventory(page: Page, owner: Auth, outletId: string, nama: string) {
  const r = await api<(Mentah & { item?: { id?: string; nama?: string }; stok: number; stokMinimum: number })[]>(
    page,
    owner,
    "GET",
    `/inventory?page=1&limit=20&locationID=${outletId}&cari=${encodeURIComponent(nama)}`,
  );
  expect(r.status, "baca inventory " + nama + ": " + r.pesan).toBe(200);
  return (r.data ?? []).find((x) => x.item?.nama === nama);
}

async function bacaFixture(page: Page, owner: Auth, outletId: string): Promise<Fixture | null> {
  const inv = await bacaInventory(page, owner, outletId, NAMA_FIXTURE_STOK);
  if (!inv) return null;
  return { bahanId: String(inv.item?.id ?? ""), inventoryId: idDari(inv), stok: inv.stok, stokMinimum: inv.stokMinimum };
}

/** Jumlah baris jurnal fixture di outlet (pagination.total). */
async function jumlahJurnal(page: Page, owner: Auth, outletId: string): Promise<number> {
  const res = await page.request.get(
    `http://localhost:3000/api/jurnalstok?locationID=${outletId}&cari=${encodeURIComponent(NAMA_FIXTURE_STOK)}&page=1&limit=1`,
    { headers: { Authorization: owner() } },
  );
  expect(res.status(), "baca jurnal fixture").toBe(200);
  return Number(((await res.json()) as { pagination?: { total?: number } }).pagination?.total ?? 0);
}

/** Bahan fixture tetap (keputusan PW68): dibuat sekali, stok dan minimum dikembalikan bila sisa run berbeda. */
async function pastikanFixture(page: Page, owner: Auth, outletId: string): Promise<Fixture> {
  let f = await bacaFixture(page, owner, outletId);
  if (!f) {
    const r = await api(page, owner, "POST", "/bahanbaku", {
      namaBahan: NAMA_FIXTURE_STOK,
      satuan: "pcs",
      stok: STOK_FIXTURE,
      stokMinimum: 0,
      locationID: outletId,
    });
    expect(r.status, "buat bahan fixture PW68: " + r.pesan).toBe(201);
    f = await bacaFixture(page, owner, outletId);
  }
  expect(f, "inventory outlet bahan fixture PW68").toBeTruthy();
  const fx = f as Fixture;
  if (fx.stok !== STOK_FIXTURE) {
    const r = await api(page, owner, "POST", `/inventory/${fx.inventoryId}/opname`, {
      fisikAktual: STOK_FIXTURE,
      catatan: "E2E pemulihan fixture PW68",
    });
    expect(r.status, "pulihkan stok fixture: " + r.pesan).toBe(200);
  }
  if (fx.stokMinimum !== 0) {
    const r = await api(page, owner, "PATCH", `/inventory/${fx.inventoryId}/minimum-stok`, { stokMinimum: 0 });
    expect(r.status, "pulihkan minimum fixture: " + r.pesan).toBe(200);
  }
  return { ...fx, stok: STOK_FIXTURE, stokMinimum: 0 };
}

async function bersihkanSisa(page: Page, owner: Auth) {
  // Opname outlet uji yang masih terbuka menghalangi pembuatan opname berikutnya.
  const opname = (await api<(Mentah & { status: string; catatan?: string; lokasi?: { tipe?: string } })[]>(
    page,
    owner,
    "GET",
    "/stockopname?page=1&limit=50&tipeLokasi=Outlet",
  )).data ?? [];
  for (const o of opname.filter((x) => ["DRAFT", "SUBMITTED", "REJECTED"].includes(x.status) && x.catatan?.startsWith(AWALAN))) {
    const r = await api(page, owner, "PATCH", `/stockopname/${idDari(o)}/cancel`, {});
    expect.soft(r.status, `batalkan opname sisa ${idDari(o)}: ${r.pesan}`).toBe(200);
  }
  const produk = (await api<(Mentah & { namaProduk: string })[]>(page, owner, "GET", `/produk?page=1&limit=50&cari=${encodeURIComponent(AWALAN)}`)).data ?? [];
  for (const p of produk.filter((x) => x.namaProduk.startsWith(AWALAN))) {
    const r = await api(page, owner, "DELETE", "/produk/" + idDari(p));
    expect.soft(r.status, `hapus produk sisa ${p.namaProduk}: ${r.pesan}`).toBe(200);
  }
  const bahan = (await api<(Mentah & { namaBahan: string })[]>(page, owner, "GET", "/bahanbaku")).data ?? [];
  for (const b of bahan.filter((x) => x.namaBahan.startsWith(AWALAN) && x.namaBahan !== NAMA_FIXTURE_STOK)) {
    const r = await api(page, owner, "DELETE", "/bahanbaku/" + idDari(b));
    expect.soft(r.status, `hapus bahan sisa ${b.namaBahan}: ${r.pesan}`).toBe(200);
  }
  const kategori = (await api<(Mentah & { namaKategori: string })[]>(page, owner, "GET", "/kategori")).data ?? [];
  for (const k of kategori.filter((x) => x.namaKategori.startsWith(AWALAN))) {
    const r = await api(page, owner, "DELETE", "/kategori/" + idDari(k));
    expect.soft(r.status, `hapus kategori sisa ${k.namaKategori}: ${r.pesan}`).toBe(200);
  }
}

async function dokumenGudang(page: Page, owner: Auth, jalur: string, nomor: string) {
  const r = await api<(Mentah & Record<string, unknown>)[]>(page, owner, "GET", `${jalur}?page=1&limit=1&tipeLokasi=Gudang`);
  const d = (r.data ?? [])[0];
  return d ? { id: idDari(d), nomor: String(d[nomor] ?? "") } : undefined;
}

async function siapkanData(page: Page, owner: Auth): Promise<Data> {
  const lokasi = await api<Mentah>(page, owner, "GET", "/location/current");
  expect(lokasi.status, "outlet tenant: " + lokasi.pesan).toBe(200);
  const outletId = idDari(lokasi.data);
  return {
    outletId,
    fixture: await pastikanFixture(page, owner, outletId),
    opnameGudang: await dokumenGudang(page, owner, "/stockopname", "nomorOpname"),
    adjustmentGudang: await dokumenGudang(page, owner, "/stockopname/adjustments", "nomorAdjustment"),
  };
}

// --- Guest: ke-14 rute ditolak tanpa permintaan data ---

const ditolak = (page: Page) =>
  page.getByRole("heading", { name: "Akses ditolak" }).or(page.getByText("Ruang ini di luar lokasi kerja Anda.", { exact: true }));

async function ujiDitolak(page: Page, idNyata: Map<string, string>, c: Catatan) {
  for (const rute of Object.values(R)) {
    const alamat = rute.replace("[id]", idNyata.get(rute) ?? "000000000000000000000000");
    const diminta: string[] = [];
    const catat = (r: { url: () => string; method: () => string }) => {
      if (DATA_LAMAN.test(r.url()) && !dariLonceng(r.url())) diminta.push(`${r.method()} ${new URL(r.url()).pathname}`);
    };
    await page.goto(alamat, { waitUntil: "commit" });
    page.on("request", catat);
    await expect(ditolak(page).first()).toBeVisible({ timeout: 20_000 });
    await page.waitForLoadState("networkidle");
    page.off("request", catat);
    const tolak = await ditolak(page).first().innerText();
    c.cek(
      singkat(rute),
      "dibuka Guest",
      "Akses ditolak, tanpa permintaan data laman",
      `${tolak}; ${diminta.length ? "meminta " + [...new Set(diminta)].join(", ") : "tanpa permintaan data"}`,
      diminta.length === 0,
      await c.foto(`${singkat(rute)} ditolak`),
    );
  }
}

// --- Kategori, bahan baku, dan produk ---

interface Master {
  kategori?: { id: string; nama: string };
  bahan?: { id: string; nama: string };
  produk: { id: string; nama: string }[];
}

const barisDengan = (page: Page, teks: string) => page.locator("tbody tr").filter({ hasText: teks }).first();

async function cariDi(page: Page, placeholder: string, teks: string, pola: RegExp) {
  const t = page.waitForResponse(
    (r) => r.request().method() === "GET" && pola.test(r.url()) && new URL(r.url()).searchParams.get("cari") === teks,
  );
  t.catch(() => undefined); // galat ditangani di bawah; tanpa penolakan tak tertangani
  const kotak = page.getByPlaceholder(placeholder);
  const terkirim: string[] = [];
  const catat = (r: Request) => {
    if (r.method() === "GET" && pola.test(r.url())) terkirim.push(new URL(r.url()).searchParams.get("cari") ?? "(tanpa cari)");
  };
  page.on("request", catat);
  try {
    await kotak.fill(teks);
    await expect(kotak).toHaveValue(teks);
    await t;
  } catch (e) {
    // Urutan telusur pengujian.md (permintaan terkirim? apa yang menahan?), PW79.
    const isi = await kotak.inputValue().catch(() => "(tidak terbaca)");
    const dialogTerbuka = await page.getByRole("dialog").count();
    throw new Error(
      `cari "${teks}" tanpa permintaan: isian "${isi}", dialog terbuka ${dialogTerbuka}, ` +
        `permintaan sesudah isi [${terkirim.join(", ")}]`,
      { cause: e },
    );
  } finally {
    page.off("request", catat);
  }
  await expect(barisDengan(page, teks)).toBeVisible({ timeout: 20_000 });
}

async function ujiKategori(page: Page, peran: PeranTemplate, owner: Auth, m: Master, c: Catatan) {
  const rute = singkat(R.kategori);
  const aksi = aksiKategori(peran.izinDaftar);
  const res = await bukaLaman(page, R.kategori, /\/api\/kategori(\?|$)/i);
  const daftar = (await jsonData<(Mentah & { namaKategori: string })[]>(res)) ?? [];
  c.cek(rute, "daftar kategori", "GET /kategori 200", String(res.status()), res.status() === 200);
  await tombolPerLebar(page, c, rute, "tombol Tambah Kategori", { "Tambah Kategori": aksi.tambah }, async () => {
    await expect(page.getByRole("heading", { name: "Kelola Kategori" })).toBeVisible({ timeout: 20_000 });
  });
  const contoh = daftar[0]?.namaKategori;
  if (contoh) {
    await menuPerLebar(
      page,
      c,
      rute,
      "menu baris kategori",
      `Aksi kategori ${contoh}`,
      [...(aksi.ubah ? ["Edit"] : []), ...(aksi.hapus ? ["Hapus"] : [])],
      () => expect(page.getByText(contoh, { exact: true }).first()).toBeVisible({ timeout: 20_000 }),
    );
  }
  if (!aksi.tambah) return;

  const nama = `${AWALAN} Kategori ${unik()}`;
  await page.getByRole("button", { name: "Tambah Kategori" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(/nama kategori/i).fill(nama);
  await dialog.getByLabel(/kode kategori/i).fill("E2E" + unik().slice(-6));
  let t = tunggu(page, "POST", /\/api\/kategori$/i);
  await dialog.getByRole("button", { name: "Simpan", exact: true }).click();
  let r = await t;
  const id = r.status() < 300 ? idDari(await jsonData<Mentah>(r)) : "";
  await c.cekRespons(rute, "tambah kategori", "POST 201, kategori tersimpan", r, { cocok: Boolean(id), teks: nama });
  if (!id) return;
  m.kategori = { id, nama };
  if (!aksi.ubah) return;

  await expect(dialog).toBeHidden();
  // Daftar kategori disaring di klien (DataTable searchPlaceholder).
  await page.getByPlaceholder("Cari nama kategori...").fill(nama);
  await expect(barisDengan(page, nama)).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: `Aksi kategori ${nama}`, exact: true }).click();
  await page.getByRole("menuitem", { name: "Edit" }).click();
  const namaBaru = `${nama} Ubah`;
  await dialog.getByLabel(/nama kategori/i).fill(namaBaru);
  t = tunggu(page, "PUT", /\/api\/kategori\/[a-f0-9]{24}$/i);
  await dialog.getByRole("button", { name: "Simpan", exact: true }).click();
  r = await t;
  const baca = await api<{ namaKategori: string }>(page, owner, "GET", "/kategori/" + id);
  await c.cekRespons(rute, "ubah kategori", "PUT 200, nama berubah", r, {
    cocok: baca.data?.namaKategori === namaBaru,
    teks: `nama tersimpan ${baca.data?.namaKategori}`,
  });
  if (baca.data?.namaKategori === namaBaru) m.kategori.nama = namaBaru;
}

async function hapusKategori(page: Page, peran: PeranTemplate, owner: Auth, m: Master, c: Catatan) {
  if (!m.kategori || !aksiKategori(peran.izinDaftar).hapus) return;
  const rute = singkat(R.kategori);
  const { id, nama } = m.kategori;
  await bukaLaman(page, R.kategori, /\/api\/kategori(\?|$)/i);
  await page.getByPlaceholder("Cari nama kategori...").fill(nama);
  await page.getByRole("button", { name: `Aksi kategori ${nama}`, exact: true }).click();
  await page.getByRole("menuitem", { name: "Hapus" }).click();
  const t = tunggu(page, "DELETE", /\/api\/kategori\/[a-f0-9]{24}$/i);
  await page.getByRole("alertdialog").getByRole("button", { name: "Lanjutkan" }).click();
  const r = await t;
  const baca = await api(page, owner, "GET", "/kategori/" + id);
  await c.cekRespons(rute, "hapus kategori tanpa produk", "DELETE 200, kategori tidak ada lagi (404)", r, {
    cocok: baca.status === 404,
    teks: `GET sesudahnya ${baca.status}`,
  });
  if (baca.status === 404) m.kategori = undefined;
}

async function ujiBahan(page: Page, peran: PeranTemplate, owner: Auth, d: Data, m: Master, c: Catatan) {
  const rute = singkat(R.bahan);
  const aksi = aksiBahanBaku([...peran.izinDaftar]);
  const res = await bukaLaman(page, R.bahan, /\/api\/inventory(\?|$)/i);
  const lokasi = new URL(res.url()).searchParams.get("locationID");
  c.cek(rute, "daftar bahan baku outlet tenant", `GET /inventory 200, locationID ${d.outletId}`, `${res.status()}, locationID ${lokasi}`, res.status() === 200 && lokasi === d.outletId);
  await tombolPerLebar(page, c, rute, "tombol Tambah Bahan Baru", { "Tambah Bahan Baru": aksi.tambah }, async () => {
    await expect(page.getByRole("heading", { name: "Bahan Baku", exact: true })).toBeVisible({ timeout: 20_000 });
  });
  await cariDi(page, "Cari nama bahan baku di outlet ini...", NAMA_FIXTURE_STOK, /\/api\/inventory(\?|$)/i);
  await menuPerLebar(
    page,
    c,
    rute,
    "menu baris bahan baku",
    () => barisDengan(page, NAMA_FIXTURE_STOK).getByRole("button", { name: "Buka menu" }),
    [...(aksi.ubah ? ["Edit"] : []), ...(aksi.hapus ? ["Hapus"] : [])],
    () => expect(barisDengan(page, NAMA_FIXTURE_STOK)).toBeVisible({ timeout: 20_000 }),
  );
  if (!aksi.tambah) return;

  // Buat bahan dengan stok awal di outlet tenant.
  const nama = `${AWALAN} Bahan ${unik()}`;
  await page.getByRole("button", { name: "Tambah Bahan Baru" }).click();
  await page.waitForURL("**" + R.buatBahan);
  await page.locator("#namaBahan").fill(nama);
  await page.locator("#satuan-bahan").click();
  await page.getByRole("option", { name: "pcs", exact: true }).click();
  await page.locator("#stok").fill("5");
  await page.locator("#stokMinimum").fill("1");
  let t = tunggu(page, "POST", /\/api\/bahanbaku$/i);
  await page.getByRole("button", { name: /Simpan Bahan Baku/ }).click();
  let r = await t;
  const id = r.status() < 300 ? idDari(await jsonData<Mentah>(r)) : "";
  const inv = id ? await bacaInventory(page, owner, d.outletId, nama) : undefined;
  await c.cekRespons(singkat(R.buatBahan), "buat bahan baku dengan stok awal", "POST 201, stok outlet 5 dan minimum 1", r, {
    cocok: inv?.stok === 5 && inv.stokMinimum === 1,
    teks: `stok outlet ${inv?.stok ?? "-"}, minimum ${inv?.stokMinimum ?? "-"}`,
  });
  if (!id) return;
  m.bahan = { id, nama };
  await page.waitForURL("**" + R.bahan);
  if (!aksi.ubah) return;

  await cariDi(page, "Cari nama bahan baku di outlet ini...", nama, /\/api\/inventory(\?|$)/i);
  await barisDengan(page, nama).getByRole("button", { name: "Buka menu" }).click();
  await page.getByRole("menuitem", { name: "Edit" }).click();
  await page.waitForURL(/\/bahanBaku\/[a-f0-9]{24}\/edit$/);
  const namaBaru = `${nama} Ubah`;
  await page.locator("#namaBahan").fill(namaBaru);
  t = tunggu(page, "PUT", /\/api\/bahanbaku\/[a-f0-9]{24}$/i);
  await page.getByRole("button", { name: /Simpan Perubahan/ }).click();
  r = await t;
  const baca = await api<{ namaBahan: string }>(page, owner, "GET", "/bahanbaku/" + id);
  await c.cekRespons(singkat(R.ubahBahan), "ubah bahan baku", "PUT 200, nama berubah", r, {
    cocok: baca.data?.namaBahan === namaBaru,
    teks: `nama tersimpan ${baca.data?.namaBahan}`,
  });
  if (baca.data?.namaBahan === namaBaru) m.bahan.nama = namaBaru;
  await page.waitForURL("**" + R.bahan);
}

async function hapusBahan(page: Page, peran: PeranTemplate, owner: Auth, m: Master, c: Catatan) {
  if (!m.bahan || !aksiBahanBaku([...peran.izinDaftar]).hapus) return;
  const rute = singkat(R.bahan);
  const { id, nama } = m.bahan;
  await bukaLaman(page, R.bahan, /\/api\/inventory(\?|$)/i);
  await cariDi(page, "Cari nama bahan baku di outlet ini...", nama, /\/api\/inventory(\?|$)/i);
  await barisDengan(page, nama).getByRole("button", { name: "Buka menu" }).click();
  await page.getByRole("menuitem", { name: "Hapus" }).click();
  const t = tunggu(page, "DELETE", /\/api\/bahanbaku\/[a-f0-9]{24}$/i);
  await page.getByRole("alertdialog").getByRole("button", { name: /hapus/i }).click();
  const r = await t;
  const baca = await api(page, owner, "GET", "/bahanbaku/" + id);
  await c.cekRespons(rute, "hapus bahan tanpa riwayat", "DELETE 200, bahan tidak ada lagi (404)", r, {
    cocok: baca.status === 404,
    teks: `GET sesudahnya ${baca.status}`,
  });
  if (baca.status === 404) m.bahan = undefined;
}

async function isiFormProduk(page: Page, m: Master, nama: string) {
  await page.locator("#namaProduk").fill(nama);
  const pemicu = page.locator('[aria-labelledby="label-kategori-produk"]');
  const cari = page.getByRole("combobox", { name: "Cari kategori" }).or(page.getByPlaceholder("Cari kategori..."));
  await expect(async () => {
    if (!(await cari.first().isVisible())) await pemicu.click();
    await expect(cari.first()).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
  await cari.first().fill(m.kategori?.nama ?? "");
  await page.getByRole("option", { name: m.kategori?.nama ?? "", exact: true }).click();
  await page.getByLabel(/harga dasar/i).fill("4000");
  await page.getByLabel(/harga jual/i).fill("6000");
}

async function ujiProduk(page: Page, peran: PeranTemplate, owner: Auth, m: Master, c: Catatan) {
  const rute = singkat(R.produk);
  const aksi = aksiProduk(peran.izinDaftar);
  const res = await bukaLaman(page, R.produk, /\/api\/produk(\?|$)/i);
  const daftar = (await jsonData<(Mentah & { namaProduk: string })[]>(res)) ?? [];
  c.cek(rute, "daftar produk", "GET /produk 200", String(res.status()), res.status() === 200);
  await tombolPerLebar(page, c, rute, "tombol Tambah Produk", { "Tambah Produk": aksi.tambah }, async () => {
    await expect(page.getByRole("heading", { name: "Data Produk" })).toBeVisible({ timeout: 20_000 });
  });
  const tKritis = page.waitForResponse(
    (r) => r.request().method() === "GET" && /\/api\/produk(\?|$)/i.test(r.url()) && new URL(r.url()).searchParams.get("stokKritis") === "true",
  );
  await page.getByRole("button", { name: "Stok Kritis" }).click();
  const kritis = await tKritis;
  c.cek(rute, "tab Stok Kritis", "GET /produk?stokKritis=true 200", String(kritis.status()), kritis.status() === 200);
  await page.getByRole("button", { name: "Semua Produk" }).click();
  const contoh = daftar[0]?.namaProduk;
  if (contoh) {
    await menuPerLebar(
      page,
      c,
      rute,
      "menu baris produk",
      `Aksi produk ${contoh}`,
      [...(aksi.ubah ? ["Edit Produk"] : []), ...(aksi.hapus ? ["Hapus Produk"] : [])],
      () => expect(page.getByText(contoh, { exact: true }).first()).toBeVisible({ timeout: 20_000 }),
    );
  }
  if (!aksi.tambah || !m.kategori || !m.bahan) return;

  // Produk beresep bahan uji.
  const namaResep = `${AWALAN} Produk Resep ${unik()}`;
  await page.getByRole("button", { name: "Tambah Produk" }).click();
  await page.waitForURL("**" + R.buatProduk);
  await isiFormProduk(page, m, namaResep);
  await page.getByRole("button", { name: "Tambah Bahan" }).click();
  await page.getByRole("combobox").filter({ hasText: /pilih bahan/i }).click();
  await page.getByRole("option", { name: new RegExp(m.bahan.nama) }).click();
  await page.locator('[aria-labelledby="resep-jumlah-0"]').fill("2");
  let t = tunggu(page, "POST", /\/api\/produk$/i);
  await page.getByRole("button", { name: "Simpan Produk Baru" }).click();
  let r = await t;
  const idResep = r.status() < 300 ? idDari(await jsonData<Mentah>(r)) : "";
  let baca = idResep ? await api<{ resep?: { bahanBakuID?: string | Mentah; jumlah?: number }[] }>(page, owner, "GET", "/produk/" + idResep) : undefined;
  const resep = baca?.data?.resep?.[0];
  const bahanResep = typeof resep?.bahanBakuID === "object" ? idDari(resep.bahanBakuID) : String(resep?.bahanBakuID ?? "");
  await c.cekRespons(singkat(R.buatProduk), "buat produk beresep bahan baku", "POST 201, resep 2 bahan uji tersimpan", r, {
    cocok: bahanResep === m.bahan.id && resep?.jumlah === 2,
    teks: `resep ${bahanResep || "-"} x${resep?.jumlah ?? "-"}`,
  });
  if (idResep) m.produk.push({ id: idResep, nama: namaResep });
  await page.waitForURL("**" + R.produk);

  // Produk tanpa resep dengan stok awal di outlet.
  const namaStok = `${AWALAN} Produk Stok ${unik()}`;
  await page.getByRole("button", { name: "Tambah Produk" }).click();
  await page.waitForURL("**" + R.buatProduk);
  await isiFormProduk(page, m, namaStok);
  await page.locator("#stok").fill("3");
  t = tunggu(page, "POST", /\/api\/produk$/i);
  await page.getByRole("button", { name: "Simpan Produk Baru" }).click();
  r = await t;
  const idStok = r.status() < 300 ? idDari(await jsonData<Mentah>(r)) : "";
  const bacaStok = idStok ? await api<{ stok?: number }>(page, owner, "GET", "/produk/" + idStok) : undefined;
  await c.cekRespons(singkat(R.buatProduk), "buat produk dengan stok awal", "POST 201, stok 3 tersimpan", r, {
    cocok: bacaStok?.data?.stok === 3,
    teks: `stok ${bacaStok?.data?.stok ?? "-"}`,
  });
  if (idStok) m.produk.push({ id: idStok, nama: namaStok });
  await page.waitForURL("**" + R.produk);
  if (!idResep || !aksi.ubah) return;

  await cariDi(page, "Cari nama produk...", namaResep, /\/api\/produk(\?|$)/i);
  await page.getByRole("button", { name: `Aksi produk ${namaResep}`, exact: true }).click();
  await page.getByRole("menuitem", { name: "Edit Produk" }).click();
  await page.waitForURL(/\/produk\/[a-f0-9]{24}\/edit$/);
  await expect(page.locator("#namaProduk")).toHaveValue(namaResep, { timeout: 20_000 });
  await page.getByLabel(/harga jual/i).fill("7500");
  t = tunggu(page, "PUT", /\/api\/produk\/[a-f0-9]{24}$/i);
  await page.getByRole("button", { name: "Simpan Perubahan" }).click();
  r = await t;
  baca = await api(page, owner, "GET", "/produk/" + idResep);
  const harga = (baca.data as { hargaJual?: number } | undefined)?.hargaJual;
  await c.cekRespons(singkat(R.ubahProduk), "ubah produk", "PUT 200, harga jual 7500", r, { cocok: harga === 7500, teks: `harga jual ${harga}` });
  await page.waitForURL("**" + R.produk);
}

async function hapusProduk(page: Page, peran: PeranTemplate, owner: Auth, m: Master, c: Catatan) {
  if (!aksiProduk(peran.izinDaftar).hapus) return;
  const rute = singkat(R.produk);
  for (const p of [...m.produk]) {
    await bukaLaman(page, R.produk, /\/api\/produk(\?|$)/i);
    await cariDi(page, "Cari nama produk...", p.nama, /\/api\/produk(\?|$)/i);
    await page.getByRole("button", { name: `Aksi produk ${p.nama}`, exact: true }).click();
    await page.getByRole("menuitem", { name: "Hapus Produk" }).click();
    const t = tunggu(page, "DELETE", /\/api\/produk\/[a-f0-9]{24}$/i);
    await page.getByRole("alertdialog").getByRole("button", { name: /^hapus$/i }).click();
    const r = await t;
    const baca = await api(page, owner, "GET", "/produk/" + p.id);
    await c.cekRespons(rute, "hapus produk", "DELETE 200, produk tidak ada lagi (404)", r, {
      cocok: baca.status === 404,
      teks: `${p.nama}: GET sesudahnya ${baca.status}`,
    });
    if (baca.status === 404) m.produk = m.produk.filter((x) => x.id !== p.id);
  }
}

// --- Stok outlet ---

async function bacaStokFixture(page: Page, owner: Auth, d: Data) {
  return bacaInventory(page, owner, d.outletId, NAMA_FIXTURE_STOK);
}

const pemicuStok = (page: Page): Locator => barisDengan(page, NAMA_FIXTURE_STOK).getByRole("button", { name: "Buka menu" });

async function ubahMinimum(page: Page, nilai: number) {
  await pemicuStok(page).click();
  await page.getByRole("menuitem", { name: "Ubah batas minimum" }).click();
  const dialog = page.getByRole("dialog", { name: "Atur Batas Minimum Stok" });
  await dialog.locator("#stok-minimum").fill(String(nilai));
  const t = tunggu(page, "PATCH", /\/api\/inventory\/[a-f0-9]{24}\/minimum-stok$/i);
  await dialog.getByRole("button", { name: "Simpan Perubahan" }).click();
  const r = await t;
  await expect(dialog).toBeHidden();
  return r;
}

async function sesuaikan(page: Page, nilai: number, catatan: string) {
  await pemicuStok(page).click();
  await page.getByRole("menuitem", { name: "Sesuaikan stok" }).click();
  const dialog = page.getByRole("dialog", { name: "Penyesuaian Fisik (Quick Opname)" });
  await dialog.locator("#stok-fisik").fill(String(nilai));
  await dialog.locator("#catatan-penyesuaian").fill(catatan);
  const t = tunggu(page, "POST", /\/api\/inventory\/[a-f0-9]{24}\/opname$/i);
  await dialog.getByRole("button", { name: "Eksekusi Koreksi" }).click();
  const r = await t;
  await expect(dialog).toBeHidden();
  return r;
}

async function ujiStok(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const rute = singkat(R.stok);
  const izin = peran.izinDaftar;
  const lintas = izin.includes(IZIN_LINTAS_OUTLET ?? "") && izin.includes(IZIN.location);
  const res = await bukaLaman(page, R.stok, /\/api\/inventory(\?|$)/i);
  const lokasi = new URL(res.url()).searchParams.get("locationID");
  c.cek(
    rute,
    "cakupan lokasi stok outlet",
    lintas ? "GET /inventory 200 Semua Lokasi tanpa locationID" : `GET /inventory 200, locationID ${d.outletId}`,
    `${res.status()}, locationID ${lokasi}`,
    res.status() === 200 && (lintas ? lokasi === null : lokasi === d.outletId),
  );
  await expect(page.getByRole("heading", { name: /stok/i, level: 1 })).toBeVisible({ timeout: 20_000 });
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    const ada = await page.getByRole("combobox", { name: "Lokasi" }).isVisible();
    c.cek(rute, `pemilih lokasi ${lebar} px`, lintas ? "tampil" : "tidak tampil", ada ? "tampil" : "tidak tampil", ada === lintas);
  }
  await aturLebar(page, 1280);
  const tKritis = page.waitForResponse(
    (r) => r.request().method() === "GET" && /\/api\/inventory(\?|$)/i.test(r.url()) && new URL(r.url()).searchParams.get("stokKritis") === "true" && !dariLonceng(r.url()),
  );
  await page.getByRole("button", { name: "Stok Kritis" }).click();
  const kritis = await tKritis;
  c.cek(rute, "tab Stok Kritis", "GET /inventory?stokKritis=true 200", String(kritis.status()), kritis.status() === 200);
  await page.getByRole("button", { name: "Semua Stok" }).click();
  await unduhBulan(page, c, rute, "stok saat ini", /\/api\/inventory(\?|$)/i);

  await cariDi(page, "Cari nama barang...", NAMA_FIXTURE_STOK, /\/api\/inventory(\?|$)/i);
  const ubah = izin.includes(IZIN.ubahStokMinimum);
  const koreksi = izin.includes(IZIN.opnameInventory);
  await menuPerLebar(
    page,
    c,
    rute,
    "menu baris stok",
    () => pemicuStok(page),
    [...(ubah ? ["Ubah batas minimum"] : []), ...(koreksi ? ["Sesuaikan stok"] : [])],
    () => expect(barisDengan(page, NAMA_FIXTURE_STOK)).toBeVisible({ timeout: 20_000 }),
  );

  if (ubah) {
    let r = await ubahMinimum(page, 4);
    let baca = await bacaStokFixture(page, owner, d);
    await c.cekRespons(rute, "ubah batas minimum", "PATCH 200, minimum 4 tersimpan", r, { cocok: baca?.stokMinimum === 4, teks: `minimum ${baca?.stokMinimum}` });
    r = await ubahMinimum(page, d.fixture.stokMinimum);
    baca = await bacaStokFixture(page, owner, d);
    await c.cekRespons(rute, "kembalikan batas minimum", `PATCH 200, minimum kembali ${d.fixture.stokMinimum}`, r, {
      cocok: baca?.stokMinimum === d.fixture.stokMinimum,
      teks: `minimum ${baca?.stokMinimum}`,
    });
  }
  if (koreksi) {
    const jurnalAwal = await jumlahJurnal(page, owner, d.outletId);
    let r = await sesuaikan(page, d.fixture.stok + 1, `${AWALAN} ${peran.id} +1`);
    let baca = await bacaStokFixture(page, owner, d);
    let jurnal = await jumlahJurnal(page, owner, d.outletId);
    await c.cekRespons(rute, "sesuaikan stok +1", `POST 200, stok ${d.fixture.stok + 1}, jurnal bertambah 1`, r, {
      cocok: baca?.stok === d.fixture.stok + 1 && jurnal === jurnalAwal + 1,
      teks: `stok ${baca?.stok}, jurnal ${jurnalAwal} menjadi ${jurnal}`,
    });
    r = await sesuaikan(page, d.fixture.stok, `${AWALAN} ${peran.id} kembali`);
    baca = await bacaStokFixture(page, owner, d);
    jurnal = await jumlahJurnal(page, owner, d.outletId);
    await c.cekRespons(rute, "sesuaikan stok kembali", `POST 200, stok ${d.fixture.stok}, jurnal bertambah 2`, r, {
      cocok: baca?.stok === d.fixture.stok && jurnal === jurnalAwal + 2,
      teks: `stok ${baca?.stok}, jurnal ${jurnalAwal} menjadi ${jurnal}`,
    });
  }
}

// --- Jurnal stok ---

async function ujiJurnal(page: Page, peran: PeranTemplate, d: Data, c: Catatan) {
  const rute = singkat(R.jurnal);
  const res = await bukaLaman(page, R.jurnal, /\/api\/jurnalstok(\?|$)/i);
  const q = new URL(res.url()).searchParams;
  c.cek(
    rute,
    "jurnal outlet tenant dengan periode",
    `GET /jurnalstok 200, locationID ${d.outletId}, dari dan sampai terisi`,
    `${res.status()}, locationID ${q.get("locationID")}, dari ${q.get("dari")}, sampai ${q.get("sampai")}`,
    res.status() === 200 && q.get("locationID") === d.outletId && Boolean(q.get("dari")) && Boolean(q.get("sampai")),
  );
  const t = page.waitForResponse(
    (r) => r.request().method() === "GET" && /\/api\/jurnalstok(\?|$)/i.test(r.url()) && new URL(r.url()).searchParams.get("cari") === NAMA_FIXTURE_STOK,
  );
  await page.getByPlaceholder("Cari nama bahan...").fill(NAMA_FIXTURE_STOK);
  const cari = await t;
  const total = Number(((await cari.json()) as { pagination?: { total?: number } }).pagination?.total ?? 0);
  // Staff sampai GM memegang opname-inventory: Sesuaikan stok di atas mencatat dua baris bulan ini.
  const harapMin = peran.izinDaftar.includes(IZIN.opnameInventory) ? 2 : 0;
  await expect(barisDengan(page, NAMA_FIXTURE_STOK)).toBeVisible({ timeout: 20_000 });
  c.cek(rute, "cari jurnal bahan fixture", `GET cari 200, sedikitnya ${harapMin} baris periode berjalan`, `${cari.status()}, ${total} baris`, cari.status() === 200 && total >= harapMin, await c.foto(`${rute} cari`));
  await unduhBulan(page, c, rute, "jurnal stok", /\/api\/jurnalstok(\?|$)/i);
}

// --- Stock opname ---

const patchOpname = (aksi: string) => (r: Response) =>
  r.request().method() === "PATCH" && new RegExp(`/api/stockopname/[a-f0-9]{24}/${aksi}$`, "i").test(r.url());

async function bacaOpname(page: Page, owner: Auth, id: string) {
  return (await api<DetailOpname>(page, owner, "GET", "/stockopname/" + id)).data;
}

async function penjagaRuang(
  page: Page,
  c: Catatan,
  rute: string,
  url: string,
  dok: { id: string; nomor: string } | undefined,
  berlokasiKerja: boolean,
) {
  if (!dok) {
    c.cek(rute, "dokumen ruang gudang di rincian outlet", "ditolak", "tidak ada dokumen gudang di data uji", true);
    return;
  }
  await page.goto(`${url}/${dok.id}`);
  // Staf berlokasi kerja Outlet ditolak backend 403 (tolakLuarLokasi): pesan lokasi kerja
  // (PW68, pemilik proyek); pengguna tanpa lokasi kerja menerima dokumennya lalu web menolaknya per ruang.
  const harapan = berlokasiKerja ? PESAN_DOKUMEN_LUAR_LOKASI_KERJA : "milik lokasi Gudang dan tidak ditampilkan di ruang ini";
  const pesan = page
    .getByText(/milik lokasi gudang/i)
    .or(page.getByText(PESAN_DOKUMEN_LUAR_LOKASI_KERJA, { exact: true }))
    .or(page.getByText(/gagal memuat|tidak ditemukan|akses ditolak/i));
  await expect(pesan.first()).toBeVisible({ timeout: 20_000 });
  const teks = await pesan.first().innerText();
  const nomorTampil = dok.nomor ? await page.getByText(dok.nomor, { exact: true }).count() : 0;
  c.cek(
    rute,
    "dokumen ruang gudang di rincian outlet",
    `${harapan}, tanpa nomornya`,
    `${teks.slice(0, 90)}; nomor tampil ${nomorTampil}`,
    nomorTampil === 0 && teks.includes(harapan),
    await c.foto(`${rute} gudang ditolak`),
  );
}

async function buatOpname(page: Page, c: Catatan, peran: PeranTemplate, label: string): Promise<string> {
  await page.getByRole("button", { name: "Buat Opname Baru" }).click();
  await page.waitForURL("**" + R.buatOpname);
  const tombol = page.getByRole("button", { name: /buat draft & mulai opname/i });
  await expect(tombol).toBeEnabled({ timeout: 20_000 });
  await page.getByPlaceholder("Misal: Audit rutin akhir bulan...").fill(`${AWALAN} ${peran.id} ${label} ${unik()}`);
  const t = tunggu(page, "POST", /\/api\/stockopname$/i);
  await tombol.click();
  const r = await t;
  const id = r.status() < 300 ? idDari(await jsonData<Mentah>(r)) : "";
  await c.cekRespons(singkat(R.buatOpname), `buat opname outlet (${label})`, "POST 201, DRAFT tersimpan", r, { cocok: Boolean(id), teks: `opname ${id || "-"}` });
  if (id) await page.waitForURL(new RegExp(`/stockOpname/${id}$`));
  return id;
}

async function ajukanOpname(page: Page, owner: Auth, c: Catatan, id: string, alamat: string) {
  await page.getByRole("button", { name: "Ajukan Pengajuan Opname" }).click();
  const t = page.waitForResponse(patchOpname("submit"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Ya, Kirim Pengajuan" }).click();
  const r = await t;
  const baca = await bacaOpname(page, owner, id);
  await c.cekRespons(singkat(R.rincianOpname), alamat, "PATCH 200, status SUBMITTED", r, { cocok: baca?.status === "SUBMITTED", teks: `status ${baca?.status}` });
}

async function ujiOpname(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const rute = singkat(R.opname);
  const izin = peran.izinDaftar;
  const hitung = bolehHitungOpname(izin);
  const tinjau = bolehTinjauOpname(izin);
  const bolehBuat = izin.includes(IZIN.buatStockOpname);
  const res = await bukaLaman(page, R.opname, /\/api\/stockopname(\?|$)/i);
  const q = new URL(res.url()).searchParams;
  c.cek(rute, "daftar opname outlet tenant", "GET /stockopname 200 hanya Outlet", `${res.status()}, tipeLokasi ${q.get("tipeLokasi")}, locationID ${q.get("locationID")}`, res.status() === 200 && (q.get("tipeLokasi") === "Outlet" || q.get("locationID") === d.outletId));
  await tombolPerLebar(page, c, rute, "tombol Buat Opname Baru", { "Buat Opname Baru": bolehBuat }, async () => {
    await expect(page.getByRole("heading", { name: "Stok Opname", level: 1 })).toBeVisible({ timeout: 20_000 });
  });
  await unduhBulan(page, c, rute, "stock opname", /\/api\/stockopname(\?|$)/i);
  await penjagaRuang(page, c, singkat(R.rincianOpname), R.opname, d.opnameGudang, Boolean(peran.lokasiKerja));
  if (!bolehBuat || !hitung) return;

  await bukaLaman(page, R.opname, /\/api\/stockopname(\?|$)/i);
  const id = await buatOpname(page, c, peran, "hitung");
  if (!id) return;

  // Isi seluruh hitungan sama dengan stok sistem, lalu simpan.
  await page.reload({ waitUntil: "commit" });
  const tDetail = page.waitForResponse((r) => r.request().method() === "GET" && new RegExp(`/api/stockopname/${id}(\\?|$)`).test(r.url()));
  const detail = await jsonData<DetailOpname>(await tDetail);
  const baris = page.locator("table tbody tr");
  for (const [i, item] of detail.items.entries()) {
    await expect(baris.nth(i)).toContainText(item.namaSnapshot);
    await baris.nth(i).getByPlaceholder("0").fill(String(item.qtySystemSnapshot));
  }
  let tP = page.waitForResponse(patchOpname("items"));
  await page.getByRole("button", { name: "Simpan Angka Sementara" }).click();
  let r = await tP;
  let baca = await bacaOpname(page, owner, id);
  const terisi = baca?.items.filter((x) => x.qtyPhysical === x.qtySystemSnapshot).length ?? 0;
  await c.cekRespons(singkat(R.rincianOpname), "simpan hitungan seluruh barang", `PATCH 200, ${detail.items.length} hitungan tersimpan`, r, {
    cocok: terisi === detail.items.length,
    teks: `${terisi} dari ${detail.items.length} sama dengan stok sistem`,
  });
  await ajukanOpname(page, owner, c, id, "ajukan opname");

  await tombolPerLebar(
    page,
    c,
    singkat(R.rincianOpname),
    "aksi peninjau opname SUBMITTED",
    // Pembuatnya sendiri: Setujui diganti keterangan (P97, PW111).
    { "Setujui & Sesuaikan Stok": false, "Tolak (Revisi)": tinjau, "Batalkan Sesi Opname": tinjau },
    async () => {
      await expect(page.getByRole("heading", { name: "Daftar Item & Hasil Perhitungan" })).toBeVisible({ timeout: 20_000 });
    },
  );
  if (!tinjau) return;

  // Tolak, ajukan ulang, lalu setujui (selisih 0, stok tidak berubah).
  await page.getByRole("button", { name: "Tolak (Revisi)" }).click();
  const dialog = page.getByRole("alertdialog");
  await dialog.getByPlaceholder("Misal: Harap hitung ulang bagian rak belakang.").fill(`${AWALAN} tolak`);
  tP = page.waitForResponse(patchOpname("reject"));
  await dialog.getByRole("button", { name: "Tolak Pengajuan" }).click();
  r = await tP;
  baca = await bacaOpname(page, owner, id);
  await c.cekRespons(singkat(R.rincianOpname), "tolak opname", "PATCH 200, status REJECTED", r, { cocok: baca?.status === "REJECTED", teks: `status ${baca?.status}` });
  await expect(page.getByRole("button", { name: "Ajukan Pengajuan Opname" })).toBeVisible({ timeout: 20_000 });
  await ajukanOpname(page, owner, c, id, "ajukan ulang opname");

  // Pembuat ditolak menyetujui opnamenya sendiri, lalu membatalkannya.
  const sendiri = await pembuatTidakMenyetujui(page, owner, id);
  c.cek(singkat(R.rincianOpname), "setujui opname buatan sendiri", "keterangan tampil, PATCH 403, status tetap SUBMITTED", `PATCH ${sendiri.status} ${sendiri.pesan}; status ${sendiri.dokumen}`, sendiri.status === 403 && sendiri.dokumen === "SUBMITTED", await c.foto(`${singkat(R.rincianOpname)} buatan sendiri`));
  await page.getByRole("button", { name: "Batalkan Sesi Opname" }).click();
  tP = page.waitForResponse(patchOpname("cancel"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Ya, Batalkan Permanen" }).click();
  r = await tP;
  baca = await bacaOpname(page, owner, id);
  await c.cekRespons(singkat(R.rincianOpname), "batalkan opname SUBMITTED buatan sendiri", "PATCH 200, status CANCELLED", r, { cocok: baca?.status === "CANCELLED", teks: `status ${baca?.status}` });

  // Persetujuan diuji pada opname buatan Owner.
  const idOwner = await opnameOwnerDiajukan(page, owner, d.outletId, `${AWALAN} ${peran.id} buatan Owner ${unik()}`);
  await page.goto(`${R.opname}/${idOwner}`);
  const stokAwal = (await bacaStokFixture(page, owner, d))?.stok;
  await page.getByRole("button", { name: "Setujui & Sesuaikan Stok" }).click({ timeout: 20_000 });
  tP = page.waitForResponse(patchOpname("approve"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Eksekusi Penyesuaian Stok" }).click();
  r = await tP;
  baca = await bacaOpname(page, owner, idOwner);
  const stokAkhir = (await bacaStokFixture(page, owner, d))?.stok;
  await c.cekRespons(singkat(R.rincianOpname), "setujui opname", "PATCH 200, status APPROVED, stok fixture tidak berubah", r, {
    cocok: baca?.status === "APPROVED" && stokAkhir === stokAwal,
    teks: `status ${baca?.status}, stok fixture ${stokAwal} menjadi ${stokAkhir}`,
  });
  await expect(page.getByText("Opname Disetujui")).toBeVisible({ timeout: 20_000 });

  // Rincian adjustment hasil persetujuan, dengan sumber dokumen opname ini.
  await page.getByRole("button", { name: /lihat jurnal penyesuaian/i }).or(page.getByRole("link", { name: /lihat jurnal penyesuaian/i })).first().click();
  await page.waitForURL(/\/stockAdjustment\/[a-f0-9]{24}$/);
  const sumber = page.getByText(/sumber dokumen:/i);
  await expect(sumber).toBeVisible({ timeout: 20_000 });
  const teksSumber = await sumber.innerText();
  c.cek(
    singkat(R.rincianAdjustment),
    "rincian adjustment hasil opname",
    `sumber dokumen ${baca?.nomorOpname}`,
    teksSumber.slice(0, 120),
    Boolean(baca?.nomorOpname) && teksSumber.includes(baca?.nomorOpname ?? "-"),
    await c.foto(`${singkat(R.rincianAdjustment)} hasil opname`),
  );

  // Opname kedua dibuat lalu dibatalkan sendiri.
  await bukaLaman(page, R.opname, /\/api\/stockopname(\?|$)/i);
  const idBatal = await buatOpname(page, c, peran, "batal");
  if (!idBatal) return;
  await page.getByRole("button", { name: "Batalkan Sesi Opname" }).click();
  tP = page.waitForResponse(patchOpname("cancel"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Ya, Batalkan Permanen" }).click();
  r = await tP;
  const batal = await bacaOpname(page, owner, idBatal);
  await c.cekRespons(singkat(R.rincianOpname), "batalkan opname DRAFT", "PATCH 200, status CANCELLED", r, { cocok: batal?.status === "CANCELLED", teks: `status ${batal?.status}` });
}

// --- Stock adjustment ---

async function ujiAdjustment(page: Page, peran: PeranTemplate, d: Data, c: Catatan) {
  const rute = singkat(R.adjustment);
  const res = await bukaLaman(page, R.adjustment, /\/api\/stockopname\/adjustments(\?|$)/i);
  const q = new URL(res.url()).searchParams;
  const daftar = (await jsonData<(Mentah & { lokasi?: { tipe?: string } })[]>(res)) ?? [];
  const bukanOutlet = daftar.filter((x) => x.lokasi?.tipe && x.lokasi.tipe !== "Outlet").length;
  c.cek(
    rute,
    "daftar adjustment lokasi Outlet saja",
    "GET 200, tipeLokasi Outlet, tanpa baris lokasi lain",
    `${res.status()}, tipeLokasi ${q.get("tipeLokasi")}, locationID ${q.get("locationID")}, ${bukanOutlet} baris bukan Outlet dari ${daftar.length}`,
    res.status() === 200 && (q.get("tipeLokasi") === "Outlet" || q.get("locationID") === d.outletId) && bukanOutlet === 0,
  );
  await unduhBulan(page, c, rute, "stock adjustment", /\/api\/stockopname\/adjustments(\?|$)/i);
  const pertama = daftar[0];
  if (pertama) {
    await page.goto(`${R.adjustment}/${idDari(pertama)}`);
    const sumber = page.getByText(/sumber dokumen:/i);
    await expect(sumber).toBeVisible({ timeout: 20_000 });
    c.cek(singkat(R.rincianAdjustment), "rincian adjustment dan sumber dokumen", "Sumber dokumen tampil", (await sumber.innerText()).slice(0, 120), true, await c.foto(`${singkat(R.rincianAdjustment)} rincian`));
  }
  await penjagaRuang(page, c, singkat(R.rincianAdjustment), R.adjustment, d.adjustmentGudang, Boolean(peran.lokasiKerja));
}

// --- Jalankan ---

export async function jalankanPw68(page: Page, peran: PeranTemplate, rekaman: Rekaman): Promise<string[]> {
  const c = new Catatan(page, rekaman);
  const m: Master = { produk: [] };
  const ownerAwal = await bukaDenganAuth(page, "/dashboard");
  await bersihkanSisa(page, ownerAwal);
  const d = await siapkanData(page, ownerAwal);
  const { owner, idNyata } = await masukPeran(page, peran);
  try {
    if (peran.id === "guest") {
      await ujiDitolak(page, idNyata, c);
      return c.salah;
    }
    if (boleh(peran, R.kategori)) await ujiKategori(page, peran, owner, m, c);
    if (boleh(peran, R.bahan)) await ujiBahan(page, peran, owner, d, m, c);
    if (boleh(peran, R.produk)) await ujiProduk(page, peran, owner, m, c);
    await hapusProduk(page, peran, owner, m, c);
    await hapusBahan(page, peran, owner, m, c);
    await hapusKategori(page, peran, owner, m, c);
    if (boleh(peran, R.stok)) await ujiStok(page, peran, owner, d, c);
    if (boleh(peran, R.jurnal)) await ujiJurnal(page, peran, d, c);
    if (boleh(peran, R.opname)) await ujiOpname(page, peran, owner, d, c);
    if (boleh(peran, R.adjustment)) await ujiAdjustment(page, peran, d, c);
  } finally {
    await aturLebar(page, 1280);
    await masukUlang(page);
    const ownerBaru = await bukaDenganAuth(page, "/dashboard");
    await bersihkanSisa(page, ownerBaru);
    await pastikanFixture(page, ownerBaru, d.outletId);
  }
  return c.salah;
}
