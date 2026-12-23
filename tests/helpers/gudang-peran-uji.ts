import { expect, type Locator, type Page, type Response } from "@playwright/test";
import { panelDashboardGudang } from "../../features/dashboard-gudang/izin";
import { aksiPembelianStok } from "../../features/pembelian-stok/izin";
import { bolehBuatSuratJalan, bolehSetujuiPengajuan, bolehTolakPengajuan } from "../../features/pengajuan-stok/izin";
import { bolehHitungOpname, bolehTinjauOpname } from "../../features/stock-opname/izin";
import { opnameOwnerDiajukan, pembuatTidakMenyetujui } from "./opname-peran-uji";
import { aksiSuratJalan } from "../../features/transfer-stok/izin";
import { IZIN } from "../../lib/auth/permissions";
import { daftarAkun, pilihAkun, saldoAkun, type AkunKasUji } from "./akun-kas-uji";
import { dariLonceng } from "./lonceng-uji";
import { masukUlang } from "./masuk-uji";
import { masukPeran, type PeranTemplate, type Rekaman } from "./peran-uji";
import { unik } from "./reservasi-uji";
import { Catatan, LEBAR, aturLebar, boleh, bukaLaman, menuPerLebar, tombolPerLebar, tunggu, unduhBulan } from "./skenario-peran-uji";
import { api, bukaDenganAuth, type Auth } from "./transfer-uji";

/*
 * Skenario khusus per peran PW69: ruang gudang selain jadwal, shift, pola
 * roster, dan pengguna gudang (20 rute; referensi/peta-uji-peran.md, Skenario
 * PW69). Keputusan pemilik proyek lewat dialog PW69 (7 Desember 2026):
 *
 * - Surat jalan siklus net nol bagi Manajer dan GM: Owner membuat pengajuan
 *   Gudang ke Outlet lewat API; peran uji menyetujui, membuat surat jalan,
 *   merevisi PENDING, dan mengirim lewat UI; Owner menerima di outlet lewat
 *   API. Lalu Owner mengirim pengembalian Outlet ke Gudang lewat API dan peran
 *   uji menerimanya di Penerimaan gudang. Pengajuan kedua ditolak lewat UI; GM
 *   juga membatalkan surat jalan PENDING ketiga. Bahan fixture gudang tetap.
 * - Opname gudang seperti PW68: Supervisor membuat, menghitung, menyimpan, dan
 *   mengajukan (Owner membatalkan sesudahnya); Manajer dan GM juga menolak,
 *   mengajukan ulang, menyetujui, membuka rincian adjustment, lalu membuat dan
 *   membatalkan opname kedua; ditambah penjaga ruang (dokumen outlet).
 * - Pembelian gudang: Manajer dan GM mencatat Rp1, mengubah info, lalu
 *   menghapus; stok gudang dan saldo akun kas kembali. Supervisor hanya daftar
 *   dan rincian.
 * - Guest, Staff, dan Kasir membuka ke-20 rute dan harus ditolak tanpa
 *   permintaan data.
 * - Hapus dari gudang (PW78): barang stok 0 tanpa riwayat dihapus pemegang
 *   delete-inventory lewat menu baris; barang berstok tidak punya menunya.
 *   Barang yang dimasukkan lewat Masukkan Master Data berstok 3, sehingga
 *   dibersihkan bersama bahan masternya. Kedua barang uji dibersihkan sebelum
 *   uji opname, karena opname gudang memuat seluruh barang gudang dan barang
 *   yang pernah diopname tidak dapat dihapus lagi (P95).
 *
 * Harapan tombol dihitung dari features/<modul>/izin.ts. Data berawalan
 * "E2E Peran PW69" selain fixture dibersihkan Owner sesudahnya.
 */

const G = "/dashboard/gudang";
const R = {
  dashboard: G,
  inventaris: `${G}/inventaris`,
  jurnal: `${G}/jurnalStok`,
  opname: `${G}/stockOpname`,
  buatOpname: `${G}/stockOpname/buatStockOpname`,
  rincianOpname: `${G}/stockOpname/[id]`,
  adjustment: `${G}/stockAdjustment`,
  rincianAdjustment: `${G}/stockAdjustment/[id]`,
  pengajuan: `${G}/pengajuanStok`,
  rincianPengajuan: `${G}/pengajuanStok/[id]`,
  transfer: `${G}/transferStok`,
  rincianTransfer: `${G}/transferStok/[id]`,
  revisiTransfer: `${G}/transferStok/[id]/edit`,
  pembelian: `${G}/pembelianStok`,
  rincianPembelian: `${G}/pembelianStok/[id]`,
  catatPembelian: `${G}/pembelianStok/catatPembelian`,
  pengiriman: `${G}/pengirimanStok`,
  penerimaan: `${G}/penerimaanStok`,
  rincianPenerimaan: `${G}/penerimaanStok/[id]`,
  pengaturan: `${G}/pengaturan`,
} as const;

const singkat = (url: string) => url.replace("/dashboard/gudang", "G");

const AWALAN = "E2E Peran PW69";
export const NAMA_FIXTURE = `${AWALAN} Stok`;
/** Nama lama "E2E Peran PW69 Barang" sudah berriwayat opname di data uji, sehingga tidak dapat dibersihkan (P95). */
const NAMA_BARANG = `${AWALAN} Tarik Master`;
const NAMA_HAPUS = `${AWALAN} Salah Masuk`;
const STOK_FIXTURE = 10;

/** Endpoint data laman PW69: tidak boleh diminta di laman yang ditolak. */
const DATA_LAMAN =
  /\/api\/(inventory|stockopname|jurnalstok|pengajuanstok|transferstok|pembelianstok|dashboard\/gudang)(\/|\?|$)/i;

type Mentah = { id?: string; _id?: string };
const idDari = (x: Mentah | null | undefined) => String(x?.id ?? x?._id ?? "");
const jsonData = async <T>(r: Response) => ((await r.json()) as { data: T }).data;

interface Inv {
  id: string;
  stok: number;
  stokMinimum: number;
}

interface Data {
  outletId: string;
  gudang: { id: string; nama: string };
  bahanId: string;
  barangId: string;
  invGudang: Inv;
  invOutlet: Inv;
  akun?: AkunKasUji;
  /** Dokumen ruang outlet untuk bukti penjaga ruang di rincian gudang. */
  opnameOutlet?: { id: string; nomor: string };
  adjustmentOutlet?: { id: string; nomor: string };
}

// --- Persiapan dan pembersihan Owner ---

async function bacaInv(page: Page, owner: Auth, lokasiId: string, nama: string): Promise<Inv | null> {
  const r = await api<(Mentah & { item?: { nama?: string }; stok: number; stokMinimum: number })[]>(
    page,
    owner,
    "GET",
    `/inventory?page=1&limit=20&locationID=${lokasiId}&cari=${encodeURIComponent(nama)}`,
  );
  expect(r.status, `baca inventory ${nama}: ${r.pesan}`).toBe(200);
  const x = (r.data ?? []).find((i) => i.item?.nama === nama);
  return x ? { id: idDari(x), stok: x.stok, stokMinimum: x.stokMinimum } : null;
}

async function pulihkanInv(page: Page, owner: Auth, inv: Inv, label: string) {
  if (inv.stok !== STOK_FIXTURE) {
    const r = await api(page, owner, "POST", `/inventory/${inv.id}/opname`, { fisikAktual: STOK_FIXTURE, catatan: `E2E pemulihan fixture PW69 ${label}` });
    expect(r.status, `pulihkan stok fixture ${label}: ${r.pesan}`).toBe(200);
  }
  if (inv.stokMinimum !== 0) {
    const r = await api(page, owner, "PATCH", `/inventory/${inv.id}/minimum-stok`, { stokMinimum: 0 });
    expect(r.status, `pulihkan minimum fixture ${label}: ${r.pesan}`).toBe(200);
  }
  return { ...inv, stok: STOK_FIXTURE, stokMinimum: 0 };
}

