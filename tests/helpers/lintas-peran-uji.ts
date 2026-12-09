import { expect, request, type Page, type Response } from "@playwright/test";
import { PESAN_PENGAJU_SENDIRI, PESAN_REKAN_SELOKASI } from "../../features/pengajuan-stok/izin";
import { daftarAkun } from "./akun-kas-uji";
import { AKUN_UJI, masukUlang } from "./masuk-uji";
import { batalkanPenjualanUji, siapkanFixture } from "./penjualan-uji";
import { masukPeran, peranTemplate, type IdTemplate, type LokasiUji, type PeranTemplate } from "./peran-uji";
import { unik } from "./reservasi-uji";
import {
  NAMA_LACI_UJI,
  daftarMesin,
  detailSesi,
  sesiAplikasi,
  sesiBuka,
  siapkanLaciUji,
  tungguBatasHitungan,
  type SesiKasirMentah,
} from "./sesi-kasir-uji";
import { Catatan, tombolPerLebar, tunggu } from "./skenario-peran-uji";
import { api, BASIS, bukaDenganAuth, type Auth } from "./transfer-uji";

/*
 * Uji per peran PW76: alur lintas peran, pengaju dan penyetuju dari template
 * bawaan yang berbeda (referensi/peta-uji-peran.md, Skenario PW76). Keputusan
 * pemilik proyek lewat dialog PW76 (9 Desember 2026):
 *
 * - Kelima alur: pengajuan stok, opname, surat jalan lewat UI web; izin cuti
 *   dan persetujuan perangkat tidak punya tombol di web ("lewat aplikasi"),
 *   sehingga keputusannya dikirim lewat API seperti aplikasi, dan web
 *   membuktikan lonceng tampil bagi template yang tepat lalu hilang.
 * - "Perangkat kasir" berarti keduanya: HP baru Kasir yang menunggu izin
 *   (hanya GM memegang update-pengguna) dan rantai mesin kasir (Manajer
 *   memasang, Kasir membuka dan menjual lewat aplikasi, Supervisor membaca,
 *   Manajer menutup dari web).
 * - Rantai wakil, satu test per alur. Aturan "disetujui pengguna lokasi lain"
 *   dibuktikan dengan variasi lokasi kerja template (PW75).
 * - Opname yang ditinjau pembuatnya sendiri tidak diuji: dilaporkan sebagai
 *   butir backend 205 (referensi/laporan-untuk-backend.md).
 *
 * Stok fixture "E2E Peran PW76 Stok" bergerak net nol di setiap test dan
 * dipulihkan Owner sebelum dan sesudahnya. Izin cuti tidak dapat dihapus,
 * sehingga satu catatan ditolak menumpuk per run.
 */

const O = "/dashboard/outlet";
const G = "/dashboard/gudang";
const R = {
  pengajuanOutlet: `${O}/inventaris/pengajuanStok`,
  buatPengajuan: `${O}/inventaris/pengajuanStok/buatPengajuan`,
  penerimaanOutlet: `${O}/inventaris/penerimaanBarang`,
  pengirimanOutlet: `${O}/inventaris/pengirimanBarang`,
  opnameOutlet: `${O}/inventaris/stockOpname`,
  pengajuanGudang: `${G}/pengajuanStok`,
  transferGudang: `${G}/transferStok`,
  penerimaanGudang: `${G}/penerimaanStok`,
  opnameGudang: `${G}/stockOpname`,
  mesinKasir: `${O}/keuangan/mesinKasir`,
  laporanKasir: `${O}/keuangan/laporanTutupKasir`,
  profil: "/dashboard/profil",
} as const;

const singkat = (url: string) => url.replace(O, "O").replace(G, "G");

export const AWALAN = "E2E Peran PW76";
const NAMA_FIXTURE = `${AWALAN} Stok`;
const STOK_FIXTURE = 10;
const NAMA_MESIN = `${AWALAN} Mesin`;

/** Perangkat aplikasi Kasir: pertama (trusted, dipakai PW67) dan kedua (menunggu izin). */
const HP_KASIR = { installationId: "E2E-PERAN-KASIR-DEVICE-001", nama: "E2E HP Peran Kasir" } as const;
export const HP_KASIR_BARU = { installationId: "E2E-PERAN-KASIR-DEVICE-002", nama: "E2E HP Baru Peran Kasir" } as const;

type Mentah = { id?: string; _id?: string };
const idDari = (x: Mentah | null | undefined) => String(x?.id ?? x?._id ?? "");
const jsonData = async <T>(r: Response) => ((await r.json()) as { data: T }).data;

interface Data {
  outlet: { id: string; nama: string };
  gudang: { id: string; nama: string };
  bahanId: string;
}

type Pengajuan = Mentah & { status: string; nomorPengajuan: string; catatan?: string; transferStokID?: string | null };
type Transfer = Mentah & { status: string };
type Opname = Mentah & { status: string; nomorOpname?: string; catatan?: string; items: { namaSnapshot: string; qtySystemSnapshot: number; qtyPhysical: number | null }[] };

// --- Perpindahan pengguna ---

/**
 * Konteks satu alur: pencatat, dan token Owner terbaru. Setiap perpindahan
 * login ulang sebagai Owner (cookie dibuang, pola RG4a), menyiapkan pengguna
 * uji template dengan lokasi kerja yang diminta, lalu masuk sebagai dia.
 * Token Owner lama tidak dipakai lagi sesudah Owner login ulang.
 */
export class Lintas {
  owner: Auth = () => "";
  readonly diubahLokasi = new Set<IdTemplate>();
  constructor(
    readonly page: Page,
    readonly c: Catatan,
  ) {}

  async sebagai(id: IdTemplate, lokasi?: LokasiUji): Promise<PeranTemplate> {
    const peran = lokasi === undefined ? peranTemplate(id) : peranTemplate(id, lokasi);
    if (lokasi !== undefined) this.diubahLokasi.add(id);
    await masukUlang(this.page);
    const { owner } = await masukPeran(this.page, peran);
    this.owner = owner;
    return peran;
  }

  /** Kembali sebagai Owner; token Owner baru untuk pembersihan. */
  async keOwner(): Promise<Auth> {
    await masukUlang(this.page);
    this.owner = await bukaDenganAuth(this.page, "/dashboard");
    return this.owner;
  }

  /** Lokasi kerja yang divariasikan dipulihkan ke bawaan PW64 (siapkanPeranDanPengguna memastikannya). */
  async pulihkanLokasi() {
    for (const id of this.diubahLokasi) {
      await masukUlang(this.page);
      await masukPeran(this.page, peranTemplate(id));
    }
    this.diubahLokasi.clear();
  }
}

// --- Lonceng ---

/** Teks kartu pemberitahuan berjudul itu di panel lonceng laman ini, atau null bila tidak ada. */
async function kartuLonceng(page: Page, judul: string): Promise<string | null> {
  await page.getByRole("button", { name: /^Pemberitahuan/ }).click();
  const panel = page.getByRole("dialog", { name: "Pemberitahuan" });
  await expect(panel).toBeVisible();
  await page.waitForLoadState("networkidle");
  const kartu = panel.getByRole("article", { name: judul });
  const teks = (await kartu.count()) > 0 ? await kartu.first().innerText() : null;
  return teks;
}

async function tutupLonceng(page: Page) {
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Pemberitahuan" })).toBeHidden();
}

