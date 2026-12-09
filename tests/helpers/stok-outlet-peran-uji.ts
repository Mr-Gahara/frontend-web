import { expect, type Page, type Request, type Response } from "@playwright/test";
import { aksiPembelianStok } from "../../features/pembelian-stok/izin";
import { bolehBuatSuratJalan, bolehUbahPengajuan } from "../../features/pengajuan-stok/izin";
import { aksiSuratJalan } from "../../features/transfer-stok/izin";
import { IZIN } from "../../lib/auth/permissions";
import { daftarAkun, pilihAkun, saldoAkun, type AkunKasUji } from "./akun-kas-uji";
import { dariLonceng } from "./lonceng-uji";
import { masukUlang } from "./masuk-uji";
import { harapanTerbuka, masukPeran, type PeranTemplate, type Rekaman } from "./peran-uji";
import { unik } from "./reservasi-uji";
import { Catatan, aturLebar, bukaLaman, tandaGlobal, tandaPermintaan, tombolPerLebar, tunggu } from "./skenario-peran-uji";
import { api, bukaDenganAuth, type Auth } from "./transfer-uji";

/*
 * Skenario khusus per peran PW74: alur stok outlet lintas dokumen (12 rute;
 * referensi/peta-uji-peran.md, Skenario PW74). Keputusan pemilik proyek lewat
 * dialog PW74 (8 Desember 2026):
 *
 * - Peta penuh lewat UI sampai backend sukses dan data terbaca ulang.
 *   Supervisor, Manajer, dan GM membuat pengembalian Draft (3), merevisinya
 *   menjadi 2, lalu mengajukannya ke gudang. Manajer dan GM: sesudah Owner
 *   menyetujui lewat API, membuat surat jalan pengembalian, merevisi 2 menjadi
 *   1, dan mengirim (stok outlet -1; Owner menerima di gudang lewat API);
 *   menerima surat jalan Gudang ke Outlet yang disiapkan Owner (stok outlet
 *   +1); mencatat pembelian outlet Rp1 (stok +1, saldo -1), mengubah info,
 *   dan menghapusnya. GM juga membatalkan surat jalan pengembalian PENDING.
 * - Koreksi peta: Setujui dan Tolak hanya ada di ruang gudang (diuji PW69);
 *   rincian pengajuan outlet tidak menampilkannya.
 * - Data uji disiapkan dan dibersihkan Owner lewat API: pengajuan berawalan
 *   "E2E Peran PW74" yang tersisa Draft diajukan lalu ditolak, surat jalan
 *   PENDING dibatalkan, DIKIRIM diterima; dokumen menumpuk. Alur lintas peran
 *   tetap PW76.
 * - Guest, Staff, dan Kasir (dan Supervisor untuk penerimaan, pengiriman, dan
 *   catat pembelian) ditolak tanpa permintaan data laman.
 *
 * Harapan tombol dihitung dari features/<modul>/izin.ts dan harapanTerbuka.
 */

const O = "/dashboard/outlet/inventaris";
const R = {
  pengajuan: `${O}/pengajuanStok`,
  buatPengajuan: `${O}/pengajuanStok/buatPengajuan`,
  rincianPengajuan: `${O}/pengajuanStok/[id]`,
  ubahPengajuan: `${O}/pengajuanStok/[id]/edit`,
  penerimaan: `${O}/penerimaanBarang`,
  rincianPenerimaan: `${O}/penerimaanBarang/[id]`,
  pengiriman: `${O}/pengirimanBarang`,
  rincianPengiriman: `${O}/pengirimanBarang/[id]`,
  revisiPengiriman: `${O}/pengirimanBarang/[id]/edit`,
  pembelian: `${O}/pembelianStok`,
  rincianPembelian: `${O}/pembelianStok/[id]`,
  catatPembelian: `${O}/pembelianStok/catatPembelian`,
} as const;

const singkat = (url: string) => url.replace("/dashboard/outlet", "O");

const AWALAN = "E2E Peran PW74";
const NAMA_FIXTURE = `${AWALAN} Stok`;
const STOK_FIXTURE = 10;

/** Endpoint data laman PW74: tidak boleh diminta di laman yang ditolak. */
const DATA_LAMAN = /\/api\/(inventory|pengajuanstok|transferstok|pembelianstok|bahanbaku)(\/|\?|$)/i;