async function bahanBernama(page: Page, owner: Auth, nama: string) {
  const r = await api<(Mentah & { namaBahan: string })[]>(page, owner, "GET", "/bahanbaku");
  expect(r.status, "baca bahan baku: " + r.pesan).toBe(200);
  return idDari((r.data ?? []).find((b) => b.namaBahan === nama));
}

async function buatBahan(page: Page, owner: Auth, nama: string, outletId: string, stok: number) {
  const r = await api(page, owner, "POST", "/bahanbaku", { namaBahan: nama, satuan: "pcs", stok, stokMinimum: 0, locationID: outletId });
  expect(r.status, `buat bahan ${nama}: ${r.pesan}`).toBe(201);
  return bahanBernama(page, owner, nama);
}

/** Fixture tetap (keputusan PW69): bahan bersatuan pcs, stok 10 di outlet dan di gudang. */
async function pastikanFixture(page: Page, owner: Auth, outletId: string, gudangId: string) {
  let bahanId = await bahanBernama(page, owner, NAMA_FIXTURE);
  if (!bahanId) bahanId = await buatBahan(page, owner, NAMA_FIXTURE, outletId, STOK_FIXTURE);
  let gudang = await bacaInv(page, owner, gudangId, NAMA_FIXTURE);
  if (!gudang) {
    const r = await api(page, owner, "POST", "/inventory", { bahanBakuID: bahanId, locationID: gudangId, stok: STOK_FIXTURE, stokMinimum: 0 });
    expect(r.status, "masukkan fixture PW69 ke gudang: " + r.pesan).toBe(201);
    gudang = await bacaInv(page, owner, gudangId, NAMA_FIXTURE);
  }
  const outlet = await bacaInv(page, owner, outletId, NAMA_FIXTURE);
  expect(gudang && outlet, "inventory fixture PW69 di gudang dan outlet").toBeTruthy();
  return {
    bahanId,
    invGudang: await pulihkanInv(page, owner, gudang as Inv, "gudang"),
    invOutlet: await pulihkanInv(page, owner, outlet as Inv, "outlet"),
  };
}

/**
 * Menghapus bahan uji beserta baris gudangnya. Bahan yang sudah berriwayat
 * (run terputus, lalu dipakai opname atau pengajuan spec lain) ditolak 409,
 * sehingga disisihkan dengan ganti nama agar run berikutnya mulai bersih.
 */
async function hapusBarang(page: Page, owner: Auth, nama: string) {
  const id = await bahanBernama(page, owner, nama);
  if (!id) return;
  const r = await api(page, owner, "DELETE", "/bahanbaku/" + id);
  if (r.status === 409 && /masih terkait dengan/.test(r.pesan)) {
    const sisih = await api(page, owner, "PUT", "/bahanbaku/" + id, { namaBahan: nama.replace(AWALAN, `Sisa uji PW69 ${unik()}`) });
    expect(sisih.status, `sisihkan bahan uji ${nama} yang berriwayat: ${sisih.pesan}`).toBe(200);
    return;
  }
  expect(r.status, `hapus bahan uji ${nama} beserta baris gudangnya: ${r.pesan}`).toBe(200);
}

/**
 * Bahan master tanpa baris gudang, untuk Masukkan Master Data. Baris gudang
 * berstok tidak dapat dihapus sendiri (P95, butir 203), sehingga sisanya
 * dibersihkan bersama bahan masternya, lalu bahan masternya dibuat ulang.
 */
async function pastikanBarang(page: Page, owner: Auth, outletId: string, gudangId: string, nama = NAMA_BARANG) {
  const id = await bahanBernama(page, owner, nama);
  if (id && !(await bacaInv(page, owner, gudangId, nama))) return id;
  if (id) await hapusBarang(page, owner, nama);
  return buatBahan(page, owner, nama, outletId, 0);
}

type Pengajuan = Mentah & { status: string; catatan?: string; transferStokID?: string | null };
type Transfer = Mentah & { status: string; nomorTransfer?: string; items: { qtyKirim: number }[] };

async function tutupTransfer(page: Page, owner: Auth, id: string) {
  const d = (await api<Transfer>(page, owner, "GET", "/transferstok/" + id)).data;
  if (d?.status === "PENDING") {
    const r = await api(page, owner, "PATCH", `/transferstok/${id}/batal`, {});
    expect.soft(r.status, `batalkan surat jalan sisa ${id}: ${r.pesan}`).toBe(200);
  } else if (d?.status === "DIKIRIM") {
    const r = await api(page, owner, "PATCH", `/transferstok/${id}/terima`, {});
    expect.soft(r.status, `terima surat jalan sisa ${id}: ${r.pesan}`).toBe(200);
  }
}

async function bersihkanSisa(page: Page, owner: Auth, gudang?: { id: string; nama: string }) {
  const opname = (await api<(Mentah & { status: string; catatan?: string })[]>(page, owner, "GET", "/stockopname?page=1&limit=50&tipeLokasi=Gudang")).data ?? [];
  for (const o of opname.filter((x) => ["DRAFT", "SUBMITTED", "REJECTED"].includes(x.status) && x.catatan?.startsWith(AWALAN))) {
    const r = await api(page, owner, "PATCH", `/stockopname/${idDari(o)}/cancel`, {});
    expect.soft(r.status, `batalkan opname sisa ${idDari(o)}: ${r.pesan}`).toBe(200);
  }
  const pengajuan = (await api<Pengajuan[]>(page, owner, "GET", "/pengajuanstok?page=1&limit=50")).data ?? [];
  for (const p of pengajuan.filter((x) => x.catatan?.startsWith(AWALAN))) {
    if (p.transferStokID) await tutupTransfer(page, owner, String(p.transferStokID));
    if (p.status === "SUBMITTED") {
      const r = await api(page, owner, "PATCH", `/pengajuanstok/${idDari(p)}/reject`, { alasan: `${AWALAN} bersih-bersih` });
      expect.soft(r.status, `tolak pengajuan sisa ${idDari(p)}: ${r.pesan}`).toBe(200);
    }
  }
  const pembelian = (await api<(Mentah & { supplier?: string })[]>(page, owner, "GET", `/pembelianstok?page=1&limit=50&supplier=${encodeURIComponent(AWALAN)}`)).data ?? [];
  for (const p of pembelian.filter((x) => x.supplier?.startsWith(AWALAN))) {
    const r = await api(page, owner, "DELETE", "/pembelianstok/" + idDari(p));
    expect.soft(r.status, `hapus pembelian sisa ${p.supplier}: ${r.pesan}`).toBe(200);
  }
  if (gudang) {
    const lok = (await api<Mentah & { nama: string }>(page, owner, "GET", "/location/" + gudang.id)).data;
    if (lok && lok.nama !== gudang.nama) {
      const r = await api(page, owner, "PUT", "/location/" + gudang.id, { nama: gudang.nama });
      expect.soft(r.status, `kembalikan nama gudang: ${r.pesan}`).toBe(200);
    }
  }
}

async function dokumenOutlet(page: Page, owner: Auth, jalur: string, nomor: string) {
  const r = await api<(Mentah & Record<string, unknown>)[]>(page, owner, "GET", `${jalur}?page=1&limit=1&tipeLokasi=Outlet`);
  const d = (r.data ?? [])[0];
  return d ? { id: idDari(d), nomor: String(d[nomor] ?? "") } : undefined;
}