/** Memeriksa satu kartu lonceng di sebuah laman: harus ada (berisi teks) atau tidak ada. */
async function cekLonceng(
  l: Lintas,
  peran: PeranTemplate,
  url: string,
  judul: string,
  harapan: { ada: boolean; memuat?: string[]; tanpa?: string[] },
) {
  const { page, c } = l;
  await page.goto(url);
  await page.waitForLoadState("networkidle");
  const teks = await kartuLonceng(page, judul);
  const memuat = harapan.memuat ?? [];
  const tanpa = harapan.tanpa ?? [];
  const cocok = harapan.ada
    ? teks !== null && memuat.every((m) => teks.includes(m))
    : teks === null || tanpa.every((t) => !teks.includes(t));
  const foto = await c.foto(`lonceng ${peran.id} ${judul}`);
  await tutupLonceng(page);
  const isiHarapan = harapan.ada
    ? `kartu "${judul}" tampil${memuat.length ? " memuat " + memuat.join(", ") : ""}`
    : `kartu "${judul}" tidak tampil${tanpa.length ? " atau tanpa " + tanpa.join(", ") : ""}`;
  c.cek(`lonceng ${singkat(url)}`, `lonceng ${peran.nama}`, isiHarapan, teks === null ? "tidak tampil" : teks.replace(/\s+/g, " ").slice(0, 200), cocok, foto);
}

// --- Data stok: fixture dan pembersihan Owner ---

interface Inv {
  id: string;
  stok: number;
}

async function bacaInv(page: Page, owner: Auth, lokasiId: string): Promise<Inv | null> {
  const r = await api<(Mentah & { item?: { nama?: string }; stok: number })[]>(
    page,
    owner,
    "GET",
    `/inventory?page=1&limit=20&locationID=${lokasiId}&cari=${encodeURIComponent(NAMA_FIXTURE)}`,
  );
  expect(r.status, `baca inventory ${NAMA_FIXTURE}: ${r.pesan}`).toBe(200);
  const x = (r.data ?? []).find((i) => i.item?.nama === NAMA_FIXTURE);
  return x ? { id: idDari(x), stok: x.stok } : null;
}

const stokDi = async (page: Page, owner: Auth, lokasiId: string) => (await bacaInv(page, owner, lokasiId))?.stok;

async function bahanFixture(page: Page, owner: Auth) {
  const r = await api<(Mentah & { namaBahan: string })[]>(page, owner, "GET", "/bahanbaku");
  expect(r.status, "baca bahan baku: " + r.pesan).toBe(200);
  return idDari((r.data ?? []).find((b) => b.namaBahan === NAMA_FIXTURE));
}

/** Fixture tetap: bahan bersatuan pcs, stok 10 di outlet dan di gudang. */
async function pastikanFixture(page: Page, owner: Auth, d: Omit<Data, "bahanId">) {
  let bahanId = await bahanFixture(page, owner);
  if (!bahanId) {
    const r = await api(page, owner, "POST", "/bahanbaku", { namaBahan: NAMA_FIXTURE, satuan: "pcs", stok: STOK_FIXTURE, stokMinimum: 0, locationID: d.outlet.id });
    expect(r.status, `buat bahan ${NAMA_FIXTURE}: ${r.pesan}`).toBe(201);
    bahanId = await bahanFixture(page, owner);
  }
  if (!(await bacaInv(page, owner, d.gudang.id))) {
    const r = await api(page, owner, "POST", "/inventory", { bahanBakuID: bahanId, locationID: d.gudang.id, stok: STOK_FIXTURE, stokMinimum: 0 });
    expect(r.status, "masukkan fixture PW76 ke gudang: " + r.pesan).toBe(201);
  }
  for (const [lokasi, label] of [[d.gudang.id, "gudang"], [d.outlet.id, "outlet"]] as const) {
    const inv = await bacaInv(page, owner, lokasi);
    expect(inv, `inventory fixture PW76 di ${label}`).toBeTruthy();
    if (inv && inv.stok !== STOK_FIXTURE) {
      const r = await api(page, owner, "POST", `/inventory/${inv.id}/opname`, { fisikAktual: STOK_FIXTURE, catatan: `E2E pemulihan fixture PW76 ${label}` });
      expect(r.status, `pulihkan stok fixture ${label}: ${r.pesan}`).toBe(200);
    }
  }
  return bahanId;
}

const bacaPengajuan = async (page: Page, owner: Auth, id: string) => (await api<Pengajuan>(page, owner, "GET", "/pengajuanstok/" + id)).data;
const bacaTransfer = async (page: Page, owner: Auth, id: string) => (await api<Transfer>(page, owner, "GET", "/transferstok/" + id)).data;
const bacaOpname = async (page: Page, owner: Auth, id: string) => (await api<Opname>(page, owner, "GET", "/stockopname/" + id)).data;

/** Owner menuntaskan surat jalan sebuah pengajuan disetujui: buat, kirim, terima. */
async function tuntaskanOwner(page: Page, owner: Auth, idPengajuan: string, label: string) {
  const buat = await api<Mentah>(page, owner, "POST", "/transferstok", { pengajuanStokID: idPengajuan, tanggalKirim: new Date().toISOString() });
  expect(buat.status, `Owner membuat surat jalan ${label}: ${buat.pesan}`).toBe(201);
  const id = idDari(buat.data);
  const kirim = await api(page, owner, "PATCH", `/transferstok/${id}/kirim`, {});
  expect(kirim.status, `Owner mengirim surat jalan ${label}: ${kirim.pesan}`).toBe(200);
  const terima = await api(page, owner, "PATCH", `/transferstok/${id}/terima`, {});
  expect(terima.status, `Owner menerima surat jalan ${label}: ${terima.pesan}`).toBe(200);
}

/** Sisa run sebelumnya: dokumen berawalan PW76 diselesaikan atau ditutup, lalu fixture dipulihkan. */
async function bersihkanStok(page: Page, owner: Auth) {
  for (const tipe of ["Outlet", "Gudang"]) {
    const opname = (await api<Opname[]>(page, owner, "GET", `/stockopname?page=1&limit=50&tipeLokasi=${tipe}`)).data ?? [];
    for (const o of opname.filter((x) => ["DRAFT", "SUBMITTED", "REJECTED"].includes(x.status) && x.catatan?.startsWith(AWALAN))) {
      const r = await api(page, owner, "PATCH", `/stockopname/${idDari(o)}/cancel`, {});
      expect.soft(r.status, `batalkan opname sisa ${idDari(o)}: ${r.pesan}`).toBe(200);
    }
  }
  const pengajuan = (await api<Pengajuan[]>(page, owner, "GET", "/pengajuanstok?page=1&limit=50")).data ?? [];
  for (const p of pengajuan.filter((x) => x.catatan?.startsWith(AWALAN))) {
    const id = idDari(p);
    if (p.transferStokID) {
      const sj = await bacaTransfer(page, owner, String(p.transferStokID));
      if (sj?.status === "PENDING") {
        const r = await api(page, owner, "PATCH", `/transferstok/${p.transferStokID}/batal`, {});
        expect.soft(r.status, `batalkan surat jalan sisa ${p.transferStokID}: ${r.pesan}`).toBe(200);
      } else if (sj?.status === "DIKIRIM") {
        const r = await api(page, owner, "PATCH", `/transferstok/${p.transferStokID}/terima`, {});
        expect.soft(r.status, `terima surat jalan sisa ${p.transferStokID}: ${r.pesan}`).toBe(200);
      }
      continue;
    }
    if (p.status === "DRAFT") {
      const r = await api(page, owner, "PATCH", `/pengajuanstok/${id}/submit`, {});
      expect.soft(r.status, `ajukan pengajuan sisa ${id}: ${r.pesan}`).toBe(200);
    }
    if (p.status === "DRAFT" || p.status === "SUBMITTED") {
      const r = await api(page, owner, "PATCH", `/pengajuanstok/${id}/reject`, { alasan: `${AWALAN} bersih-bersih` });
      expect.soft(r.status, `tolak pengajuan sisa ${id}: ${r.pesan}`).toBe(200);
    }
    if (p.status === "APPROVED") await tuntaskanOwner(page, owner, id, `sisa ${p.nomorPengajuan}`);
  }
}