/** Tombol keputusan yang hanya ada di ruang gudang (koreksi peta PW74). */
const TOMBOL_GUDANG = ["Setujui Permintaan", "Tolak Permintaan", "Setujui Pengembalian", "Tolak Pengembalian"];

type Mentah = { id?: string; _id?: string };
const idDari = (x: Mentah | null | undefined) => String(x?.id ?? x?._id ?? "");
const jsonData = async <T>(r: Response) => ((await r.json()) as { data: T }).data;

interface Inv {
  id: string;
  stok: number;
  stokMinimum: number;
}

interface Data {
  outlet: { id: string; nama: string };
  gudang: { id: string; nama: string };
  bahanId: string;
  akun?: AkunKasUji;
}

type Pengajuan = Mentah & { status: string; catatan?: string; transferStokID?: string | null; items?: { jumlah: number }[] };
type Transfer = Mentah & { status: string; items: { qtyKirim: number }[] };

// --- Persiapan dan pembersihan Owner ---

async function bacaInv(page: Page, owner: Auth, lokasiId: string): Promise<Inv | null> {
  const r = await api<(Mentah & { item?: { nama?: string }; stok: number; stokMinimum: number })[]>(
    page,
    owner,
    "GET",
    `/inventory?page=1&limit=20&locationID=${lokasiId}&cari=${encodeURIComponent(NAMA_FIXTURE)}`,
  );
  expect(r.status, `baca inventory ${NAMA_FIXTURE}: ${r.pesan}`).toBe(200);
  const x = (r.data ?? []).find((i) => i.item?.nama === NAMA_FIXTURE);
  return x ? { id: idDari(x), stok: x.stok, stokMinimum: x.stokMinimum } : null;
}

async function pulihkanInv(page: Page, owner: Auth, inv: Inv, label: string) {
  if (inv.stok !== STOK_FIXTURE) {
    const r = await api(page, owner, "POST", `/inventory/${inv.id}/opname`, { fisikAktual: STOK_FIXTURE, catatan: `E2E pemulihan fixture PW74 ${label}` });
    expect(r.status, `pulihkan stok fixture ${label}: ${r.pesan}`).toBe(200);
  }
}

async function bahanFixture(page: Page, owner: Auth) {
  const r = await api<(Mentah & { namaBahan: string })[]>(page, owner, "GET", "/bahanbaku");
  expect(r.status, "baca bahan baku: " + r.pesan).toBe(200);
  return idDari((r.data ?? []).find((b) => b.namaBahan === NAMA_FIXTURE));
}

/** Fixture tetap: bahan bersatuan pcs, stok 10 di outlet dan di gudang. */
async function pastikanFixture(page: Page, owner: Auth, outletId: string, gudangId: string) {
  let bahanId = await bahanFixture(page, owner);
  if (!bahanId) {
    const r = await api(page, owner, "POST", "/bahanbaku", { namaBahan: NAMA_FIXTURE, satuan: "pcs", stok: STOK_FIXTURE, stokMinimum: 0, locationID: outletId });
    expect(r.status, `buat bahan ${NAMA_FIXTURE}: ${r.pesan}`).toBe(201);
    bahanId = await bahanFixture(page, owner);
  }
  let gudang = await bacaInv(page, owner, gudangId);
  if (!gudang) {
    const r = await api(page, owner, "POST", "/inventory", { bahanBakuID: bahanId, locationID: gudangId, stok: STOK_FIXTURE, stokMinimum: 0 });
    expect(r.status, "masukkan fixture PW74 ke gudang: " + r.pesan).toBe(201);
    gudang = await bacaInv(page, owner, gudangId);
  }
  const outlet = await bacaInv(page, owner, outletId);
  expect(gudang && outlet, "inventory fixture PW74 di gudang dan outlet").toBeTruthy();
  await pulihkanInv(page, owner, gudang as Inv, "gudang");
  await pulihkanInv(page, owner, outlet as Inv, "outlet");
  return bahanId;
}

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