async function siapkanData(page: Page, owner: Auth): Promise<Data> {
  const lokasi = await api<(Mentah & { tipe: string; nama: string })[]>(page, owner, "GET", "/location");
  expect(lokasi.status, "baca lokasi: " + lokasi.pesan).toBe(200);
  const outlet = (lokasi.data ?? []).find((l) => l.tipe === "Outlet");
  const gudang = (lokasi.data ?? []).find((l) => l.tipe === "Gudang");
  expect(outlet && gudang, "toko uji punya outlet dan gudang").toBeTruthy();
  const outletId = idDari(outlet);
  const g = { id: idDari(gudang), nama: (gudang as { nama: string }).nama };
  await bersihkanSisa(page, owner, g);
  const fx = await pastikanFixture(page, owner, outletId, g.id);
  const akun = (await daftarAkun(page, owner)).find((a) => a.status === "aktif" && !a.namaAkun.startsWith("E2E") && a.saldo >= 1);
  return {
    outletId,
    gudang: g,
    ...fx,
    barangId: await pastikanBarang(page, owner, outletId, g.id),
    akun,
    opnameOutlet: await dokumenOutlet(page, owner, "/stockopname", "nomorOpname"),
    adjustmentOutlet: await dokumenOutlet(page, owner, "/stockopname/adjustments", "nomorAdjustment"),
  };
}

/** Pengajuan Owner lewat API (data modul outlet, keputusan rancangan butir 23), SUBMITTED. */
async function ajukanOwner(page: Page, owner: Auth, d: Data, arah: "keOutlet" | "keGudang", jumlah: number, label: string) {
  const [dari, ke] = arah === "keOutlet" ? [d.gudang.id, d.outletId] : [d.outletId, d.gudang.id];
  const buat = await api<Mentah>(page, owner, "POST", "/pengajuanstok", {
    dariLocationID: dari,
    keLocationID: ke,
    items: [{ bahanBakuID: d.bahanId, jumlah, satuan: "pcs" }],
    catatan: `${AWALAN} ${label} ${unik()}`,
  });
  expect(buat.status, `buat pengajuan ${label}: ${buat.pesan}`).toBeLessThan(300);
  const id = idDari(buat.data);
  const ajukan = await api(page, owner, "PATCH", `/pengajuanstok/${id}/submit`, {});
  expect(ajukan.status, `ajukan pengajuan ${label}: ${ajukan.pesan}`).toBeLessThan(300);
  return id;
}

/** Owner menyetujui pengajuannya sendiri lalu membuat surat jalan PENDING lewat API. */
async function suratJalanOwner(page: Page, owner: Auth, idPengajuan: string, kirim: boolean) {
  const setuju = await api(page, owner, "PATCH", `/pengajuanstok/${idPengajuan}/approve`, {});
  expect(setuju.status, "Owner menyetujui pengajuan uji: " + setuju.pesan).toBe(200);
  const buat = await api<Mentah>(page, owner, "POST", "/transferstok", { pengajuanStokID: idPengajuan, tanggalKirim: new Date().toISOString() });
  expect(buat.status, "Owner membuat surat jalan uji: " + buat.pesan).toBe(201);
  const id = idDari(buat.data);
  if (kirim) {
    const k = await api(page, owner, "PATCH", `/transferstok/${id}/kirim`, {});
    expect(k.status, "Owner mengirim surat jalan uji: " + k.pesan).toBe(200);
  }
  return id;
}

const stokGudang = async (page: Page, owner: Auth, d: Data) => (await bacaInv(page, owner, d.gudang.id, NAMA_FIXTURE))?.stok;

// --- Guest, Staff, Kasir: ke-20 rute ditolak tanpa permintaan data ---

const ditolak = (page: Page) =>
  page.getByRole("heading", { name: "Akses ditolak" }).or(page.getByText("Ruang ini di luar lokasi kerja Anda.", { exact: true }));

async function ujiDitolak(page: Page, peran: PeranTemplate, idNyata: Map<string, string>, c: Catatan) {
  for (const rute of Object.values(R)) {
    const alamat = rute.replace("[id]", idNyata.get(rute) ?? "000000000000000000000000");
    const diminta: string[] = [];
    const catat = (r: { url: () => string; method: () => string }) => {
      if (DATA_LAMAN.test(r.url()) && !dariLonceng(r.url())) diminta.push(`${r.method()} ${new URL(r.url()).pathname}`);
    };
    page.on("request", catat);
    await page.goto(alamat, { waitUntil: "commit" });
    // Ditolak gerbang rute (Akses ditolak atau pesan lokasi kerja), atau dialihkan layout gudang.
    await expect(async () => {
      const keluar = !new URL(page.url()).pathname.startsWith(G);
      expect(keluar || (await ditolak(page).first().isVisible())).toBe(true);
    }).toPass({ timeout: 20_000 });
    await page.waitForLoadState("networkidle");
    page.off("request", catat);
    const tiba = new URL(page.url()).pathname;
    const tolak = tiba.startsWith(G) ? await ditolak(page).first().innerText() : `dialihkan ke ${tiba}`;
    c.cek(
      singkat(rute),
      `dibuka ${peran.nama}`,
      "ditolak atau dialihkan, tanpa permintaan data laman",
      `${tolak}; ${diminta.length ? "meminta " + [...new Set(diminta)].join(", ") : "tanpa permintaan data"}`,
      diminta.length === 0,
      await c.foto(`${singkat(rute)} ditolak`),
    );
  }
}

// --- Dashboard gudang ---

async function ujiDashboard(page: Page, peran: PeranTemplate, c: Catatan) {
  const rute = "G";
  const panel = panelDashboardGudang(peran.izinDaftar);
  await page.goto(R.dashboard);
  await expect(page.getByRole("heading", { name: "Dashboard Gudang", level: 1 })).toBeVisible({ timeout: 20_000 });
  const judul: Record<string, [boolean, Locator]> = {
    "Pengajuan dari outlet": [panel.pengajuan, page.getByRole("heading", { name: "Pengajuan dari outlet" })],
    "Pengiriman ke outlet": [panel.pengiriman, page.getByRole("heading", { name: "Pengiriman ke outlet" })],
    "Stok kritis": [panel.stokKritis, page.getByRole("heading", { name: /^Stok kritis/ })],
    "Jurnal terbaru": [panel.jurnal, page.getByRole("heading", { name: "Jurnal terbaru" })],
  };
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    const harap = Object.entries(judul).filter(([, [v]]) => v).map(([k]) => k);
    for (const k of harap) await expect(judul[k][1].first()).toBeVisible({ timeout: 20_000 });
    const tampil: string[] = [];
    for (const [k, [, l]] of Object.entries(judul)) if (await l.first().isVisible()) tampil.push(k);
    c.cekDaftar(rute, `panel dashboard ${lebar} px`, harap, tampil, await c.foto(`G panel ${lebar}`));
  }
  await aturLebar(page, 1280);
}

// --- Inventaris gudang ---

const barisDengan = (page: Page, teks: string) => page.locator("tbody tr").filter({ hasText: teks }).first();
const pemicuStok = (page: Page): Locator => barisDengan(page, NAMA_FIXTURE).getByRole("button", { name: "Buka menu" });

async function cariGudang(page: Page, teks: string) {
  const t = page.waitForResponse(
    (r) => r.request().method() === "GET" && /\/api\/inventory(\?|$)/i.test(r.url()) && new URL(r.url()).searchParams.get("cari") === teks,
  );
  await page.getByPlaceholder("Cari barang di gudang...").fill(teks);
  await t;
  await expect(barisDengan(page, teks)).toBeVisible({ timeout: 20_000 });
}