async function siapkanStok(page: Page, owner: Auth): Promise<Data> {
  const lokasi = await api<(Mentah & { tipe: string; nama: string })[]>(page, owner, "GET", "/location");
  expect(lokasi.status, "baca lokasi: " + lokasi.pesan).toBe(200);
  const o = (lokasi.data ?? []).find((l) => l.tipe === "Outlet");
  const g = (lokasi.data ?? []).find((l) => l.tipe === "Gudang");
  expect(o && g, "toko uji punya outlet dan gudang").toBeTruthy();
  const dasar = { outlet: { id: idDari(o), nama: String(o?.nama) }, gudang: { id: idDari(g), nama: String(g?.nama) } };
  await bersihkanStok(page, owner);
  return { ...dasar, bahanId: await pastikanFixture(page, owner, dasar) };
}

/** Pembersihan akhir alur stok sebagai Owner, termasuk lokasi kerja yang divariasikan. */
async function tutupAlurStok(l: Lintas, d: Data | undefined) {
  await l.pulihkanLokasi();
  const owner = await l.keOwner();
  await bersihkanStok(l.page, owner);
  if (d) await pastikanFixture(l.page, owner, d);
}

// --- Langkah UI pengajuan dan surat jalan ---

const patchAksi = (jalur: string, aksi: string) => (r: Response) =>
  r.request().method() === "PATCH" && new RegExp(`/api/${jalur}/[a-f0-9]{24}/${aksi}(\\?|$)`, "i").test(r.url());