async function bersihkanSisa(page: Page, owner: Auth) {
  const pengajuan = (await api<Pengajuan[]>(page, owner, "GET", "/pengajuanstok?page=1&limit=50")).data ?? [];
  for (const p of pengajuan.filter((x) => x.catatan?.startsWith(AWALAN))) {
    const id = idDari(p);
    if (p.transferStokID) await tutupTransfer(page, owner, String(p.transferStokID));
    if (p.status === "DRAFT") {
      const r = await api(page, owner, "PATCH", `/pengajuanstok/${id}/submit`, {});
      expect.soft(r.status, `ajukan pengajuan sisa ${id}: ${r.pesan}`).toBe(200);
    }
    if (p.status === "DRAFT" || p.status === "SUBMITTED") {
      const r = await api(page, owner, "PATCH", `/pengajuanstok/${id}/reject`, { alasan: `${AWALAN} bersih-bersih` });
      expect.soft(r.status, `tolak pengajuan sisa ${id}: ${r.pesan}`).toBe(200);
    }
  }
  const pembelian = (await api<(Mentah & { supplier?: string })[]>(page, owner, "GET", `/pembelianstok?page=1&limit=50&supplier=${encodeURIComponent(AWALAN)}`)).data ?? [];
  for (const p of pembelian.filter((x) => x.supplier?.startsWith(AWALAN))) {
    const r = await api(page, owner, "DELETE", "/pembelianstok/" + idDari(p));
    expect.soft(r.status, `hapus pembelian sisa ${p.supplier}: ${r.pesan}`).toBe(200);
  }
}

async function siapkanData(page: Page, owner: Auth): Promise<Data> {
  const lokasi = await api<(Mentah & { tipe: string; nama: string })[]>(page, owner, "GET", "/location");
  expect(lokasi.status, "baca lokasi: " + lokasi.pesan).toBe(200);
  const o = (lokasi.data ?? []).find((l) => l.tipe === "Outlet");
  const g = (lokasi.data ?? []).find((l) => l.tipe === "Gudang");
  expect(o && g, "toko uji punya outlet dan gudang").toBeTruthy();
  const outlet = { id: idDari(o), nama: (o as { nama: string }).nama };
  const gudang = { id: idDari(g), nama: (g as { nama: string }).nama };
  await bersihkanSisa(page, owner);
  const bahanId = await pastikanFixture(page, owner, outlet.id, gudang.id);
  const akun = (await daftarAkun(page, owner)).find((a) => a.status === "aktif" && !a.namaAkun.startsWith("E2E") && a.saldo >= 1);
  return { outlet, gudang, bahanId, akun };
}

/** Pengajuan Owner lewat API, SUBMITTED. */
async function ajukanOwner(page: Page, owner: Auth, d: Data, arah: "keOutlet" | "keGudang", label: string) {
  const [dari, ke] = arah === "keOutlet" ? [d.gudang.id, d.outlet.id] : [d.outlet.id, d.gudang.id];
  const buat = await api<Mentah>(page, owner, "POST", "/pengajuanstok", {
    dariLocationID: dari,
    keLocationID: ke,
    items: [{ bahanBakuID: d.bahanId, jumlah: 1, satuan: "pcs" }],
    catatan: `${AWALAN} ${label} ${unik()}`,
  });
  expect(buat.status, `buat pengajuan ${label}: ${buat.pesan}`).toBeLessThan(300);
  const id = idDari(buat.data);
  const ajukan = await api(page, owner, "PATCH", `/pengajuanstok/${id}/submit`, {});
  expect(ajukan.status, `ajukan pengajuan ${label}: ${ajukan.pesan}`).toBeLessThan(300);
  return id;
}

async function setujuiOwner(page: Page, owner: Auth, idPengajuan: string) {
  const r = await api(page, owner, "PATCH", `/pengajuanstok/${idPengajuan}/approve`, {});
  expect(r.status, "Owner menyetujui pengajuan uji: " + r.pesan).toBe(200);
}

/** Owner menyetujui lalu membuat surat jalan lewat API, dikirim bila diminta. */
async function suratJalanOwner(page: Page, owner: Auth, idPengajuan: string, kirim: boolean) {
  await setujuiOwner(page, owner, idPengajuan);
  const buat = await api<Mentah>(page, owner, "POST", "/transferstok", { pengajuanStokID: idPengajuan, tanggalKirim: new Date().toISOString() });
  expect(buat.status, "Owner membuat surat jalan uji: " + buat.pesan).toBe(201);
  const id = idDari(buat.data);
  if (kirim) {
    const k = await api(page, owner, "PATCH", `/transferstok/${id}/kirim`, {});
    expect(k.status, "Owner mengirim surat jalan uji: " + k.pesan).toBe(200);
  }
  return id;
}