/** Barang stok 0 tanpa riwayat (PW78): dihapus pemegang delete-inventory; peran lain tidak melihat menunya. */
async function ujiHapusBarang(page: Page, owner: Auth, d: Data, c: Catatan, rute: string, menu: { hapus: boolean; lain: string[] }) {
  const id = await pastikanBarang(page, owner, d.outletId, d.gudang.id, NAMA_HAPUS);
  const masuk = await api(page, owner, "POST", "/inventory", { bahanBakuID: id, locationID: d.gudang.id, stok: 0, stokMinimum: 0 });
  expect(masuk.status, "masukkan barang salah masuk: " + masuk.pesan).toBe(201);
  await cariGudang(page, NAMA_HAPUS);
  const pemicu = () => barisDengan(page, NAMA_HAPUS).getByRole("button", { name: "Buka menu" });
  await menuPerLebar(page, c, rute, "menu baris barang stok 0", pemicu, [...menu.lain, ...(menu.hapus ? ["Hapus dari gudang"] : [])], () =>
    expect(barisDengan(page, NAMA_HAPUS)).toBeVisible({ timeout: 20_000 }),
  );
  if (!menu.hapus) {
    await pastikanBarang(page, owner, d.outletId, d.gudang.id, NAMA_HAPUS);
    return;
  }
  await pemicu().click();
  await page.getByRole("menuitem", { name: "Hapus dari gudang" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Hapus dari Gudang?" });
  const t = tunggu(page, "DELETE", /\/api\/inventory\/[a-f0-9]{24}$/i);
  await dialog.getByRole("button", { name: "Ya, Hapus" }).click();
  const r = await t;
  await expect(dialog).toBeHidden();
  const baca = await bacaInv(page, owner, d.gudang.id, NAMA_HAPUS);
  await c.cekRespons(rute, "hapus barang stok 0 dari gudang", "DELETE 200, baris gudang hilang", r, { cocok: !baca, teks: baca ? "masih ada di gudang" : "tidak ada di gudang" });
}

async function ujiInventaris(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const rute = singkat(R.inventaris);
  const izin = peran.izinDaftar;
  const res = await bukaLaman(page, R.inventaris, /\/api\/inventory(\?|$)/i);
  const lokasi = new URL(res.url()).searchParams.get("locationID");
  c.cek(rute, "stok gudang", `GET /inventory 200, locationID ${d.gudang.id}`, `${res.status()}, locationID ${lokasi}`, res.status() === 200 && lokasi === d.gudang.id);
  const tambah = izin.includes(IZIN.buatInventory);
  await tombolPerLebar(page, c, rute, "tombol Masukkan Master Data", { "Masukkan Master Data": tambah }, async () => {
    await expect(page.getByRole("heading", { name: "Barang Gudang & Inventaris Pusat", level: 1 })).toBeVisible({ timeout: 20_000 });
  });
  const tKritis = page.waitForResponse(
    (r) => r.request().method() === "GET" && /\/api\/inventory(\?|$)/i.test(r.url()) && new URL(r.url()).searchParams.get("stokKritis") === "true" && !dariLonceng(r.url()),
  );
  await page.getByRole("button", { name: "Stok Kritis" }).click();
  const kritis = await tKritis;
  c.cek(rute, "tab Stok Kritis", "GET /inventory?stokKritis=true 200", String(kritis.status()), kritis.status() === 200);
  await page.getByRole("button", { name: "Semua Stok Gudang" }).click();
  await unduhBulan(page, c, rute, "stok gudang saat ini", /\/api\/inventory(\?|$)/i);

  if (tambah) {
    await page.getByRole("button", { name: "Masukkan Master Data" }).click();
    const dialog = page.getByRole("dialog", { name: "Tarik Master Data ke Gudang" });
    await dialog.getByLabel(/pilih barang master/i).click();
    await page.getByRole("option", { name: new RegExp(`^${NAMA_BARANG}`) }).click();
    await dialog.getByLabel("Stok Awal").fill("3");
    await dialog.getByLabel("Batas Minimum").fill("1");
    const t = tunggu(page, "POST", /\/api\/inventory$/i);
    await dialog.getByRole("button", { name: "Simpan ke Gudang" }).click();
    const r = await t;
    const baca = await bacaInv(page, owner, d.gudang.id, NAMA_BARANG);
    await c.cekRespons(rute, "masukkan barang master ke gudang", "POST 201, stok 3 dan minimum 1 di gudang", r, {
      cocok: baca?.stok === 3 && baca?.stokMinimum === 1,
      teks: baca ? `stok ${baca.stok}, minimum ${baca.stokMinimum}` : "tidak ada di gudang",
    });
    await expect(dialog).toBeHidden();
    await pastikanBarang(page, owner, d.outletId, d.gudang.id);
  }

  const ubah = izin.includes(IZIN.ubahStokMinimum);
  const koreksi = izin.includes(IZIN.opnameInventory);
  await ujiHapusBarang(page, owner, d, c, rute, {
    hapus: izin.includes(IZIN.hapusInventory),
    lain: [...(ubah ? ["Ubah batas minimum"] : []), ...(koreksi ? ["Sesuaikan stok"] : [])],
  });

  // Fixture berstok 10: menu barisnya tanpa Hapus dari gudang (PW78).
  await cariGudang(page, NAMA_FIXTURE);
  await menuPerLebar(
    page,
    c,
    rute,
    "menu baris stok gudang",
    () => pemicuStok(page),
    [...(ubah ? ["Ubah batas minimum"] : []), ...(koreksi ? ["Sesuaikan stok"] : [])],
    () => expect(barisDengan(page, NAMA_FIXTURE)).toBeVisible({ timeout: 20_000 }),
  );
  if (ubah) {
    for (const [nilai, label] of [[4, "ubah batas minimum"], [0, "kembalikan batas minimum"]] as const) {
      await pemicuStok(page).click();
      await page.getByRole("menuitem", { name: "Ubah batas minimum" }).click();
      const dialog = page.getByRole("dialog", { name: "Atur Batas Minimum Stok Gudang" });
      await dialog.getByLabel(/stok minimum/i).fill(String(nilai));
      const t = tunggu(page, "PATCH", /\/api\/inventory\/[a-f0-9]{24}\/minimum-stok$/i);
      await dialog.getByRole("button", { name: "Simpan Perubahan" }).click();
      const r = await t;
      await expect(dialog).toBeHidden();
      const baca = await bacaInv(page, owner, d.gudang.id, NAMA_FIXTURE);
      await c.cekRespons(rute, label, `PATCH 200, minimum ${nilai}`, r, { cocok: baca?.stokMinimum === nilai, teks: `minimum ${baca?.stokMinimum}` });
    }
  }
  if (koreksi) {
    for (const [nilai, label] of [[STOK_FIXTURE + 1, "sesuaikan stok gudang +1"], [STOK_FIXTURE, "sesuaikan stok gudang kembali"]] as const) {
      await pemicuStok(page).click();
      await page.getByRole("menuitem", { name: "Sesuaikan stok" }).click();
      const dialog = page.getByRole("dialog", { name: "Penyesuaian Fisik Gudang" });
      await dialog.getByLabel(/stok fisik sebenarnya/i).fill(String(nilai));
      await dialog.getByLabel(/alasan penyesuaian/i).fill(`${AWALAN} ${peran.id} ${label}`);
      const t = tunggu(page, "POST", /\/api\/inventory\/[a-f0-9]{24}\/opname$/i);
      await dialog.getByRole("button", { name: "Eksekusi Koreksi" }).click();
      const r = await t;
      await expect(dialog).toBeHidden();
      const stok = await stokGudang(page, owner, d);
      await c.cekRespons(rute, label, `POST 200, stok gudang ${nilai}`, r, { cocok: stok === nilai, teks: `stok ${stok}` });
    }
  }
}

// --- Jurnal gudang ---

async function ujiJurnal(page: Page, peran: PeranTemplate, d: Data, c: Catatan) {
  const rute = singkat(R.jurnal);
  const res = await bukaLaman(page, R.jurnal, /\/api\/jurnalstok(\?|$)/i);
  const q = new URL(res.url()).searchParams;
  c.cek(
    rute,
    "jurnal gudang dengan periode",
    `GET /jurnalstok 200, locationID ${d.gudang.id}, dari dan sampai terisi`,
    `${res.status()}, locationID ${q.get("locationID")}, dari ${q.get("dari")}, sampai ${q.get("sampai")}`,
    res.status() === 200 && q.get("locationID") === d.gudang.id && Boolean(q.get("dari")) && Boolean(q.get("sampai")),
  );
  const t = page.waitForResponse(
    (r) => r.request().method() === "GET" && /\/api\/jurnalstok(\?|$)/i.test(r.url()) && new URL(r.url()).searchParams.get("cari") === NAMA_FIXTURE,
  );
  await page.getByPlaceholder("Cari nama bahan...").fill(NAMA_FIXTURE);
  const cari = await t;
  const total = Number(((await cari.json()) as { pagination?: { total?: number } }).pagination?.total ?? 0);
  // Sesuaikan stok gudang di atas mencatat dua baris bulan ini bagi pemegang opname-inventory.
  const harapMin = peran.izinDaftar.includes(IZIN.opnameInventory) ? 2 : 0;
  if (harapMin) await expect(barisDengan(page, NAMA_FIXTURE)).toBeVisible({ timeout: 20_000 });
  c.cek(rute, "cari jurnal bahan fixture", `GET cari 200, sedikitnya ${harapMin} baris periode berjalan`, `${cari.status()}, ${total} baris`, cari.status() === 200 && total >= harapMin, await c.foto(`${rute} cari`));
  await unduhBulan(page, c, rute, "jurnal stok", /\/api\/jurnalstok(\?|$)/i);
}

// --- Stock opname gudang ---

interface ItemOpname {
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

const patchOpname = (aksi: string) => (r: Response) =>
  r.request().method() === "PATCH" && new RegExp(`/api/stockopname/[a-f0-9]{24}/${aksi}$`, "i").test(r.url());

const bacaOpname = async (page: Page, owner: Auth, id: string) => (await api<DetailOpname>(page, owner, "GET", "/stockopname/" + id)).data;

async function penjagaRuang(page: Page, c: Catatan, rute: string, url: string, dok: { id: string; nomor: string } | undefined) {
  if (!dok) {
    c.cek(rute, "dokumen ruang outlet di rincian gudang", "ditolak", "tidak ada dokumen outlet di data uji", true);
    return;
  }
  await page.goto(`${url}/${dok.id}`);
  const harapan = "milik lokasi Outlet dan tidak ditampilkan di ruang ini";
  const pesan = page.getByText(/milik lokasi outlet/i).or(page.getByText(/gagal memuat|tidak ditemukan|akses ditolak|di luar lokasi kerja/i));
  await expect(pesan.first()).toBeVisible({ timeout: 20_000 });
  const teks = await pesan.first().innerText();
  const nomorTampil = dok.nomor ? await page.getByText(dok.nomor, { exact: true }).count() : 0;
  c.cek(rute, "dokumen ruang outlet di rincian gudang", `${harapan}, tanpa nomornya`, `${teks.slice(0, 90)}; nomor tampil ${nomorTampil}`, nomorTampil === 0 && teks.includes(harapan), await c.foto(`${rute} outlet ditolak`));
}

async function buatOpname(page: Page, c: Catatan, peran: PeranTemplate, label: string): Promise<string> {
  await page.getByRole("button", { name: "Buat Opname Gudang" }).click();
  await page.waitForURL("**" + R.buatOpname);
  const tombol = page.getByRole("button", { name: /buat draft & mulai opname/i });
  await expect(tombol).toBeEnabled({ timeout: 20_000 });
  await page.getByPlaceholder("Misal: Audit rutin bulanan Gudang Utama...").fill(`${AWALAN} ${peran.id} ${label} ${unik()}`);
  const t = tunggu(page, "POST", /\/api\/stockopname$/i);
  await tombol.click();
  const r = await t;
  const id = r.status() < 300 ? idDari(await jsonData<Mentah>(r)) : "";
  await c.cekRespons(singkat(R.buatOpname), `buat opname gudang (${label})`, "POST 201, DRAFT tersimpan", r, { cocok: Boolean(id), teks: `opname ${id || "-"}` });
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
  c.cek(rute, "daftar opname gudang", "GET /stockopname 200 hanya Gudang", `${res.status()}, tipeLokasi ${q.get("tipeLokasi")}, locationID ${q.get("locationID")}`, res.status() === 200 && (q.get("tipeLokasi") === "Gudang" || q.get("locationID") === d.gudang.id));
  await tombolPerLebar(page, c, rute, "tombol Buat Opname Gudang", { "Buat Opname Gudang": bolehBuat }, async () => {
    await expect(page.getByRole("heading", { name: "Stok Opname Gudang", level: 1 })).toBeVisible({ timeout: 20_000 });
  });
  await unduhBulan(page, c, rute, "stock opname", /\/api\/stockopname(\?|$)/i);
  await penjagaRuang(page, c, singkat(R.rincianOpname), R.opname, d.opnameOutlet);
  if (!bolehBuat || !hitung) return;

  await bukaLaman(page, R.opname, /\/api\/stockopname(\?|$)/i);
  const id = await buatOpname(page, c, peran, "hitung");
  if (!id) return;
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
  await c.cekRespons(singkat(R.rincianOpname), "simpan hitungan seluruh barang gudang", `PATCH 200, ${detail.items.length} hitungan tersimpan`, r, {
    cocok: terisi === detail.items.length,
    teks: `${terisi} dari ${detail.items.length} sama dengan stok sistem`,
  });
  await ajukanOpname(page, owner, c, id, "ajukan opname gudang");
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

  await page.getByRole("button", { name: "Tolak (Revisi)" }).click();
  const dialog = page.getByRole("alertdialog");
  await dialog.getByPlaceholder("Misal: Harap hitung ulang bagian rak belakang.").fill(`${AWALAN} tolak`);
  tP = page.waitForResponse(patchOpname("reject"));
  await dialog.getByRole("button", { name: "Tolak Pengajuan" }).click();
  r = await tP;
  baca = await bacaOpname(page, owner, id);
  await c.cekRespons(singkat(R.rincianOpname), "tolak opname gudang", "PATCH 200, status REJECTED", r, { cocok: baca?.status === "REJECTED", teks: `status ${baca?.status}` });
  await expect(page.getByRole("button", { name: "Ajukan Pengajuan Opname" })).toBeVisible({ timeout: 20_000 });
  await ajukanOpname(page, owner, c, id, "ajukan ulang opname gudang");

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
  const idOwner = await opnameOwnerDiajukan(page, owner, d.gudang.id, `${AWALAN} ${peran.id} buatan Owner ${unik()}`);
  await page.goto(`${R.opname}/${idOwner}`);
  const stokAwal = await stokGudang(page, owner, d);
  await page.getByRole("button", { name: "Setujui & Sesuaikan Stok" }).click({ timeout: 20_000 });
  tP = page.waitForResponse(patchOpname("approve"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Eksekusi Penyesuaian Stok" }).click();
  r = await tP;
  baca = await bacaOpname(page, owner, idOwner);
  const stokAkhir = await stokGudang(page, owner, d);
  await c.cekRespons(singkat(R.rincianOpname), "setujui opname gudang", "PATCH 200, status APPROVED, stok fixture gudang tidak berubah", r, {
    cocok: baca?.status === "APPROVED" && stokAkhir === stokAwal,
    teks: `status ${baca?.status}, stok fixture ${stokAwal} menjadi ${stokAkhir}`,
  });
  await expect(page.getByText("Opname Disetujui")).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: /lihat jurnal penyesuaian/i }).or(page.getByRole("link", { name: /lihat jurnal penyesuaian/i })).first().click();
  await page.waitForURL(new RegExp(`${G}/stockAdjustment/[a-f0-9]{24}$`));
  const sumber = page.getByText(/sumber dokumen:/i);
  await expect(sumber).toBeVisible({ timeout: 20_000 });
  const teksSumber = await sumber.innerText();
  c.cek(singkat(R.rincianAdjustment), "rincian adjustment hasil opname gudang", `sumber dokumen ${baca?.nomorOpname}`, teksSumber.slice(0, 120), Boolean(baca?.nomorOpname) && teksSumber.includes(baca?.nomorOpname ?? "-"), await c.foto(`${singkat(R.rincianAdjustment)} hasil opname`));

  await bukaLaman(page, R.opname, /\/api\/stockopname(\?|$)/i);
  const idBatal = await buatOpname(page, c, peran, "batal");
  if (!idBatal) return;
  await page.getByRole("button", { name: "Batalkan Sesi Opname" }).click();
  tP = page.waitForResponse(patchOpname("cancel"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Ya, Batalkan Permanen" }).click();
  r = await tP;
  const batal = await bacaOpname(page, owner, idBatal);
  await c.cekRespons(singkat(R.rincianOpname), "batalkan opname gudang DRAFT", "PATCH 200, status CANCELLED", r, { cocok: batal?.status === "CANCELLED", teks: `status ${batal?.status}` });
}

// --- Stock adjustment gudang ---

async function ujiAdjustment(page: Page, d: Data, c: Catatan) {
  const rute = singkat(R.adjustment);
  const res = await bukaLaman(page, R.adjustment, /\/api\/stockopname\/adjustments(\?|$)/i);
  const q = new URL(res.url()).searchParams;
  const daftar = (await jsonData<(Mentah & { lokasi?: { tipe?: string } })[]>(res)) ?? [];
  const bukanGudang = daftar.filter((x) => x.lokasi?.tipe && x.lokasi.tipe !== "Gudang").length;
  c.cek(
    rute,
    "daftar adjustment lokasi Gudang saja",
    "GET 200, tipeLokasi Gudang, tanpa baris lokasi lain",
    `${res.status()}, tipeLokasi ${q.get("tipeLokasi")}, locationID ${q.get("locationID")}, ${bukanGudang} baris bukan Gudang dari ${daftar.length}`,
    res.status() === 200 && (q.get("tipeLokasi") === "Gudang" || q.get("locationID") === d.gudang.id) && bukanGudang === 0,
  );
  await unduhBulan(page, c, rute, "stock adjustment", /\/api\/stockopname\/adjustments(\?|$)/i);
  const pertama = daftar[0];
  if (pertama) {
    await page.goto(`${R.adjustment}/${idDari(pertama)}`);
    const sumber = page.getByText(/sumber dokumen:/i);
    await expect(sumber).toBeVisible({ timeout: 20_000 });
    c.cek(singkat(R.rincianAdjustment), "rincian adjustment dan sumber dokumen", "Sumber dokumen tampil", (await sumber.innerText()).slice(0, 120), true, await c.foto(`${singkat(R.rincianAdjustment)} rincian`));
  }
  await penjagaRuang(page, c, singkat(R.rincianAdjustment), R.adjustment, d.adjustmentOutlet);
}

// --- Pengajuan, surat jalan, pengiriman, dan penerimaan ---

const patchPengajuan = (aksi: string) => (r: Response) =>
  r.request().method() === "PATCH" && new RegExp(`/api/pengajuanstok/[a-f0-9]{24}/${aksi}(\\?|$)`, "i").test(r.url());
const patchTransfer = (aksi: string) => (r: Response) =>
  r.request().method() === "PATCH" && new RegExp(`/api/transferstok/[a-f0-9]{24}/${aksi}(\\?|$)`, "i").test(r.url());

const bacaPengajuan = async (page: Page, owner: Auth, id: string) => (await api<Pengajuan>(page, owner, "GET", "/pengajuanstok/" + id)).data;
const bacaTransfer = async (page: Page, owner: Auth, id: string) => (await api<Transfer>(page, owner, "GET", "/transferstok/" + id)).data;

async function bukaRincianPengajuan(page: Page, id: string) {
  await page.goto(`${R.pengajuan}/${id}`, { waitUntil: "commit" });
  await page.waitForResponse((r) => r.request().method() === "GET" && new RegExp(`/api/pengajuanstok/${id}(\\?|$)`).test(r.url()));
}

async function ujiPengajuan(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const izin = peran.izinDaftar;
  const res = await bukaLaman(page, R.pengajuan, /\/api\/pengajuanstok(\?|$)/i);
  c.cek(singkat(R.pengajuan), "pengajuan masuk gudang", "GET /pengajuanstok 200", String(res.status()), res.status() === 200);

  // Pengajuan pertama: setujui lalu buat surat jalan (pemegangnya); peran lain hanya melihat.
  const idA = await ajukanOwner(page, owner, d, "keOutlet", 2, "kirim");
  await bukaRincianPengajuan(page, idA);
  const setujui = bolehSetujuiPengajuan(izin);
  const tolak = bolehTolakPengajuan(izin);
  await tombolPerLebar(page, c, singkat(R.rincianPengajuan), "aksi pengajuan SUBMITTED", { "Setujui Permintaan": setujui, "Tolak Permintaan": tolak }, async () => {
    await expect(page.getByText(/no\. pengajuan|nomor pengajuan|PGJ\//i).first()).toBeVisible({ timeout: 20_000 });
  });
  if (!setujui) return;

  await page.getByRole("button", { name: /setujui permintaan/i }).click();
  let t = page.waitForResponse(patchPengajuan("approve"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Ya, Setujui Sekarang" }).click();
  let r = await t;
  let p = await bacaPengajuan(page, owner, idA);
  await c.cekRespons(singkat(R.rincianPengajuan), "setujui pengajuan", "PATCH 200, status APPROVED", r, { cocok: p?.status === "APPROVED", teks: `status ${p?.status}` });

  const buatSJ = bolehBuatSuratJalan(izin);
  await tombolPerLebar(page, c, singkat(R.rincianPengajuan), "aksi pengajuan APPROVED", { "Buat Surat Jalan": buatSJ }, async () => {
    await expect(page.getByText("Pengajuan Disetujui").or(page.getByRole("button", { name: /buat surat jalan/i })).first()).toBeVisible({ timeout: 20_000 });
  });
  if (buatSJ) await alurSuratJalan(page, peran, owner, d, c);

  // Pengajuan kedua ditolak lewat UI.
  if (!tolak) return;
  const idB = await ajukanOwner(page, owner, d, "keOutlet", 1, "tolak");
  await bukaRincianPengajuan(page, idB);
  await page.getByRole("button", { name: "Tolak Permintaan" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByPlaceholder("Ketik alasan penolakan di sini...").fill(`${AWALAN} tolak`);
  t = page.waitForResponse(patchPengajuan("reject"));
  await dialog.getByRole("button", { name: "Tolak Permintaan" }).click();
  r = await t;
  p = await bacaPengajuan(page, owner, idB);
  await c.cekRespons(singkat(R.rincianPengajuan), "tolak pengajuan", "PATCH 200, status REJECTED", r, { cocok: p?.status === "REJECTED", teks: `status ${p?.status}` });
}

/** Dari rincian pengajuan APPROVED: buat surat jalan, revisi, kirim; Owner menerima; pengembalian diterima gudang. */
async function alurSuratJalan(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const izin = peran.izinDaftar;
  const tBuat = tunggu(page, "POST", /\/api\/transferstok$/i);
  await page.getByRole("button", { name: /buat surat jalan/i }).click();
  let r = await tBuat;
  const idSJ = r.status() < 300 ? idDari(await jsonData<Mentah>(r)) : "";
  await c.cekRespons(singkat(R.rincianPengajuan), "buat surat jalan", "POST 201, surat jalan PENDING", r, { cocok: Boolean(idSJ), teks: `surat jalan ${idSJ || "-"}` });
  if (!idSJ) return;
  await page.waitForURL(new RegExp(`/transferStok/${idSJ}$`));

  const aksi = aksiSuratJalan("PENDING" as never, izin);
  await tombolPerLebar(
    page,
    c,
    singkat(R.rincianTransfer),
    "aksi surat jalan PENDING",
    { "Kirim Barang Sekarang": aksi.kirim, "Revisi Kuantitas": aksi.revisi, "Batalkan Pengiriman": aksi.batal },
    async () => {
      await expect(page.getByRole("button", { name: /kirim barang sekarang/i })).toBeVisible({ timeout: 20_000 });
    },
  );

  // Revisi PENDING: 2 menjadi 1.
  await page.getByRole("button", { name: /revisi kuantitas/i }).click();
  await page.waitForURL(new RegExp(`/transferStok/${idSJ}/edit$`));
  const isian = page.locator("tbody input").first();
  await expect(isian).toHaveValue("2", { timeout: 20_000 });
  await isian.fill("1");
  const tUbah = tunggu(page, "PUT", new RegExp(`/api/transferstok/${idSJ}$`, "i"));
  await page.getByRole("button", { name: /simpan revisi/i }).click();
  r = await tUbah;
  let sj = await bacaTransfer(page, owner, idSJ);
  await c.cekRespons(singkat(R.revisiTransfer), "revisi surat jalan PENDING", "PUT 200, jumlah kirim 1", r, { cocok: sj?.items[0]?.qtyKirim === 1, teks: `qtyKirim ${sj?.items[0]?.qtyKirim}` });
  await page.waitForURL(new RegExp(`/transferStok/${idSJ}$`));

  // Kirim: stok gudang berkurang 1.
  const gudangAwal = await stokGudang(page, owner, d);
  await page.getByRole("button", { name: /kirim barang sekarang/i }).click();
  const tKirim = page.waitForResponse(patchTransfer("kirim"));
  await page.getByRole("alertdialog").getByRole("button", { name: /ya, kirim sekarang/i }).click();
  r = await tKirim;
  sj = await bacaTransfer(page, owner, idSJ);
  const gudangKirim = await stokGudang(page, owner, d);
  await c.cekRespons(singkat(R.rincianTransfer), "kirim surat jalan", "PATCH 200, DIKIRIM, stok gudang berkurang 1", r, {
    cocok: sj?.status === "DIKIRIM" && gudangKirim === (gudangAwal ?? 0) - 1,
    teks: `status ${sj?.status}, stok gudang ${gudangAwal} menjadi ${gudangKirim}`,
  });

  // Daftar surat jalan dan pengiriman memuat surat jalan ini.
  for (const [url, alamat] of [[R.transfer, "daftar surat jalan gudang"], [R.pengiriman, "pengiriman keluar gudang"]] as const) {
    const res = await bukaLaman(page, url, /\/api\/transferstok(\?|$)/i);
    c.cek(singkat(url), alamat, "GET /transferstok 200", String(res.status()), res.status() === 200, await c.foto(`${singkat(url)} daftar`));
  }

  // Owner menerima di outlet (PW74), lalu mengirim pengembalian Outlet ke Gudang.
  const terima = await api(page, owner, "PATCH", `/transferstok/${idSJ}/terima`, {});
  expect(terima.status, "Owner menerima surat jalan uji di outlet: " + terima.pesan).toBe(200);
  const idKembali = await suratJalanOwner(page, owner, await ajukanOwner(page, owner, d, "keGudang", 1, "kembali"), true);

  const res = await bukaLaman(page, R.penerimaan, /\/api\/transferstok(\?|$)/i);
  c.cek(singkat(R.penerimaan), "penerimaan masuk gudang", "GET /transferstok 200", String(res.status()), res.status() === 200);
  await page.goto(`${R.penerimaan}/${idKembali}`);
  const tombolTerima = page.getByRole("button", { name: /konfirmasi terima barang/i });
  await tombolPerLebar(page, c, singkat(R.rincianPenerimaan), "aksi penerimaan DIKIRIM", { "Konfirmasi Terima Barang": true }, async () => {
    await expect(tombolTerima).toBeVisible({ timeout: 20_000 });
  });
  const gudangSebelum = await stokGudang(page, owner, d);
  await tombolTerima.click();
  const tTerima = page.waitForResponse(patchTransfer("terima"));
  await page.getByRole("alertdialog").getByRole("button", { name: /ya, selesaikan inbound/i }).click();
  r = await tTerima;
  const kembali = await bacaTransfer(page, owner, idKembali);
  const gudangSesudah = await stokGudang(page, owner, d);
  await c.cekRespons(singkat(R.rincianPenerimaan), "terima pengembalian outlet", "PATCH 200, DITERIMA, stok gudang bertambah 1", r, {
    cocok: kembali?.status === "DITERIMA" && gudangSesudah === (gudangSebelum ?? 0) + 1,
    teks: `status ${kembali?.status}, stok gudang ${gudangSebelum} menjadi ${gudangSesudah}`,
  });

  // GM: surat jalan PENDING ketiga dibatalkan dari rincian.
  if (!aksi.batal) return;
  const idBatal = await suratJalanOwner(page, owner, await ajukanOwner(page, owner, d, "keOutlet", 1, "batal"), false);
  await page.goto(`${R.transfer}/${idBatal}`);
  await page.getByRole("button", { name: /batalkan pengiriman/i }).click();
  const tBatal = page.waitForResponse(patchTransfer("batal"));
  await page.getByRole("alertdialog").getByRole("button", { name: /ya, batalkan/i }).click();
  r = await tBatal;
  const batal = await bacaTransfer(page, owner, idBatal);
  await c.cekRespons(singkat(R.rincianTransfer), "batalkan surat jalan PENDING", "PATCH 200, status BATAL", r, { cocok: batal?.status === "BATAL", teks: `status ${batal?.status}` });
}

// --- Pembelian gudang ---

async function ujiPembelian(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const rute = singkat(R.pembelian);
  const aksi = aksiPembelianStok(peran.izinDaftar, "gudang" as never);
  // Pembelian contoh dari Owner untuk rincian baca (keputusan rancangan butir 23: modul ini tidak dibuat peran baca).
  let idContoh = "";
  if (d.akun) {
    const buat = await api<Mentah>(page, owner, "POST", "/pembelianstok", {
      akunKasID: d.akun.id,
      supplier: `${AWALAN} Contoh ${unik()}`,
      keterangan: `${AWALAN} contoh rincian`,
      locationID: d.gudang.id,
      items: [{ bahanBakuID: d.bahanId, jumlah: 1, hargaBeli: 1 }],
    });
    expect(buat.status, "Owner mencatat pembelian contoh: " + buat.pesan).toBe(201);
    idContoh = idDari(buat.data);
  }
  try {
    const res = await bukaLaman(page, R.pembelian, /\/api\/pembelianstok(\?|$)/i);
    const lokasi = new URL(res.url()).searchParams.get("locationID");
    c.cek(rute, "daftar pembelian gudang", `GET /pembelianstok 200, locationID ${d.gudang.id}`, `${res.status()}, locationID ${lokasi}`, res.status() === 200 && lokasi === d.gudang.id);
    await tombolPerLebar(page, c, rute, "tautan Catat Pembelian", { "Catat Pembelian": aksi.buat }, async () => {
      await expect(page.getByRole("heading", { level: 1 }).last()).toBeVisible({ timeout: 20_000 });
    });
    if (idContoh) {
      await page.goto(`${R.pembelian}/${idContoh}`);
      await tombolPerLebar(page, c, singkat(R.rincianPembelian), "aksi rincian pembelian", { "Ubah Info": aksi.ubah, Hapus: aksi.hapus }, async () => {
        await expect(page.getByText("Stok masuk ke " + d.gudang.nama)).toBeVisible({ timeout: 20_000 });
      });
    }
  } finally {
    if (idContoh) {
      const h = await api(page, owner, "DELETE", "/pembelianstok/" + idContoh);
      expect.soft(h.status, "hapus pembelian contoh: " + h.pesan).toBe(200);
    }
  }
  if (!aksi.buat || !d.akun) return;

  const akun = d.akun;
  const stokAwal = await stokGudang(page, owner, d);
  const saldoAwal = await saldoAkun(page, owner, akun.id);
  const supplier = `${AWALAN} Supplier ${unik()}`;
  await bukaLaman(page, R.pembelian, /\/api\/pembelianstok(\?|$)/i);
  await page.getByRole("link", { name: "Catat Pembelian" }).click();
  await page.waitForURL("**" + R.catatPembelian);
  await expect(page.getByText(d.gudang.nama, { exact: true }).first()).toBeVisible({ timeout: 20_000 });
  await page.getByLabel("Supplier", { exact: true }).fill(supplier);
  await pilihAkun(page, "Dibayar dari akun kas", akun.namaAkun);
  await page.getByLabel("Keterangan", { exact: true }).fill(`${AWALAN} ${peran.id}`);
  await pilihAkun(page, "Bahan baku baris 1", NAMA_FIXTURE);
  await page.locator("#pembelian-jumlah-0").fill("1");
  await page.locator("#pembelian-harga-0").fill("1");
  const tBuat = tunggu(page, "POST", /\/api\/pembelianstok$/i);
  await page.getByRole("button", { name: "Simpan Pembelian" }).click();
  let r = await tBuat;
  const id = r.status() < 300 ? idDari(await jsonData<Mentah>(r)) : "";
  let stok = await stokGudang(page, owner, d);
  let saldo = await saldoAkun(page, owner, akun.id);
  await c.cekRespons(singkat(R.catatPembelian), "catat pembelian gudang Rp1", "POST 201, stok gudang +1, saldo akun -1", r, {
    cocok: Boolean(id) && stok === (stokAwal ?? 0) + 1 && saldo === saldoAwal - 1,
    teks: `stok ${stokAwal} menjadi ${stok}, saldo ${saldoAwal} menjadi ${saldo}`,
  });
  if (!id) return;
  await page.waitForURL("**" + R.pembelian + "/" + id);

  if (aksi.ubah) {
    await page.getByRole("button", { name: "Ubah Info" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Supplier").fill(supplier + " Ubah");
    const tUbah = tunggu(page, "PUT", new RegExp(`/api/pembelianstok/${id}$`, "i"));
    await dialog.getByRole("button", { name: "Simpan" }).click();
    r = await tUbah;
    const baca = (await api<{ supplier?: string }>(page, owner, "GET", "/pembelianstok/" + id)).data;
    await c.cekRespons(singkat(R.rincianPembelian), "ubah info pembelian", "PUT 200, supplier tersimpan", r, { cocok: baca?.supplier === supplier + " Ubah", teks: `supplier ${baca?.supplier}` });
    await expect(dialog).toBeHidden();
  }
  if (aksi.hapus) {
    await page.getByRole("button", { name: "Hapus", exact: true }).click();
    const tHapus = tunggu(page, "DELETE", new RegExp(`/api/pembelianstok/${id}$`, "i"));
    await page.getByRole("alertdialog").getByRole("button", { name: "Hapus Pembelian" }).click();
    r = await tHapus;
    stok = await stokGudang(page, owner, d);
    saldo = await saldoAkun(page, owner, akun.id);
    await c.cekRespons(singkat(R.rincianPembelian), "hapus pembelian gudang", "DELETE 200, stok dan saldo kembali", r, {
      cocok: stok === stokAwal && saldo === saldoAwal,
      teks: `stok ${stok} (awal ${stokAwal}), saldo ${saldo} (awal ${saldoAwal})`,
    });
  }
}

// --- Pengaturan gudang ---

async function ujiPengaturan(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const rute = singkat(R.pengaturan);
  const ubah = peran.izinDaftar.includes(IZIN.ubahLocation);
  await page.goto(R.pengaturan);
  const nama = page.getByLabel("Nama Gudang / Warehouse");
  await tombolPerLebar(page, c, rute, "tombol Simpan Perubahan", { "Simpan Perubahan": ubah }, async () => {
    await expect(page.getByRole("heading", { name: "Profil Gudang" })).toBeVisible({ timeout: 20_000 });
    await expect(nama).toHaveValue(d.gudang.nama, { timeout: 20_000 });
  });
  if (!ubah) return;
  for (const [nilai, label] of [[`${d.gudang.nama} ${AWALAN}`, "ubah profil gudang"], [d.gudang.nama, "kembalikan profil gudang"]] as const) {
    await nama.fill(nilai);
    const t = tunggu(page, "PUT", /\/api\/location\/[a-f0-9]{24}$/i);
    await page.getByRole("button", { name: "Simpan Perubahan" }).click();
    const r = await t;
    const baca = (await api<{ nama?: string }>(page, owner, "GET", "/location/" + d.gudang.id)).data;
    await c.cekRespons(rute, label, `PUT 200, nama ${nilai}`, r, { cocok: baca?.nama === nilai, teks: `nama ${baca?.nama}` });
    await expect(page.getByText("Profil Gudang Disimpan").first()).toBeVisible({ timeout: 20_000 });
  }
}

// --- Jalankan ---

export async function jalankanPw69(page: Page, peran: PeranTemplate, rekaman: Rekaman): Promise<string[]> {
  const c = new Catatan(page, rekaman);
  const ownerAwal = await bukaDenganAuth(page, "/dashboard");
  const d = await siapkanData(page, ownerAwal);
  const { owner, idNyata } = await masukPeran(page, peran);
  try {
    if (!peran.izinDaftar.includes(IZIN.dashboardGudang)) {
      await ujiDitolak(page, peran, idNyata, c);
      return c.salah;
    }
    await ujiDashboard(page, peran, c);
    if (boleh(peran, R.inventaris)) await ujiInventaris(page, peran, owner, d, c);
    if (boleh(peran, R.jurnal)) await ujiJurnal(page, peran, d, c);
    if (boleh(peran, R.opname)) await ujiOpname(page, peran, owner, d, c);
    if (boleh(peran, R.adjustment)) await ujiAdjustment(page, d, c);
    if (boleh(peran, R.pengajuan)) await ujiPengajuan(page, peran, owner, d, c);
    if (boleh(peran, R.pembelian)) await ujiPembelian(page, peran, owner, d, c);
    if (boleh(peran, R.pengaturan)) await ujiPengaturan(page, peran, owner, d, c);
  } finally {
    await aturLebar(page, 1280);
    await masukUlang(page);
    const ownerBaru = await bukaDenganAuth(page, "/dashboard");
    await bersihkanSisa(page, ownerBaru, d.gudang);
    await pastikanFixture(page, ownerBaru, d.outletId, d.gudang.id);
    // Tidak ditinggalkan: spec opname dan pengajuan sesudahnya ikut memakai
    // setiap bahan di outlet, dan bahan berriwayat tidak dapat dihapus (PW118).
    await hapusBarang(page, ownerBaru, NAMA_BARANG);
    await hapusBarang(page, ownerBaru, NAMA_HAPUS);
  }
  return c.salah;
}