async function bukaRincian(page: Page, url: string, id: string) {
  await page.goto(`${url}/${id}`, { waitUntil: "commit" });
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

/** Pengajuan dari ruang outlet lewat UI: Draft berjumlah 1, lalu Ajukan ke Gudang. */
async function ajukanDariOutlet(l: Lintas, peran: PeranTemplate, d: Data, jenis: "minta" | "kembali", label: string): Promise<Pengajuan | undefined> {
  const { page, c } = l;
  await page.goto(R.buatPengajuan);
  // Pilihan lokasi baru terisi sesudah daftar lokasi termuat; pilihBila memeriksa seketika.
  await expect(page.getByRole("button", { name: /kembalikan ke gudang/i })).toBeVisible({ timeout: 20_000 });
  await page.waitForLoadState("networkidle");
  if (jenis === "kembali") await page.getByRole("button", { name: /kembalikan ke gudang/i }).click();
  await pilihBila(page, "Pilih Outlet Anda...", d.outlet.nama);
  await pilihBila(page, "Pilih Gudang...", d.gudang.nama);
  if ((await page.getByText("Pilih...", { exact: true }).count()) === 0) await page.getByRole("button", { name: /tambah baris/i }).click();
  await page.getByText("Pilih...", { exact: true }).first().click();
  await page.getByRole("option", { name: NAMA_FIXTURE, exact: true }).click();
  await page.locator("#pengajuan-jumlah-0").fill("1");
  await page.locator("#pengajuan-catatan").fill(`${AWALAN} ${label} ${unik()}`);
  const tBuat = tunggu(page, "POST", /\/api\/pengajuanstok$/i);
  await page.getByRole("button", { name: "Simpan sebagai Draft" }).click();
  let r = await tBuat;
  const id = r.status() < 300 ? idDari(await jsonData<Mentah>(r)) : "";
  const kirim = (r.request().postDataJSON() ?? {}) as { dariLocationID?: string; keLocationID?: string };
  const [dari, ke] = jenis === "minta" ? [d.gudang.id, d.outlet.id] : [d.outlet.id, d.gudang.id];
  await c.cekRespons(singkat(R.buatPengajuan), `${peran.nama} membuat ${label}`, `POST 201, Draft ${jenis === "minta" ? "gudang ke outlet" : "outlet ke gudang"}`, r, {
    cocok: Boolean(id) && kirim.dariLocationID === dari && kirim.keLocationID === ke,
    teks: `dari ${kirim.dariLocationID === d.gudang.id ? "gudang" : "outlet"} ke ${kirim.keLocationID === d.gudang.id ? "gudang" : "outlet"}`,
  });
  if (!id) return undefined;
  await page.waitForURL(/\/pengajuanStok$/);
  await bukaRincian(page, R.pengajuanOutlet, id);
  await page.getByRole("button", { name: "Ajukan ke Gudang" }).click();
  const tAjukan = page.waitForResponse(patchAksi("pengajuanstok", "submit"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Ya, Ajukan Sekarang" }).click();
  r = await tAjukan;
  const p = await bacaPengajuan(page, l.owner, id);
  await c.cekRespons(singkat(R.pengajuanOutlet) + "/[id]", `${peran.nama} mengajukan ${label}`, "PATCH 200, status SUBMITTED", r, { cocok: p?.status === "SUBMITTED", teks: `status ${p?.status}` });
  return p ? { ...p, id } : undefined;
}

/** Tombol keputusan di rincian pengajuan gudang, di 1280 dan 390 px. */
async function cekTombolKeputusan(l: Lintas, peran: PeranTemplate, p: Pengajuan, kembali: boolean, setujui: boolean, keterangan: string | null) {
  const { page, c } = l;
  const kata = kembali ? "Pengembalian" : "Permintaan";
  await tombolPerLebar(page, c, "G/pengajuanStok/[id]", `${peran.nama} meninjau ${p.nomorPengajuan}`, { [`Setujui ${kata}`]: setujui, [`Tolak ${kata}`]: true }, async () => {
    await expect(page.getByText(p.nomorPengajuan).first()).toBeVisible({ timeout: 20_000 });
  });
  if (keterangan !== null) {
    const tampil = await page.getByText(keterangan, { exact: true }).isVisible();
    c.cek("G/pengajuanStok/[id]", `keterangan bagi ${peran.nama}`, keterangan, tampil ? "tampil" : "tidak tampil", tampil, await c.foto(`keterangan ${p.nomorPengajuan}`));
  }
}

async function setujuiDiGudang(l: Lintas, peran: PeranTemplate, p: Pengajuan, kembali: boolean) {
  const { page, c } = l;
  await page.getByRole("button", { name: kembali ? "Setujui Pengembalian" : "Setujui Permintaan" }).click();
  const t = page.waitForResponse(patchAksi("pengajuanstok", "approve"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Ya, Setujui Sekarang" }).click();
  const r = await t;
  const baca = await bacaPengajuan(page, l.owner, idDari(p));
  await c.cekRespons("G/pengajuanStok/[id]", `${peran.nama} menyetujui ${p.nomorPengajuan}`, "PATCH 200, status APPROVED", r, { cocok: baca?.status === "APPROVED", teks: `status ${baca?.status}` });
}

async function tolakDiGudang(l: Lintas, peran: PeranTemplate, p: Pengajuan) {
  const { page, c } = l;
  await page.getByRole("button", { name: "Tolak Permintaan" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByPlaceholder("Ketik alasan penolakan di sini...").fill(`${AWALAN} tolak`);
  const t = page.waitForResponse(patchAksi("pengajuanstok", "reject"));
  await dialog.getByRole("button", { name: "Tolak Permintaan" }).click();
  const r = await t;
  const baca = await bacaPengajuan(page, l.owner, idDari(p));
  await c.cekRespons("G/pengajuanStok/[id]", `${peran.nama} menolak ${p.nomorPengajuan}`, "PATCH 200, status REJECTED", r, { cocok: baca?.status === "REJECTED", teks: `status ${baca?.status}` });
}

/** Buat surat jalan dari rincian pengajuan disetujui, lalu kirim; stok asal berkurang 1. */
async function buatDanKirim(l: Lintas, peran: PeranTemplate, p: Pengajuan, rute: string, asal: { id: string; nama: string }) {
  const { page, c } = l;
  const tBuat = tunggu(page, "POST", /\/api\/transferstok$/i);
  await page.getByRole("button", { name: /buat surat jalan/i }).click();
  let r = await tBuat;
  const idSJ = r.status() < 300 ? idDari(await jsonData<Mentah>(r)) : "";
  await c.cekRespons(rute, `${peran.nama} membuat surat jalan ${p.nomorPengajuan}`, "POST 201, surat jalan PENDING", r, { cocok: Boolean(idSJ), teks: `surat jalan ${idSJ || "-"}` });
  if (!idSJ) return "";
  await expect(page.getByRole("button", { name: /kirim barang sekarang/i })).toBeVisible({ timeout: 20_000 });
  const awal = await stokDi(page, l.owner, asal.id);
  await page.getByRole("button", { name: /kirim barang sekarang/i }).click();
  const t = page.waitForResponse(patchAksi("transferstok", "kirim"));
  await page.getByRole("alertdialog").getByRole("button", { name: /ya, kirim sekarang/i }).click();
  r = await t;
  const sj = await bacaTransfer(page, l.owner, idSJ);
  const akhir = await stokDi(page, l.owner, asal.id);
  await c.cekRespons(rute, `${peran.nama} mengirim surat jalan ${p.nomorPengajuan}`, `PATCH 200, DIKIRIM, stok ${asal.nama} berkurang 1`, r, {
    cocok: sj?.status === "DIKIRIM" && akhir === (awal ?? 0) - 1,
    teks: `status ${sj?.status}, stok ${awal} menjadi ${akhir}`,
  });
  return idSJ;
}

/** Terima surat jalan DIKIRIM dari rincian penerimaan; stok tujuan bertambah 1. */
async function terima(l: Lintas, peran: PeranTemplate, url: string, idSJ: string, tujuan: { id: string; nama: string }) {
  const { page, c } = l;
  await page.goto(`${url}/${idSJ}`);
  const tombol = page.getByRole("button", { name: /konfirmasi terima barang/i });
  await expect(tombol).toBeVisible({ timeout: 20_000 });
  const awal = await stokDi(page, l.owner, tujuan.id);
  await tombol.click();
  const t = page.waitForResponse(patchAksi("transferstok", "terima"));
  await page.getByRole("alertdialog").getByRole("button", { name: /^ya,/i }).click();
  const r = await t;
  const sj = await bacaTransfer(page, l.owner, idSJ);
  const akhir = await stokDi(page, l.owner, tujuan.id);
  await c.cekRespons(singkat(url) + "/[id]", `${peran.nama} menerima di ${tujuan.nama}`, `PATCH 200, DITERIMA, stok ${tujuan.nama} bertambah 1`, r, {
    cocok: sj?.status === "DITERIMA" && akhir === (awal ?? 0) + 1,
    teks: `status ${sj?.status}, stok ${awal} menjadi ${akhir}`,
  });
}

// --- Alur 1: permintaan dan pengembalian lintas peran ---

/**
 * Supervisor (Outlet) mengajukan dua permintaan dan satu pengembalian.
 * Manajer (Gudang, lokasi lain) melihat lonceng, menyetujui permintaan
 * pertama, membuat dan mengirim surat jalannya, dan menyetujui pengembalian.
 * GM menolak permintaan kedua, menerima kiriman di outlet, membuat dan
 * mengirim surat jalan pengembalian dari outlet. Manajer menerima pengembalian
 * di gudang. Supervisor melihat lonceng hasil pengajuannya. Stok net nol.
 */
export async function alurPengajuan(page: Page, c: Catatan): Promise<void> {
  const l = new Lintas(page, c);
  let d: Data | undefined;
  try {
    d = await siapkanStok(page, await l.keOwner());

    const sup = await l.sebagai("supervisor", "Outlet");
    const p1 = await ajukanDariOutlet(l, sup, d, "minta", "permintaan disetujui");
    const p2 = await ajukanDariOutlet(l, sup, d, "minta", "permintaan ditolak");
    const k1 = await ajukanDariOutlet(l, sup, d, "kembali", "pengembalian");
    expect(p1 && p2 && k1, "ketiga pengajuan Supervisor tersimpan").toBeTruthy();
    if (!p1 || !p2 || !k1) return;
    await bukaRincian(page, R.pengajuanOutlet, idDari(p1));
    c.cek("O/inventaris/pengajuanStok/[id]", "Supervisor di rincian pengajuannya", "tanpa Setujui dan Tolak", String(await page.getByRole("button", { name: /^(setujui|tolak) /i }).count()), (await page.getByRole("button", { name: /^(setujui|tolak) /i }).count()) === 0);

    const man = await l.sebagai("manajer", "Gudang");
    await cekLonceng(l, man, R.pengajuanGudang, "Pengajuan stok menunggu persetujuan", { ada: true });
    await bukaRincian(page, R.pengajuanGudang, idDari(p1));
    await cekTombolKeputusan(l, man, p1, false, true, null);
    await setujuiDiGudang(l, man, p1, false);
    const sj1 = await buatDanKirim(l, man, p1, "G/pengajuanStok/[id]", d.gudang);
    await bukaRincian(page, R.pengajuanGudang, idDari(k1));
    await cekTombolKeputusan(l, man, k1, true, true, null);
    await setujuiDiGudang(l, man, k1, true);

    const gm = await l.sebagai("general-manajer");
    await bukaRincian(page, R.pengajuanGudang, idDari(p2));
    await cekTombolKeputusan(l, gm, p2, false, true, null);
    await tolakDiGudang(l, gm, p2);
    if (sj1) await terima(l, gm, R.penerimaanOutlet, sj1, d.outlet);
    await bukaRincian(page, R.pengajuanOutlet, idDari(k1));
    const sjK = await buatDanKirim(l, gm, k1, "O/inventaris/pengajuanStok/[id]", d.outlet);

    const man2 = await l.sebagai("manajer", "Gudang");
    if (sjK) {
      await cekLonceng(l, man2, R.penerimaanGudang, "Pengembalian dalam perjalanan ke gudang", { ada: true });
      await terima(l, man2, R.penerimaanGudang, sjK, d.gudang);
    }

    const sup2 = await l.sebagai("supervisor", "Outlet");
    await cekLonceng(l, sup2, R.pengajuanOutlet, "Pengajuan stok Anda sudah diputuskan", {
      ada: true,
      memuat: [`disetujui (${k1.nomorPengajuan}, ${p1.nomorPengajuan}`, `ditolak (${p2.nomorPengajuan}`],
    });
    const stokO = await stokDi(page, l.owner, d.outlet.id);
    const stokG = await stokDi(page, l.owner, d.gudang.id);
    c.cek("stok fixture", "sesudah permintaan dan pengembalian", `outlet ${STOK_FIXTURE}, gudang ${STOK_FIXTURE}`, `outlet ${stokO}, gudang ${stokG}`, stokO === STOK_FIXTURE && stokG === STOK_FIXTURE);
  } finally {
    await tutupAlurStok(l, d);
  }
}

// --- Alur 2: disetujui pengguna lokasi lain, dan pengaju sendiri ---

/**
 * Supervisor (Gudang) mengajukan permintaan dari gudangnya lewat API, seperti
 * aplikasi (pengaju gudang tidak punya form di web). Manajer (Gudang) rekan
 * selokasi: keterangan tanpa Setujui, dan approve langsung dijawab 403 (P66).
 * GM (lintas outlet) menyetujuinya. Manajer (tanpa lokasi kerja) mengajukan
 * pengembalian dari outlet; di rincian gudang Setujui diganti keterangan
 * pengaju sendiri (P20), dan GM menyetujuinya. Owner menuntaskan kedua surat
 * jalan (stok net nol).
 */
export async function alurLokasiLain(page: Page, c: Catatan): Promise<void> {
  const l = new Lintas(page, c);
  let d: Data | undefined;
  try {
    d = await siapkanStok(page, await l.keOwner());

    const sup = await l.sebagai("supervisor", "Gudang");
    const authSup = await bukaDenganAuth(page, R.pengajuanGudang);
    const buat = await api<Mentah>(page, authSup, "POST", "/pengajuanstok", {
      dariLocationID: d.gudang.id,
      keLocationID: d.outlet.id,
      items: [{ bahanBakuID: d.bahanId, jumlah: 1, satuan: "pcs" }],
      catatan: `${AWALAN} lokasi lain ${unik()}`,
    });
    const idA = idDari(buat.data);
    const ajukan = idA ? await api(page, authSup, "PATCH", `/pengajuanstok/${idA}/submit`, {}) : { status: 0, pesan: "" };
    c.cek("API aplikasi", `${sup.nama} mengajukan dari gudang`, "POST 201 dan submit 200", `${buat.status} ${buat.pesan}; ${ajukan.status} ${ajukan.pesan}`, buat.status === 201 && ajukan.status === 200);
    if (!idA || ajukan.status !== 200) return;
    const pA = { ...(await bacaPengajuan(page, l.owner, idA)), id: idA } as Pengajuan;

    const man = await l.sebagai("manajer", "Gudang");
    let approve = 0;
    page.on("request", (r) => {
      if (r.method() === "PATCH" && /\/api\/pengajuanstok\/[^/]+\/approve(\?|$)/i.test(r.url())) approve += 1;
    });
    const tDetail = page.waitForResponse((r) => r.request().method() === "GET" && new RegExp(`/api/pengajuanstok/${idA}(\\?|$)`).test(r.url()));
    const authMan = await bukaDenganAuth(page, `${R.pengajuanGudang}/${idA}`);
    await tDetail;
    await cekTombolKeputusan(l, man, pA, false, false, PESAN_REKAN_SELOKASI);
    const tolak403 = await api(page, authMan, "PATCH", `/pengajuanstok/${idA}/approve`, {});
    c.cek("API", `${man.nama} menyetujui pengajuan rekan selokasi`, "403 (P66)", `${tolak403.status} ${tolak403.pesan}`, tolak403.status === 403);
    c.cek("G/pengajuanStok/[id]", `${man.nama} tanpa approve dari web`, "0 permintaan approve dari laman", String(approve), approve === 0);

    // Pengaju sendiri: Manajer tanpa lokasi kerja mengajukan pengembalian dari outlet.
    const manBebas = await l.sebagai("manajer");
    const k = await ajukanDariOutlet(l, manBebas, d, "kembali", "pengembalian pengaju sendiri");
    if (k) {
      await bukaRincian(page, R.pengajuanGudang, idDari(k));
      await cekTombolKeputusan(l, manBebas, k, true, false, PESAN_PENGAJU_SENDIRI);
    }

    const gm = await l.sebagai("general-manajer", "Outlet");
    await bukaRincian(page, R.pengajuanGudang, idA);
    await cekTombolKeputusan(l, gm, pA, false, true, null);
    await setujuiDiGudang(l, gm, pA, false);
    if (k) {
      await bukaRincian(page, R.pengajuanGudang, idDari(k));
      await cekTombolKeputusan(l, gm, k, true, true, null);
      await setujuiDiGudang(l, gm, k, true);
    }

    const owner = await l.keOwner();
    await tuntaskanOwner(page, owner, idA, "lokasi lain");
    if (k) await tuntaskanOwner(page, owner, idDari(k), "pengaju sendiri");
    const stokO = await stokDi(page, owner, d.outlet.id);
    const stokG = await stokDi(page, owner, d.gudang.id);
    c.cek("stok fixture", "sesudah kedua surat jalan dituntaskan", `outlet ${STOK_FIXTURE}, gudang ${STOK_FIXTURE}`, `outlet ${stokO}, gudang ${stokG}`, stokO === STOK_FIXTURE && stokG === STOK_FIXTURE);
  } finally {
    await tutupAlurStok(l, d);
  }
}

// --- Alur 3: opname dihitung satu peran, ditinjau peran lain ---

async function buatDanAjukanOpname(l: Lintas, peran: PeranTemplate, ruang: "outlet" | "gudang"): Promise<Opname | undefined> {
  const { page, c } = l;
  const daftar = ruang === "outlet" ? R.opnameOutlet : R.opnameGudang;
  await page.goto(daftar);
  await page.getByRole("button", { name: ruang === "outlet" ? "Buat Opname Baru" : "Buat Opname Gudang" }).click();
  await page.waitForURL("**" + daftar + "/buatStockOpname");
  const tombol = page.getByRole("button", { name: /buat draft & mulai opname/i });
  await expect(tombol).toBeEnabled({ timeout: 20_000 });
  await page.getByPlaceholder(/^Misal: Audit rutin/).fill(`${AWALAN} ${peran.id} ${ruang} ${unik()}`);
  const t = tunggu(page, "POST", /\/api\/stockopname$/i);
  await tombol.click();
  let r = await t;
  const id = r.status() < 300 ? idDari(await jsonData<Mentah>(r)) : "";
  await c.cekRespons(singkat(daftar) + "/buatStockOpname", `${peran.nama} membuat opname ${ruang}`, "POST 201, DRAFT", r, { cocok: Boolean(id), teks: `opname ${id || "-"}` });
  if (!id) return undefined;
  await page.waitForURL(new RegExp(`/stockOpname/${id}$`));
  await page.reload({ waitUntil: "commit" });
  const tDetail = page.waitForResponse((x) => x.request().method() === "GET" && new RegExp(`/api/stockopname/${id}(\\?|$)`).test(x.url()));
  const detail = await jsonData<Opname>(await tDetail);
  const baris = page.locator("table tbody tr");
  for (const [i, item] of detail.items.entries()) {
    await expect(baris.nth(i)).toContainText(item.namaSnapshot);
    await baris.nth(i).getByPlaceholder("0").fill(String(item.qtySystemSnapshot));
  }
  let tP = page.waitForResponse(patchAksi("stockopname", "items"));
  await page.getByRole("button", { name: "Simpan Angka Sementara" }).click();
  r = await tP;
  let baca = await bacaOpname(page, l.owner, id);
  const terisi = baca?.items.filter((x) => x.qtyPhysical === x.qtySystemSnapshot).length ?? 0;
  await c.cekRespons(singkat(daftar) + "/[id]", `${peran.nama} menyimpan hitungan`, `PATCH 200, ${detail.items.length} hitungan tersimpan`, r, {
    cocok: terisi === detail.items.length,
    teks: `${terisi} dari ${detail.items.length} sama dengan stok sistem`,
  });
  await page.getByRole("button", { name: "Ajukan Pengajuan Opname" }).click();
  tP = page.waitForResponse(patchAksi("stockopname", "submit"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Ya, Kirim Pengajuan" }).click();
  r = await tP;
  baca = await bacaOpname(page, l.owner, id);
  await c.cekRespons(singkat(daftar) + "/[id]", `${peran.nama} mengajukan opname ${ruang}`, "PATCH 200, SUBMITTED", r, { cocok: baca?.status === "SUBMITTED", teks: `status ${baca?.status}` });
  // Penghitung tidak memegang review-stock-opname: tanpa tombol peninjau.
  if (!peran.izinDaftar.includes("review-stock-opname")) {
    await tombolPerLebar(page, c, singkat(daftar) + "/[id]", `${peran.nama} sesudah mengajukan`, { "Setujui & Sesuaikan Stok": false, "Tolak (Revisi)": false }, async () => {
      await expect(page.getByRole("heading", { name: "Daftar Item & Hasil Perhitungan" })).toBeVisible({ timeout: 20_000 });
    });
  }
  return baca ? { ...baca, id } : undefined;
}

async function tinjauOpname(l: Lintas, peran: PeranTemplate, o: Opname, ruang: "outlet" | "gudang", aksi: "setujui" | "tolak") {
  const { page, c } = l;
  const url = `${ruang === "outlet" ? R.opnameOutlet : R.opnameGudang}/${idDari(o)}`;
  await page.goto(url);
  await tombolPerLebar(page, c, singkat(url).replace(idDari(o), "[id]"), `${peran.nama} meninjau ${o.nomorOpname}`, { "Setujui & Sesuaikan Stok": true, "Tolak (Revisi)": true }, async () => {
    await expect(page.getByRole("heading", { name: "Daftar Item & Hasil Perhitungan" })).toBeVisible({ timeout: 20_000 });
  });
  const rute = singkat(url).replace(idDari(o), "[id]");
  if (aksi === "tolak") {
    await page.getByRole("button", { name: "Tolak (Revisi)" }).click();
    const dialog = page.getByRole("alertdialog");
    await dialog.getByPlaceholder("Misal: Harap hitung ulang bagian rak belakang.").fill(`${AWALAN} hitung ulang`);
    const t = page.waitForResponse(patchAksi("stockopname", "reject"));
    await dialog.getByRole("button", { name: "Tolak Pengajuan" }).click();
    const r = await t;
    const baca = await bacaOpname(page, l.owner, idDari(o));
    await c.cekRespons(rute, `${peran.nama} menolak ${o.nomorOpname}`, "PATCH 200, REJECTED", r, { cocok: baca?.status === "REJECTED", teks: `status ${baca?.status}` });
    return;
  }
  await page.getByRole("button", { name: "Setujui & Sesuaikan Stok" }).click();
  const t = page.waitForResponse(patchAksi("stockopname", "approve"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Eksekusi Penyesuaian Stok" }).click();
  const r = await t;
  const baca = await bacaOpname(page, l.owner, idDari(o));
  await c.cekRespons(rute, `${peran.nama} menyetujui ${o.nomorOpname}`, "PATCH 200, APPROVED", r, { cocok: baca?.status === "APPROVED", teks: `status ${baca?.status}` });
}

/**
 * Staff (Outlet) menghitung dan mengajukan opname outlet; Supervisor
 * mengajukan opname gudang. Manajer melihat kedua kartu lonceng, menolak
 * opname Staff dan menyetujui opname Supervisor. Staff melihat catatan
 * penolakan, lalu mengajukan ulang; GM menyetujuinya, dan Staff membuka
 * rincian adjustment hasilnya. Hitungan sama dengan stok sistem, sehingga stok
 * tidak berubah.
 */
export async function alurOpname(page: Page, c: Catatan): Promise<void> {
  const l = new Lintas(page, c);
  let d: Data | undefined;
  try {
    d = await siapkanStok(page, await l.keOwner());

    const staff = await l.sebagai("staff");
    const oOutlet = await buatDanAjukanOpname(l, staff, "outlet");
    const sup = await l.sebagai("supervisor");
    const oGudang = await buatDanAjukanOpname(l, sup, "gudang");
    expect(oOutlet && oGudang, "kedua opname diajukan").toBeTruthy();
    if (!oOutlet || !oGudang) return;

    const man = await l.sebagai("manajer");
    await cekLonceng(l, man, R.opnameOutlet, "Stock opname outlet menunggu ditinjau", { ada: true });
    await cekLonceng(l, man, R.opnameGudang, "Stock opname gudang menunggu ditinjau", { ada: true });
    await tinjauOpname(l, man, oOutlet, "outlet", "tolak");
    await tinjauOpname(l, man, oGudang, "gudang", "setujui");

    const staff2 = await l.sebagai("staff");
    await page.goto(`${R.opnameOutlet}/${idDari(oOutlet)}`);
    const catatan = page.getByText(`${AWALAN} hitung ulang`);
    await expect(page.getByRole("button", { name: "Ajukan Pengajuan Opname" })).toBeVisible({ timeout: 20_000 });
    c.cek("O/inventaris/stockOpname/[id]", `${staff2.nama} melihat opname ditolak`, "catatan penolakan Manajer tampil, Ajukan ulang tersedia", (await catatan.isVisible()) ? "tampil" : "tidak tampil", await catatan.isVisible(), await c.foto("opname ditolak staff"));
    await page.getByRole("button", { name: "Ajukan Pengajuan Opname" }).click();
    const tP = page.waitForResponse(patchAksi("stockopname", "submit"));
    await page.getByRole("alertdialog").getByRole("button", { name: "Ya, Kirim Pengajuan" }).click();
    const r = await tP;
    const ulang = await bacaOpname(page, l.owner, idDari(oOutlet));
    await c.cekRespons("O/inventaris/stockOpname/[id]", `${staff2.nama} mengajukan ulang`, "PATCH 200, SUBMITTED", r, { cocok: ulang?.status === "SUBMITTED", teks: `status ${ulang?.status}` });

    const gm = await l.sebagai("general-manajer");
    const stokAwal = await stokDi(page, l.owner, d.outlet.id);
    await tinjauOpname(l, gm, oOutlet, "outlet", "setujui");
    const stokAkhir = await stokDi(page, l.owner, d.outlet.id);
    c.cek("stok fixture", "sesudah opname outlet disetujui", `tetap ${stokAwal}`, String(stokAkhir), stokAkhir === stokAwal);

    const staff3 = await l.sebagai("staff");
    await page.goto(`${R.opnameOutlet}/${idDari(oOutlet)}`);
    const jurnal = page.getByRole("button", { name: "Lihat Jurnal Penyesuaian" }).or(page.getByRole("link", { name: "Lihat Jurnal Penyesuaian" })).first();
    await expect(jurnal).toBeVisible({ timeout: 20_000 });
    await jurnal.click();
    await page.waitForURL(/\/stockAdjustment\/[a-f0-9]{24}$/);
    const sumber = page.getByText(/sumber dokumen:/i);
    await expect(sumber).toBeVisible({ timeout: 20_000 });
    const teks = await sumber.innerText();
    c.cek("O/inventaris/stockAdjustment/[id]", `${staff3.nama} membuka adjustment hasil persetujuan GM`, `sumber dokumen ${oOutlet.nomorOpname}`, teks.slice(0, 120), Boolean(oOutlet.nomorOpname) && teks.includes(oOutlet.nomorOpname ?? "-"), await c.foto("adjustment staff"));
  } finally {
    await tutupAlurStok(l, d);
  }
}

// --- Alur 4: izin cuti ---

/**
 * Staff mengajukan izin lewat API aplikasi (POST /izincuti/pengguna, tanggal
 * jauh ke depan). Lonceng "Izin dan cuti menunggu persetujuan" tampil bagi
 * Manajer dan GM (read-izin-cuti) dan tidak bagi Supervisor. Manajer
 * menolaknya lewat API seperti aplikasi; kartunya tidak lagi menyebut Staff.
 */
export async function alurIzinCuti(page: Page, c: Catatan): Promise<void> {
  const l = new Lintas(page, c);
  const judul = "Izin dan cuti menunggu persetujuan";
  let id = "";
  try {
    const staff = await l.sebagai("staff");
    const authStaff = await bukaDenganAuth(page, R.profil);
    const mulai = new Date();
    mulai.setDate(mulai.getDate() + 90 + (Date.now() % 30));
    const tgl = mulai.toISOString().slice(0, 10);
    const buat = await api<Mentah & { status?: string }>(page, authStaff, "POST", "/izincuti/pengguna", {
      tanggalMulai: tgl,
      tanggalSelesai: tgl,
      tipe: "izin",
      keterangan: `${AWALAN} izin ${unik()}`,
    });
    id = idDari(buat.data);
    c.cek("API aplikasi", `${staff.nama} mengajukan izin`, "POST /izincuti/pengguna 201, diajukan", `${buat.status} ${buat.pesan}; status ${buat.data?.status}`, buat.status === 201 && Boolean(id));
    if (!id) return;

    const sup = await l.sebagai("supervisor");
    await cekLonceng(l, sup, R.profil, judul, { ada: false, tanpa: [staff.nama] });
    const gm = await l.sebagai("general-manajer");
    await cekLonceng(l, gm, R.profil, judul, { ada: true, memuat: [staff.nama] });
    const man = await l.sebagai("manajer");
    await cekLonceng(l, man, R.profil, judul, { ada: true, memuat: [staff.nama] });

    const authMan = await bukaDenganAuth(page, R.profil);
    const putus = await api<{ status?: string }>(page, authMan, "PUT", "/izincuti/" + id, { status: "ditolak", catatan: `${AWALAN} ditolak` });
    c.cek("API aplikasi", `${man.nama} menolak izin`, "PUT 200, status ditolak", `${putus.status} ${putus.pesan}; status ${putus.data?.status}`, putus.status === 200 && putus.data?.status === "ditolak");
    await cekLonceng(l, man, R.profil, judul, { ada: false, tanpa: [staff.nama] });
  } finally {
    const owner = await l.keOwner();
    if (id) {
      const baca = await api<{ status?: string }>(page, owner, "GET", "/izincuti/" + id);
      if (baca.data?.status === "diajukan") {
        const r = await api(page, owner, "PUT", "/izincuti/" + id, { status: "ditolak", catatan: `${AWALAN} bersih-bersih` });
        expect.soft(r.status, "tolak izin sisa: " + r.pesan).toBe(200);
      }
    }
  }
}

// --- Alur 5: perangkat menunggu izin dan mesin kasir ---

export async function idPengguna(page: Page, owner: Auth, nama: string) {
  const r = await api<(Mentah & { nama: string })[]>(page, owner, "GET", "/pengguna");
  return idDari((r.data ?? []).find((p) => p.nama === nama));
}

export async function aksesAplikasi(page: Page, owner: Auth, id: string, aktif: boolean) {
  const r = await api(page, owner, "PUT", "/pengguna/" + id, { aksesType: aktif ? ["web", "app"] : ["web"] });
  expect.soft(r.status, `akses ${aktif ? "aplikasi dibuka" : "kembali web saja"}: ${r.pesan}`).toBe(200);
}

/** Login aplikasi mentah: mengembalikan status dan kode, tanpa memaksa sukses. */
export async function loginAplikasiMentah(pengguna: { nama: string; pin: string }, perangkat: { installationId: string; nama: string }) {
  const ctx = await request.newContext({ baseURL: BASIS });
  try {
    const akun = await ctx.post("/api/akun/auth/login", { data: AKUN_UJI });
    const isiAkun = await akun.json().catch(() => ({}));
    const masuk = await ctx.post("/api/pengguna/pin-login", {
      data: { ...pengguna, loginType: "app", installationId: perangkat.installationId, deviceName: perangkat.nama },
      headers: { Authorization: "Bearer " + isiAkun.accessToken },
    });
    const isi = await masuk.json().catch(() => ({}));
    return { status: masuk.status(), code: String(isi.code ?? isi.data?.code ?? ""), token: Boolean(isi.accessToken ?? isi.data?.accessToken), pesan: String(isi.message ?? "") };
  } finally {
    await ctx.dispose();
  }
}

/**
 * Kasir login aplikasi dari HP kedua: PENDING. Lonceng "Perangkat menunggu
 * izin" tampil bagi GM (update-pengguna) dan tidak bagi Manajer. GM
 * menyetujuinya lewat API seperti aplikasi; kartu hilang, dan Kasir dapat
 * masuk dari HP itu. Owner mencabut HP kedua agar run berikutnya sama.
 */
export async function alurPerangkat(page: Page, c: Catatan): Promise<void> {
  const l = new Lintas(page, c);
  const kasir = peranTemplate("kasir");
  const judul = "Perangkat menunggu izin";
  let idKasir = "";
  try {
    let owner = await l.keOwner();
    await masukPeran(page, kasir); // memastikan pengguna uji Kasir ada dan PIN-nya sesuai
    owner = await l.keOwner();
    idKasir = await idPengguna(page, owner, kasir.nama);
    expect(idKasir, "pengguna uji Kasir ada").toBeTruthy();
    await aksesAplikasi(page, owner, idKasir, true);
    const utama = await loginAplikasiMentah(kasir, HP_KASIR);
    c.cek("API aplikasi", `${kasir.nama} login dari HP utama`, "200 dengan token (trusted)", `${utama.status} ${utama.code || utama.pesan}`, utama.status === 200 && utama.token);
    const baru = await loginAplikasiMentah(kasir, HP_KASIR_BARU);
    c.cek("API aplikasi", `${kasir.nama} login dari HP kedua`, "DEVICE_PENDING_APPROVAL tanpa token", `${baru.status} ${baru.code || baru.pesan}`, baru.code === "DEVICE_PENDING_APPROVAL" && !baru.token);

    const man = await l.sebagai("manajer");
    await cekLonceng(l, man, R.profil, judul, { ada: false, tanpa: [kasir.nama] });
    const gm = await l.sebagai("general-manajer");
    await cekLonceng(l, gm, R.profil, judul, { ada: true, memuat: [kasir.nama] });
    const authGm = await bukaDenganAuth(page, R.profil);
    const setuju = await api(page, authGm, "POST", "/device/approve", { installationId: HP_KASIR_BARU.installationId, penggunaID: idKasir });
    c.cek("API aplikasi", `${gm.nama} menyetujui HP kedua Kasir`, "POST /device/approve 200", `${setuju.status} ${setuju.pesan}`, setuju.status === 200);
    await cekLonceng(l, gm, R.profil, judul, { ada: false, tanpa: [kasir.nama] });
    const lagi = await loginAplikasiMentah(kasir, HP_KASIR_BARU);
    c.cek("API aplikasi", `${kasir.nama} login lagi dari HP kedua`, "200 dengan token", `${lagi.status} ${lagi.code || lagi.pesan}`, lagi.status === 200 && lagi.token);
  } finally {
    const owner = await l.keOwner();
    if (idKasir) {
      const cabut = await api(page, owner, "POST", "/device/revoke", { installationId: HP_KASIR_BARU.installationId, penggunaID: idKasir });
      expect.soft([200, 400, 404], `cabut HP kedua Kasir: ${cabut.pesan}`).toContain(cabut.status);
      await aksesAplikasi(page, owner, idKasir, false);
    }
  }
}

async function lepasMesinUji(page: Page, owner: Auth) {
  for (const s of (await sesiBuka(page, owner)).filter((x) => x.installationId === HP_KASIR.installationId)) {
    const saldo = (await daftarAkun(page, owner)).find((a) => a.id === s.akunKasID)?.saldo ?? 0;
    const r = await api(page, owner, "POST", `/sesikasir/${s.id}/tutup`, { nominal: saldo });
    expect.soft(r.status, `tutup sesi sisa: ${r.pesan}`).toBe(200);
  }
  for (const m of (await daftarMesin(page, owner)).filter((x) => x.installationId === HP_KASIR.installationId)) {
    const r = await api(page, owner, "DELETE", "/sesikasir/perangkat/" + m.id);
    expect.soft(r.status, `lepas mesin sisa: ${r.pesan}`).toBe(200);
  }
}

/**
 * Manajer memasang HP Kasir sebagai mesin kasir di web. Kasir membuka kasir
 * dan menjual lewat aplikasi. Supervisor (read-sesi-kasir) melihat kasir buka
 * tanpa tombol kelola. Manajer menutup kasir dari web; penjualan Kasir
 * berikutnya ditolak KASIR_BELUM_DIBUKA, dan laporan periodenya terbaca.
 */
export async function alurMesinKasir(page: Page, c: Catatan): Promise<void> {
  const l = new Lintas(page, c);
  const kasir = peranTemplate("kasir");
  let idKasir = "";
  const penjualan: string[] = [];
  let app: Awaited<ReturnType<typeof sesiAplikasi>> | undefined;
  try {
    let owner = await l.keOwner();
    await masukPeran(page, kasir);
    owner = await l.keOwner();
    idKasir = await idPengguna(page, owner, kasir.nama);
    await aksesAplikasi(page, owner, idKasir, true);
    await lepasMesinUji(page, owner);
    const laci = await siapkanLaciUji(page, owner);
    const fx = await siapkanFixture(page, owner, 50);
    const pelanggan = (await api<(Mentah & { isBawaan?: boolean })[]>(page, owner, "GET", "/pelanggan")).data ?? [];
    app = await sesiAplikasi({ nama: kasir.nama, pin: kasir.pin }, HP_KASIR);

    const man = await l.sebagai("manajer");
    await page.goto(R.mesinKasir);
    await page.getByRole("button", { name: "Tambah mesin kasir" }).first().click();
    const tambah = page.getByRole("dialog", { name: "Tambah mesin kasir" });
    // Nama perangkat di DB bisa "Unknown Device" (login aplikasi pertama), sehingga radio dipilih lewat installationId.
    await tambah.locator(`input[type="radio"][value="${HP_KASIR.installationId}"]`).check();
    await tambah.getByLabel("Nama mesin kasir").fill(NAMA_MESIN);
    await tambah.getByRole("combobox", { name: "Laci uang" }).click();
    await page.getByRole("option", { name: new RegExp("^" + NAMA_LACI_UJI) }).click();
    let t = tunggu(page, "POST", /\/api\/sesikasir\/perangkat$/i);
    await tambah.getByRole("button", { name: "Simpan" }).click();
    let res = await t;
    const mesin = (await daftarMesin(page, l.owner)).find((m) => m.installationId === HP_KASIR.installationId);
    await c.cekRespons("O/keuangan/mesinKasir", `${man.nama} memasang HP Kasir sebagai mesin kasir`, "POST 200, terpasang ke laci uji", res, { cocok: mesin?.akunKasID === laci.id, teks: `laci ${mesin?.akunKasID}` });

    const body = {
      pelangganID: idDari(pelanggan.find((p) => p.isBawaan) ?? pelanggan[0]),
      jenisTransaksi: "INVOICE",
      jenisPenjualan: "dine-in",
      tanggalTransaksi: new Date().toISOString(),
      itemPenjualan: [{ produkID: fx.produkId, jumlah: 1 }],
      locationID: fx.outletId,
      keterangan: `${AWALAN} aplikasi Kasir`,
    };
    const saldo = (await daftarAkun(page, l.owner)).find((a) => a.id === laci.id)?.saldo ?? 0;
    let buka = await app.kirim<SesiKasirMentah>("POST", "/sesikasir/buka", { nominal: saldo });
    if (buka.status === 429) {
      await tungguBatasHitungan({});
      buka = await app.kirim<SesiKasirMentah>("POST", "/sesikasir/buka", { nominal: saldo });
    }
    c.cek("API aplikasi", `${kasir.nama} membuka kasir di mesin pasangan Manajer`, "POST /sesikasir/buka 201", `${buka.status} ${buka.pesan}`, buka.status === 201);
    if (buka.status !== 201) return;
    const idSesi = idDari(buka.data);
    const jual = await app.kirim<Mentah>("POST", "/penjualan", body);
    if (jual.status < 300) penjualan.push(idDari(jual.data));
    c.cek("API aplikasi", `${kasir.nama} menjual`, "POST /penjualan 201", `${jual.status} ${jual.pesan}`, jual.status === 201);

    const sup = await l.sebagai("supervisor");
    await page.goto(R.mesinKasir);
    const kartu = page.getByRole("article", { name: `Kasir buka: ${NAMA_MESIN}` });
    await expect(kartu).toBeVisible({ timeout: 20_000 });
    const lihat = {
      tutup: await kartu.getByRole("button", { name: "Tutup kasir dari web" }).isVisible(),
      tambah: await page.getByRole("button", { name: "Tambah mesin kasir" }).first().isVisible(),
    };
    c.cek("O/keuangan/mesinKasir", `${sup.nama} melihat kasir buka Kasir`, "kartu tampil, tanpa Tutup kasir dari web dan Tambah mesin kasir", JSON.stringify(lihat), !lihat.tutup && !lihat.tambah, await c.foto("mesin kasir supervisor"));
    await page.goto(`${R.mesinKasir}/${idSesi}`);
    await tombolPerLebar(page, c, "O/keuangan/mesinKasir/[id]", `${sup.nama} di rincian sesi Kasir`, { "Tutup kasir dari web": false, "Lihat laporan tutup kasir": true }, async () => {
      await expect(page.getByRole("link", { name: "Kembali ke Mesin Kasir" })).toBeVisible({ timeout: 20_000 });
    });

    const man2 = await l.sebagai("manajer");
    await page.goto(R.mesinKasir);
    const kartuMan = page.getByRole("article", { name: `Kasir buka: ${NAMA_MESIN}` });
    await kartuMan.getByRole("button", { name: "Tutup kasir dari web" }).click();
    const dialog = page.getByRole("dialog", { name: `Tutup kasir ${NAMA_MESIN}?` });
    const saldoTutup = (await daftarAkun(page, l.owner)).find((a) => a.id === laci.id)?.saldo ?? 0;
    await dialog.getByLabel("Uang yang dihitung di laci").fill(String(saldoTutup));
    t = tunggu(page, "POST", /\/api\/sesikasir\/[a-f0-9]{24}\/tutup$/i);
    await dialog.getByRole("button", { name: "Tutup kasir", exact: true }).click();
    res = await t;
    if (res.status() === 429) {
      await tungguBatasHitungan(res.headers());
      t = tunggu(page, "POST", /\/api\/sesikasir\/[a-f0-9]{24}\/tutup$/i);
      await dialog.getByRole("button", { name: "Tutup kasir", exact: true }).click();
      res = await t;
    }
    const tertutup = await detailSesi(page, l.owner, idSesi);
    await c.cekRespons("O/keuangan/mesinKasir", `${man2.nama} menutup kasir Kasir dari web`, "POST 200, sesi TUTUP dari web", res, { cocok: tertutup.status === "TUTUP" && tertutup.ditutupDari === "web", teks: `status ${tertutup.status}, ditutup dari ${tertutup.ditutupDari}` });

    const tolak = await app.kirim<Mentah>("POST", "/penjualan", body);
    if (tolak.status < 300) penjualan.push(idDari(tolak.data));
    c.cek("API aplikasi", `${kasir.nama} menjual sesudah kasir ditutup Manajer`, "403 KASIR_BELUM_DIBUKA", `${tolak.status} ${tolak.pesan}`, tolak.status === 403);

    const periodeID = tertutup.periodeKasirID;
    if (!periodeID) {
      c.cek("O/keuangan/laporanTutupKasir", "periode sesi Kasir", "sesi bergabung ke periode (B376)", "tanpa periode", false);
      return;
    }
    const periode = await api<{ status: string }>(page, l.owner, "GET", "/sesikasir/periode/" + periodeID);
    await page.goto(`${R.laporanKasir}/${periodeID}`);
    const struk = page.getByRole("article", { name: "Struk laporan tutup kasir" });
    const tutupPeriode = periode.data?.status === "TUTUP";
    if (tutupPeriode) await expect(struk).toBeVisible({ timeout: 20_000 });
    c.cek(
      "O/keuangan/laporanTutupKasir/[id]",
      `${man2.nama} membuka laporan periode sesi Kasir`,
      "struk laporan tampil (periode TUTUP)",
      tutupPeriode ? ((await struk.isVisible()) ? "struk tampil" : "struk tidak tampil") : `periode ${periode.data?.status} (mesin kasir lain masih buka)`,
      tutupPeriode && (await struk.isVisible()),
      await c.foto("laporan tutup kasir"),
    );
  } finally {
    await app?.tutup();
    const owner = await l.keOwner();
    for (const id of penjualan) await batalkanPenjualanUji(page, owner, id);
    await lepasMesinUji(page, owner);
    if (idKasir) await aksesAplikasi(page, owner, idKasir, false);
  }
}