const stokDi = async (page: Page, owner: Auth, lokasiId: string) => (await bacaInv(page, owner, lokasiId))?.stok;
const bacaPengajuan = async (page: Page, owner: Auth, id: string) => (await api<Pengajuan>(page, owner, "GET", "/pengajuanstok/" + id)).data;
const bacaTransfer = async (page: Page, owner: Auth, id: string) => (await api<Transfer>(page, owner, "GET", "/transferstok/" + id)).data;
const patchAksi = (jalur: string, aksi: string) => (r: Response) =>
  r.request().method() === "PATCH" && new RegExp(`/api/${jalur}/[a-f0-9]{24}/${aksi}(\\?|$)`, "i").test(r.url());

// --- Rute yang tidak terbuka: ditolak tanpa permintaan data laman ---

const ditolak = (page: Page) =>
  page.getByRole("heading", { name: "Akses ditolak" }).or(page.getByText("Ruang ini di luar lokasi kerja Anda.", { exact: true }));

async function ujiDitolak(page: Page, peran: PeranTemplate, rute: string, idNyata: Map<string, string>, global: Set<string>, c: Catatan) {
  const alamat = rute.replace("[id]", idNyata.get(rute) ?? "000000000000000000000000");
  const diminta: string[] = [];
  const catat = (r: Request) => {
    if (DATA_LAMAN.test(r.url()) && !dariLonceng(r.url()) && !global.has(tandaPermintaan(r))) diminta.push(`${r.method()} ${new URL(r.url()).pathname}`);
  };
  page.on("request", catat);
  await page.goto(alamat, { waitUntil: "commit" });
  await expect(async () => {
    const keluar = !new URL(page.url()).pathname.startsWith(O);
    expect(keluar || (await ditolak(page).first().isVisible())).toBe(true);
  }).toPass({ timeout: 20_000 });
  await page.waitForLoadState("networkidle");
  page.off("request", catat);
  const tiba = new URL(page.url()).pathname;
  const tolak = tiba.startsWith(O) ? await ditolak(page).first().innerText() : `dialihkan ke ${tiba}`;
  c.cek(
    singkat(rute),
    `dibuka ${peran.nama}`,
    "ditolak atau dialihkan, tanpa permintaan data laman",
    `${tolak}; ${diminta.length ? "meminta " + [...new Set(diminta)].join(", ") : "tanpa permintaan data"}`,
    diminta.length === 0,
    await c.foto(`${singkat(rute)} ditolak`),
  );
}

// --- Pengajuan outlet: pengembalian Draft, revisi, ajukan; surat jalan pengembalian ---

async function bukaRincianPengajuan(page: Page, id: string) {
  await page.goto(`${R.pengajuan}/${id}`, { waitUntil: "commit" });
  await page.waitForResponse((r) => r.request().method() === "GET" && new RegExp(`/api/pengajuanstok/${id}(\\?|$)`).test(r.url()));
}

/** Pilih opsi Select bila pemicu berpenanda placeholder masih tampil (lokasi kerja kosong). */
async function pilihBila(page: Page, placeholder: string, nama: string) {
  const pemicu = page.getByText(placeholder, { exact: true });
  if (await pemicu.isVisible()) {
    await pemicu.click();
    await page.getByRole("option", { name: nama, exact: true }).click();
  }
}

async function ujiPengajuan(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const izin = peran.izinDaftar;
  const ubah = bolehUbahPengajuan(izin);
  const res = await bukaLaman(page, R.pengajuan, /\/api\/pengajuanstok(\?|$)/i);
  c.cek(singkat(R.pengajuan), "daftar pengajuan outlet", "GET /pengajuanstok 200", String(res.status()), res.status() === 200, await c.foto("O/pengajuanStok daftar"));
  await tombolPerLebar(page, c, singkat(R.pengajuan), "tombol Buat Pengajuan Baru", { "Buat Pengajuan Baru": izin.includes(IZIN.buatPengajuanStok) }, async () => {
    await expect(page.getByRole("heading", { level: 1 }).last()).toBeVisible({ timeout: 20_000 });
  });
  if (!izin.includes(IZIN.buatPengajuanStok)) return;

  // Buat pengembalian Draft berjumlah 3.
  await page.goto(R.buatPengajuan);
  await page.getByRole("button", { name: /kembalikan ke gudang/i }).click();
  await pilihBila(page, "Pilih Outlet Anda...", d.outlet.nama);
  await pilihBila(page, "Pilih Gudang...", d.gudang.nama);
  if ((await page.getByText("Pilih...", { exact: true }).count()) === 0) await page.getByRole("button", { name: /tambah baris/i }).click();
  await page.getByText("Pilih...", { exact: true }).first().click();
  await page.getByRole("option", { name: NAMA_FIXTURE, exact: true }).click();
  await page.locator("#pengajuan-jumlah-0").fill("3");
  await page.locator("#pengajuan-catatan").fill(`${AWALAN} ${peran.id} ${unik()}`);
  const tBuat = tunggu(page, "POST", /\/api\/pengajuanstok$/i);
  await page.getByRole("button", { name: "Simpan sebagai Draft" }).click();
  let r = await tBuat;
  const id = r.status() < 300 ? idDari(await jsonData<Mentah>(r)) : "";
  const kirimDari = (r.request().postDataJSON() ?? {}) as { dariLocationID?: string; keLocationID?: string };
  let p = id ? await bacaPengajuan(page, owner, id) : undefined;
  await c.cekRespons(singkat(R.buatPengajuan), "buat pengembalian Draft", "POST 201, DRAFT dari outlet ke gudang, jumlah 3", r, {
    cocok: p?.status === "DRAFT" && kirimDari.dariLocationID === d.outlet.id && kirimDari.keLocationID === d.gudang.id && p?.items?.[0]?.jumlah === 3,
    teks: `status ${p?.status}, jumlah ${p?.items?.[0]?.jumlah}`,
  });
  if (!id) return;

  // Rincian DRAFT: Revisi dan Ajukan sesuai izin; tombol keputusan gudang tidak ada.
  const calon = (draft: boolean) => ({
    "Revisi Draft": draft && ubah,
    "Ajukan ke Gudang": draft && ubah,
    ...Object.fromEntries(TOMBOL_GUDANG.map((t) => [t, false])),
  });
  await bukaRincianPengajuan(page, id);
  await tombolPerLebar(page, c, singkat(R.rincianPengajuan), "aksi pengajuan DRAFT", calon(true), async () => {
    await expect(page.getByText("Barang yang Dikembalikan")).toBeVisible({ timeout: 20_000 });
  });
  if (!ubah) return;

  // Revisi Draft: 3 menjadi 2.
  await page.getByRole("button", { name: "Revisi Draft" }).click();
  await page.waitForURL(new RegExp(`/pengajuanStok/${id}/edit$`));
  const jumlah = page.locator("#pengajuan-jumlah-0");
  await expect(jumlah).toHaveValue("3", { timeout: 20_000 });
  await jumlah.fill("2");
  const tUbah = tunggu(page, "PUT", new RegExp(`/api/pengajuanstok/${id}$`, "i"));
  await page.getByRole("button", { name: "Simpan Perubahan" }).click();
  r = await tUbah;
  p = await bacaPengajuan(page, owner, id);
  await c.cekRespons(singkat(R.ubahPengajuan), "revisi pengembalian Draft", "PUT 200, jumlah 2", r, { cocok: p?.items?.[0]?.jumlah === 2, teks: `jumlah ${p?.items?.[0]?.jumlah}` });

  // Ajukan ke Gudang.
  await bukaRincianPengajuan(page, id);
  await page.getByRole("button", { name: "Ajukan ke Gudang" }).click();
  const tAjukan = page.waitForResponse(patchAksi("pengajuanstok", "submit"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Ya, Ajukan Sekarang" }).click();
  r = await tAjukan;
  p = await bacaPengajuan(page, owner, id);
  await c.cekRespons(singkat(R.rincianPengajuan), "ajukan pengembalian ke gudang", "PATCH 200, status SUBMITTED", r, { cocok: p?.status === "SUBMITTED", teks: `status ${p?.status}` });

  await bukaRincianPengajuan(page, id);
  await tombolPerLebar(page, c, singkat(R.rincianPengajuan), "aksi pengajuan SUBMITTED", calon(false), async () => {
    await expect(page.getByText("Barang yang Dikembalikan")).toBeVisible({ timeout: 20_000 });
  });

  if (bolehBuatSuratJalan(izin)) await alurPengembalian(page, peran, owner, d, c, id);
}

/** Pengembalian disetujui Owner: buat surat jalan di outlet, revisi 2 menjadi 1, kirim; Owner menerima di gudang. */
async function alurPengembalian(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan, idPengajuan: string) {
  await setujuiOwner(page, owner, idPengajuan);
  await bukaRincianPengajuan(page, idPengajuan);
  await tombolPerLebar(page, c, singkat(R.rincianPengajuan), "aksi pengembalian disetujui", { "Buat Surat Jalan": true }, async () => {
    await expect(page.getByRole("button", { name: "Buat Surat Jalan" })).toBeVisible({ timeout: 20_000 });
  });
  const tBuat = tunggu(page, "POST", /\/api\/transferstok$/i);
  await page.getByRole("button", { name: "Buat Surat Jalan" }).click();
  let r = await tBuat;
  const idSJ = r.status() < 300 ? idDari(await jsonData<Mentah>(r)) : "";
  let sj = idSJ ? await bacaTransfer(page, owner, idSJ) : undefined;
  await c.cekRespons(singkat(R.rincianPengajuan), "buat surat jalan pengembalian", "POST 201, PENDING, jumlah kirim 2", r, {
    cocok: sj?.status === "PENDING" && sj?.items[0]?.qtyKirim === 2,
    teks: `status ${sj?.status}, qtyKirim ${sj?.items[0]?.qtyKirim}`,
  });
  if (!idSJ) return;
  await page.waitForURL(new RegExp(`/pengirimanBarang/${idSJ}$`));

  const aksi = aksiSuratJalan("PENDING" as never, peran.izinDaftar);
  await tombolPerLebar(
    page,
    c,
    singkat(R.rincianPengiriman),
    "aksi surat jalan PENDING",
    { "Kirim Barang Sekarang": aksi.kirim, "Revisi Kuantitas": aksi.revisi, "Batalkan Pengiriman": aksi.batal },
    async () => {
      await expect(page.getByRole("button", { name: /kirim barang sekarang/i })).toBeVisible({ timeout: 20_000 });
    },
  );

  // Revisi PENDING: 2 menjadi 1.
  await page.getByRole("button", { name: /revisi kuantitas/i }).click();
  await page.waitForURL(new RegExp(`/pengirimanBarang/${idSJ}/edit$`));
  const isian = page.locator("tbody input").first();
  await expect(isian).toHaveValue("2", { timeout: 20_000 });
  await isian.fill("1");
  const tUbah = tunggu(page, "PUT", new RegExp(`/api/transferstok/${idSJ}$`, "i"));
  await page.getByRole("button", { name: /simpan revisi/i }).click();
  r = await tUbah;
  sj = await bacaTransfer(page, owner, idSJ);
  await c.cekRespons(singkat(R.revisiPengiriman), "revisi surat jalan pengembalian", "PUT 200, jumlah kirim 1", r, { cocok: sj?.items[0]?.qtyKirim === 1, teks: `qtyKirim ${sj?.items[0]?.qtyKirim}` });
  await page.waitForURL(new RegExp(`/pengirimanBarang/${idSJ}$`));

  // Kirim: stok outlet berkurang 1.
  const outletAwal = await stokDi(page, owner, d.outlet.id);
  await page.getByRole("button", { name: /kirim barang sekarang/i }).click();
  const tKirim = page.waitForResponse(patchAksi("transferstok", "kirim"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Ya, Kirim Sekarang" }).click();
  r = await tKirim;
  sj = await bacaTransfer(page, owner, idSJ);
  const outletKirim = await stokDi(page, owner, d.outlet.id);
  await c.cekRespons(singkat(R.rincianPengiriman), "kirim surat jalan pengembalian", "PATCH 200, DIKIRIM, stok outlet berkurang 1", r, {
    cocok: sj?.status === "DIKIRIM" && outletKirim === (outletAwal ?? 0) - 1,
    teks: `status ${sj?.status}, stok outlet ${outletAwal} menjadi ${outletKirim}`,
  });

  const res = await bukaLaman(page, R.pengiriman, /\/api\/transferstok(\?|$)/i);
  c.cek(singkat(R.pengiriman), "daftar pengiriman outlet", "GET /transferstok 200", String(res.status()), res.status() === 200, await c.foto("O/pengirimanBarang daftar"));

  // Owner menerima pengembalian di gudang (stok fixture kembali seimbang).
  const terima = await api(page, owner, "PATCH", `/transferstok/${idSJ}/terima`, {});
  expect(terima.status, "Owner menerima pengembalian uji di gudang: " + terima.pesan).toBe(200);

  // GM: surat jalan pengembalian PENDING kedua dibatalkan dari rincian.
  if (!aksi.batal) return;
  const idBatal = await suratJalanOwner(page, owner, await ajukanOwner(page, owner, d, "keGudang", "batal"), false);
  await page.goto(`${R.pengiriman}/${idBatal}`);
  await page.getByRole("button", { name: /batalkan pengiriman/i }).click();
  const tBatal = page.waitForResponse(patchAksi("transferstok", "batal"));
  await page.getByRole("alertdialog").getByRole("button", { name: /ya, batalkan/i }).click();
  r = await tBatal;
  const batal = await bacaTransfer(page, owner, idBatal);
  await c.cekRespons(singkat(R.rincianPengiriman), "batalkan surat jalan pengembalian PENDING", "PATCH 200, status BATAL", r, { cocok: batal?.status === "BATAL", teks: `status ${batal?.status}` });
}

// --- Penerimaan outlet: surat jalan Gudang ke Outlet dari Owner ---

async function ujiPenerimaan(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const idSJ = await suratJalanOwner(page, owner, await ajukanOwner(page, owner, d, "keOutlet", "terima"), true);
  const res = await bukaLaman(page, R.penerimaan, /\/api\/transferstok(\?|$)/i);
  c.cek(singkat(R.penerimaan), "daftar penerimaan outlet", "GET /transferstok 200", String(res.status()), res.status() === 200, await c.foto("O/penerimaanBarang daftar"));

  await page.goto(`${R.penerimaan}/${idSJ}`);
  const terima = aksiSuratJalan("DIKIRIM" as never, peran.izinDaftar).terima;
  const tombol = page.getByRole("button", { name: /konfirmasi terima barang/i });
  await tombolPerLebar(page, c, singkat(R.rincianPenerimaan), "aksi penerimaan DIKIRIM", { "Konfirmasi Terima Barang": terima }, async () => {
    await expect(page.getByText(d.gudang.nama).first()).toBeVisible({ timeout: 20_000 });
  });
  if (!terima) return;
  const outletAwal = await stokDi(page, owner, d.outlet.id);
  await tombol.click();
  const t = page.waitForResponse(patchAksi("transferstok", "terima"));
  await page.getByRole("alertdialog").getByRole("button", { name: /^ya,/i }).click();
  const r = await t;
  const sj = await bacaTransfer(page, owner, idSJ);
  const outletAkhir = await stokDi(page, owner, d.outlet.id);
  await c.cekRespons(singkat(R.rincianPenerimaan), "terima surat jalan dari gudang", "PATCH 200, DITERIMA, stok outlet bertambah 1", r, {
    cocok: sj?.status === "DITERIMA" && outletAkhir === (outletAwal ?? 0) + 1,
    teks: `status ${sj?.status}, stok outlet ${outletAwal} menjadi ${outletAkhir}`,
  });
}

// --- Pembelian outlet ---

async function ujiPembelian(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const rute = singkat(R.pembelian);
  const aksi = aksiPembelianStok(peran.izinDaftar, "outlet" as never);
  // Pembelian contoh dari Owner untuk rincian baca.
  let idContoh = "";
  if (d.akun) {
    const buat = await api<Mentah>(page, owner, "POST", "/pembelianstok", {
      akunKasID: d.akun.id,
      supplier: `${AWALAN} Contoh ${unik()}`,
      keterangan: `${AWALAN} contoh rincian`,
      locationID: d.outlet.id,
      items: [{ bahanBakuID: d.bahanId, jumlah: 1, hargaBeli: 1 }],
    });
    expect(buat.status, "Owner mencatat pembelian contoh: " + buat.pesan).toBe(201);
    idContoh = idDari(buat.data);
  }
  try {
    const res = await bukaLaman(page, R.pembelian, /\/api\/pembelianstok(\?|$)/i);
    const lokasi = new URL(res.url()).searchParams.get("locationID");
    c.cek(rute, "daftar pembelian outlet", `GET /pembelianstok 200, locationID ${d.outlet.id}`, `${res.status()}, locationID ${lokasi}`, res.status() === 200 && lokasi === d.outlet.id);
    await tombolPerLebar(page, c, rute, "tautan Catat Pembelian", { "Catat Pembelian": aksi.buat }, async () => {
      await expect(page.getByRole("heading", { level: 1 }).last()).toBeVisible({ timeout: 20_000 });
    });
    if (idContoh) {
      await page.goto(`${R.pembelian}/${idContoh}`);
      await tombolPerLebar(page, c, singkat(R.rincianPembelian), "aksi rincian pembelian", { "Ubah Info": aksi.ubah, Hapus: aksi.hapus }, async () => {
        await expect(page.getByText("Stok masuk ke " + d.outlet.nama)).toBeVisible({ timeout: 20_000 });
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
  const stokAwal = await stokDi(page, owner, d.outlet.id);
  const saldoAwal = await saldoAkun(page, owner, akun.id);
  const supplier = `${AWALAN} Supplier ${unik()}`;
  await bukaLaman(page, R.pembelian, /\/api\/pembelianstok(\?|$)/i);
  await page.getByRole("link", { name: "Catat Pembelian" }).click();
  await page.waitForURL("**" + R.catatPembelian);
  await expect(page.getByText(new RegExp(`langsung menambah stok ${d.outlet.nama}`))).toBeVisible({ timeout: 20_000 });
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
  const lokasiKirim = ((r.request().postDataJSON() ?? {}) as { locationID?: string }).locationID;
  let stok = await stokDi(page, owner, d.outlet.id);
  let saldo = await saldoAkun(page, owner, akun.id);
  await c.cekRespons(singkat(R.catatPembelian), "catat pembelian outlet Rp1", "POST 201 ke outlet, stok outlet +1, saldo akun -1", r, {
    cocok: Boolean(id) && lokasiKirim === d.outlet.id && stok === (stokAwal ?? 0) + 1 && saldo === saldoAwal - 1,
    teks: `lokasi ${lokasiKirim === d.outlet.id ? "outlet" : lokasiKirim}, stok ${stokAwal} menjadi ${stok}, saldo ${saldoAwal} menjadi ${saldo}`,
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
    stok = await stokDi(page, owner, d.outlet.id);
    saldo = await saldoAkun(page, owner, akun.id);
    await c.cekRespons(singkat(R.rincianPembelian), "hapus pembelian outlet", "DELETE 200, stok dan saldo kembali", r, {
      cocok: stok === stokAwal && saldo === saldoAwal,
      teks: `stok ${stok} (awal ${stokAwal}), saldo ${saldo} (awal ${saldoAwal})`,
    });
  }
}

// --- Jalankan ---

export async function jalankanPw74(page: Page, peran: PeranTemplate, rekaman: Rekaman): Promise<string[]> {
  const c = new Catatan(page, rekaman);
  const ownerAwal = await bukaDenganAuth(page, "/dashboard");
  const d = await siapkanData(page, ownerAwal);
  const { owner, idNyata } = await masukPeran(page, peran);
  try {
    const terbuka = (rute: string) => harapanTerbuka(peran, rute);
    const global = await tandaGlobal(page, DATA_LAMAN);
    for (const rute of Object.values(R)) {
      if (!terbuka(rute)) await ujiDitolak(page, peran, rute, idNyata, global, c);
    }
    if (terbuka(R.pengajuan)) await ujiPengajuan(page, peran, owner, d, c);
    if (terbuka(R.penerimaan)) await ujiPenerimaan(page, peran, owner, d, c);
    if (terbuka(R.pembelian)) await ujiPembelian(page, peran, owner, d, c);
  } finally {
    await aturLebar(page, 1280);
    await masukUlang(page);
    const ownerBaru = await bukaDenganAuth(page, "/dashboard");
    await bersihkanSisa(page, ownerBaru);
    await pastikanFixture(page, ownerBaru, d.outlet.id, d.gudang.id);
  }
  return c.salah;
}
