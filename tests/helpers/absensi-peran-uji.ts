import { expect, type Page } from "@playwright/test";
import { api, BASIS, bukaDenganAuth, type Auth } from "./transfer-uji";
import { masukUlang } from "./masuk-uji";
import { siapkanPeranDanPengguna } from "./terkunci-uji";
import { harapanTerbuka, masukPeran, peranTemplate, type PeranTemplate, type Rekaman } from "./peran-uji";
import { aturLebar, bukaLaman, Catatan } from "./skenario-peran-uji";

/*
 * Uji per peran absensi di web (PW81; dialog 9 Desember 2026,
 * referensi/peta-uji-peran.md, Skenario PW81). Web hanya memantau absensi:
 * panel Status Staf Dashboard outlet, widget Aktif Bekerja laman Pengguna
 * outlet dan gudang (GET /absensi/monitoring), dan Rekap Absensi
 * (GET /absensi/rekap). Data nyata dibuat setiap run lewat jalur aplikasi:
 * Owner (create-absensi) mengabsenkan masuk satu staf uji outlet dan satu
 * staf uji gudang dengan foto dan koordinat lokasinya, penonton memeriksa
 * keadaan sedang bekerja, lalu Owner mengabsenkan pulang dan penonton
 * memeriksa keadaan pulang dan rekap. Absensi tidak dapat dihapus, sehingga
 * setiap run menambah dua absensi permanen (referensi/utang-pengujian.md).
 *
 * Staf tersaring per lokasi (dialog PW81): staf outlet hanya di monitoring
 * dan rekap outlet, staf gudang hanya di monitoring gudang. Penonton
 * berlokasi kerja Outlet atau Gudang (Supervisor, Manajer) hanya membuka
 * ruang lokasinya (P67, harapanTerbuka); General Manajer memegang
 * akses-lintas-outlet sehingga lokasi kerjanya tidak membatasi.
 */

/** Pengguna uji yang dipakai ulang: staf outlet kelompok per peran dan staf gudang uji lokasi kerja. */
export const STAF_ABSEN = { outlet: "E2E Peran Staff", gudang: "E2E Lokasi Gudang" } as const;
type Ruang = keyof typeof STAF_ABSEN;

const R = {
  dashboard: "/dashboard/outlet",
  penggunaOutlet: "/dashboard/outlet/pengguna",
  penggunaGudang: "/dashboard/gudang/pengguna",
  rekap: "/dashboard/outlet/rekap-absensi",
};
const POLA_REKAP = /\/api\/absensi\/rekap\?/i;

type Mentah = { id?: string; _id?: string };
const idDari = (x: unknown) => String((x as Mentah | null)?.id ?? (x as Mentah | null)?._id ?? x ?? "");

interface Lokasi {
  id: string;
  lat: number;
  lng: number;
}
export interface DataAbsensi {
  lokasi: Record<Ruang, Lokasi>;
  staf: Record<Ruang, string>;
  /** sesiHadir staf outlet di rekap bulan berjalan sebelum run (dibaca Owner). */
  sesiAwal: number;
  bulan: string;
  absen: Partial<Record<Ruang, string>>;
}

type BarisRekap = { penggunaID: string; nama: string; hariHadir: number; sesiHadir: number; shiftDijadwalkan: number };

const bulanIni = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Pontianak" }).slice(0, 7);
const bulanLalu = (b: string) => {
  const [y, m] = b.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
};

async function rekapOwner(page: Page, owner: Auth, bulan: string, lokasiId: string) {
  const r = await api<{ data: BarisRekap[] }>(page, owner, "GET", `/absensi/rekap?bulan=${bulan}&locationID=${lokasiId}`);
  expect(r.status, `GET rekap ${bulan}: ${r.pesan}`).toBe(200);
  return r.data?.data ?? [];
}

/** Foto bukti yang sah (JPEG kecil dari layar), karena backend memprosesnya sebagai gambar. */
async function fotoBukti(page: Page): Promise<Buffer> {
  return page.screenshot({ type: "jpeg", quality: 50, clip: { x: 0, y: 0, width: 16, height: 16 } });
}

export async function kirimAbsen(
  page: Page,
  owner: Auth,
  method: "POST" | "PUT",
  path: string,
  field: "fotoMasuk" | "fotoSelesai",
  lokasi: Lokasi,
  penggunaID?: string,
) {
  const res = await page.request.fetch(`${BASIS}/api${path}`, {
    method,
    headers: { Authorization: owner() },
    multipart: {
      [field]: { name: "bukti.jpg", mimeType: "image/jpeg", buffer: await fotoBukti(page) },
      latitude: String(lokasi.lat),
      longitude: String(lokasi.lng),
      ...(penggunaID ? { penggunaID } : {}),
    },
  });
  const body = (await res.json().catch(() => ({}))) as { data?: { id?: string; statusAbsensi?: string }; message?: string; errors?: string[] };
  return { status: res.status(), data: body.data, pesan: [body.message, ...(body.errors ?? [])].filter(Boolean).join("; ") };
}

/** Sesi terbuka staf uji (sisa run yang gagal) ditutup lebih dulu, karena satu staf hanya boleh punya satu sesi aktif. */
async function tutupSesiTerbuka(page: Page, owner: Auth, d: Pick<DataAbsensi, "lokasi" | "staf">) {
  const daftar = await api<{ id: string; penggunaID: unknown; lokasiID: unknown; waktuSelesai: string | null }[]>(
    page,
    owner,
    "GET",
    "/absensi?limit=100",
  );
  expect(daftar.status, `GET /absensi: ${daftar.pesan}`).toBe(200);
  for (const ruang of ["outlet", "gudang"] as const) {
    for (const a of daftar.data ?? []) {
      if (idDari(a.penggunaID) !== d.staf[ruang] || a.waktuSelesai) continue;
      const lok = Object.values(d.lokasi).find((l) => l.id === idDari(a.lokasiID)) ?? d.lokasi[ruang];
      const r = await kirimAbsen(page, owner, "PUT", `/absensi/${a.id}`, "fotoSelesai", lok);
      expect(r.status, `tutup sesi terbuka ${STAF_ABSEN[ruang]}: ${r.pesan}`).toBe(200);
    }
  }
}

/** Dari halaman yang sudah login sebagai Owner: lokasi, staf uji, rekap awal, dan sisa sesi terbuka. */
export async function siapkanAbsensi(page: Page, owner: Auth): Promise<DataAbsensi> {
  const lokasi = await api<(Mentah & { tipe?: string; koordinat?: { coordinates?: [number, number] } })[]>(page, owner, "GET", "/location");
  expect(lokasi.status, `GET /location: ${lokasi.pesan}`).toBe(200);
  const ambil = (tipe: string): Lokasi => {
    const l = (lokasi.data ?? []).find((x) => x.tipe === tipe);
    const k = l?.koordinat?.coordinates;
    expect(l && k, `lokasi ${tipe} berkoordinat`).toBeTruthy();
    return { id: idDari(l), lng: k![0], lat: k![1] };
  };
  const pengguna = await api<(Mentah & { nama?: string })[]>(page, owner, "GET", "/pengguna");
  expect(pengguna.status, `GET /pengguna: ${pengguna.pesan}`).toBe(200);
  const cari = (nama: string) => {
    const p = (pengguna.data ?? []).find((x) => x.nama === nama);
    expect(p, `pengguna uji ${nama} ada`).toBeTruthy();
    return idDari(p);
  };
  const d: DataAbsensi = {
    lokasi: { outlet: ambil("Outlet"), gudang: ambil("Gudang") },
    staf: { outlet: cari(STAF_ABSEN.outlet), gudang: cari(STAF_ABSEN.gudang) },
    sesiAwal: 0,
    bulan: bulanIni(),
    absen: {},
  };
  await tutupSesiTerbuka(page, owner, d);
  const awal = await rekapOwner(page, owner, d.bulan, d.lokasi.outlet.id);
  d.sesiAwal = awal.find((b) => b.penggunaID === d.staf.outlet)?.sesiHadir ?? 0;
  return d;
}

/** Owner mengabsenkan masuk kedua staf uji di lokasinya (jalur aplikasi, create-absensi). */
export async function absenMasuk(page: Page, owner: Auth, d: DataAbsensi, c: Catatan) {
  for (const ruang of ["outlet", "gudang"] as const) {
    const r = await kirimAbsen(page, owner, "POST", "/absensi", "fotoMasuk", d.lokasi[ruang], d.staf[ruang]);
    c.cek("API", `POST /absensi ${STAF_ABSEN[ruang]}`, "201 absen masuk tercatat", `${r.status} ${r.data?.statusAbsensi ?? r.pesan}`, r.status === 201);
    expect(r.status, `absen masuk ${STAF_ABSEN[ruang]}: ${r.pesan}`).toBe(201);
    d.absen[ruang] = String(r.data?.id);
  }
}

/** Owner mengabsenkan pulang kedua staf uji dari koordinat lokasinya. */
export async function absenPulang(page: Page, owner: Auth, d: DataAbsensi, c: Catatan) {
  for (const ruang of ["outlet", "gudang"] as const) {
    const id = d.absen[ruang];
    if (!id) continue;
    const r = await kirimAbsen(page, owner, "PUT", `/absensi/${id}`, "fotoSelesai", d.lokasi[ruang]);
    c.cek("API", `PUT /absensi/:id ${STAF_ABSEN[ruang]}`, "200 absen pulang tercatat", `${r.status} ${r.pesan}`, r.status === 200);
    expect(r.status, `absen pulang ${STAF_ABSEN[ruang]}: ${r.pesan}`).toBe(200);
    delete d.absen[ruang];
  }
}

/** Panel Status Staf: label status staf outlet uji, dan staf gudang uji tidak tampil. */
async function cekPanel(page: Page, d: DataAbsensi, tahap: "masuk" | "pulang", c: C) {
  await page.goto(R.dashboard);
  const panel = page.getByRole("region", { name: "Status Staf" });
  const baris = panel.getByRole("row").filter({ hasText: STAF_ABSEN.outlet });
  const label = tahap === "masuk" ? "Masuk" : "Pulang";
  const tampil = await baris
    .first()
    .getByText(label, { exact: true })
    .waitFor({ timeout: 15_000 })
    .then(() => true)
    .catch(() => false);
  const gudang = await panel.getByText(STAF_ABSEN.gudang, { exact: true }).count();
  const foto = await c.foto(`panel-${tahap}`);
  c.cek("O", `Status Staf ${tahap}`, `${STAF_ABSEN.outlet} berlabel ${label}`, tampil ? `berlabel ${label}` : "tidak berlabel itu", tampil, foto);
  c.cek("O", `Status Staf ${tahap}`, `${STAF_ABSEN.gudang} tidak tampil`, gudang ? "tampil" : "tidak tampil", gudang === 0, foto);
}

/** Widget Aktif Bekerja laman Pengguna: staf ruang itu tercantum hanya selama sedang bekerja. */
async function cekWidget(page: Page, d: DataAbsensi, ruang: Ruang, tahap: "masuk" | "pulang", c: C) {
  const rute = ruang === "outlet" ? R.penggunaOutlet : R.penggunaGudang;
  await page.goto(rute);
  // Kartu widget (rounded-xl terdalam yang memuat judulnya), bukan hanya kepalanya: daftar nama di luar kepala.
  const widget = page.locator("div.rounded-xl").filter({ has: page.getByText("Aktif Bekerja", { exact: true }) }).last();
  await expect(widget.getByText(/staf sudah absen hari ini/)).toBeVisible({ timeout: 15_000 });
  const lain: Ruang = ruang === "outlet" ? "gudang" : "outlet";
  const sendiri = await widget.getByText(STAF_ABSEN[ruang], { exact: true }).count();
  const asing = await widget.getByText(STAF_ABSEN[lain], { exact: true }).count();
  const foto = await c.foto(`widget-${ruang}-${tahap}`);
  const singkat = ruang === "outlet" ? "O/pengguna" : "G/pengguna";
  const harap = tahap === "masuk";
  c.cek(singkat, `Aktif Bekerja ${tahap}`, `${STAF_ABSEN[ruang]} ${harap ? "tercantum" : "tidak tercantum"}`, sendiri ? "tercantum" : "tidak tercantum", (sendiri > 0) === harap, foto);
  c.cek(singkat, `Aktif Bekerja ${tahap}`, `${STAF_ABSEN[lain]} tidak tercantum`, asing ? "tercantum" : "tidak tercantum", asing === 0, foto);
}

/** Rekap bulan berjalan dan bulan lalu: baris tampil sama dengan respons laman, sesi staf outlet bertambah satu. */
async function cekRekap(page: Page, d: DataAbsensi, c: C) {
  await aturLebar(page, 1280);
  const res = await bukaLaman(page, R.rekap, POLA_REKAP);
  const url = new URL(res.url());
  const data = ((await res.json()) as { data: { data: BarisRekap[] } }).data.data;
  c.cek("O/rekap-absensi", "bulan berjalan", `bulan=${d.bulan}, lokasi outlet`, `bulan=${url.searchParams.get("bulan")}, lokasi ${url.searchParams.get("locationID") === d.lokasi.outlet.id ? "outlet" : "lain"}`, url.searchParams.get("bulan") === d.bulan && url.searchParams.get("locationID") === d.lokasi.outlet.id);
  const staf = data.find((b) => b.penggunaID === d.staf.outlet);
  c.cek("O/rekap-absensi", "bulan berjalan", `sesi hadir ${STAF_ABSEN.outlet} ${d.sesiAwal + 1}`, String(staf?.sesiHadir ?? "tidak dimuat"), staf?.sesiHadir === d.sesiAwal + 1);
  c.cek("O/rekap-absensi", "bulan berjalan", `${STAF_ABSEN.gudang} tidak dimuat`, data.some((b) => b.penggunaID === d.staf.gudang) ? "dimuat" : "tidak dimuat", !data.some((b) => b.penggunaID === d.staf.gudang));
  const tabel = page.getByRole("table");
  const barisStaf = tabel.getByRole("row").filter({ hasText: STAF_ABSEN.outlet }).first();
  await expect(barisStaf).toBeVisible({ timeout: 15_000 });
  const teks = (await barisStaf.innerText()).replace(/\s+/g, " ");
  const harapTeks = `${staf?.hariHadir} dari ${staf?.shiftDijadwalkan} shift`;
  c.cek("O/rekap-absensi", "bulan berjalan", `baris ${STAF_ABSEN.outlet} "${harapTeks}"`, teks, teks.includes(harapTeks), await c.foto("rekap-bulan-berjalan"));
  const namaTabel = (await tabel.locator("tbody tr td:first-child").allInnerTexts()).map((s) => s.trim());
  c.cekDaftar("O/rekap-absensi", "bulan berjalan: staf tampil sama dengan respons", data.map((b) => b.nama), namaTabel);

  const lalu = bulanLalu(d.bulan);
  const tLalu = page.waitForResponse((r) => POLA_REKAP.test(r.url()) && new URL(r.url()).searchParams.get("bulan") === lalu);
  await page.getByRole("button", { name: "Bulan sebelumnya" }).click();
  const resLalu = await tLalu;
  const dataLalu = ((await resLalu.json()) as { data: { data: BarisRekap[] } }).data.data;
  c.cek("O/rekap-absensi", "bulan lalu", `bulan=${lalu}, 200`, `${resLalu.status()}`, resLalu.status() === 200);
  await page.waitForLoadState("networkidle");
  const namaLalu = dataLalu.length ? (await page.getByRole("table").locator("tbody tr td:first-child").allInnerTexts()).map((s) => s.trim()) : [];
  c.cekDaftar("O/rekap-absensi", "bulan lalu: staf tampil sama dengan respons", dataLalu.map((b) => b.nama), namaLalu, await c.foto("rekap-bulan-lalu"));
}

/** Catatan yang menyebut penontonnya di setiap baris, agar rekaman sembilan penonton dapat dibedakan. */
class CatatanPenonton {
  constructor(
    private readonly induk: Catatan,
    private readonly label: string,
  ) {}
  foto(nama: string) {
    return this.induk.foto(`${this.label}-${nama}`);
  }
  cek(rute: string, alamat: string, harapan: string, hasil: string, cocok: boolean, foto = "") {
    this.induk.cek(rute, `${this.label} | ${alamat}`, harapan, hasil, cocok, foto);
  }
  cekDaftar(rute: string, alamat: string, harapan: string[], hasil: string[], foto = "") {
    this.induk.cekDaftar(rute, `${this.label} | ${alamat}`, harapan, hasil, foto);
  }
}
type C = Catatan | CatatanPenonton;

/** Penonton satu peran dan lokasi kerja: setiap permukaan absensi yang boleh dibuka. */
export async function periksaPenonton(page: Page, peran: PeranTemplate, d: DataAbsensi, tahap: "masuk" | "pulang", induk: Catatan) {
  const c = new CatatanPenonton(induk, `${peran.nama}, ${peran.lokasiKerja ?? "tanpa lokasi kerja"}`);
  await masukUlang(page);
  await masukPeran(page, peran);
  await aturLebar(page, 1280);
  if (harapanTerbuka(peran, R.dashboard)) await cekPanel(page, d, tahap, c);
  if (harapanTerbuka(peran, R.penggunaOutlet)) await cekWidget(page, d, "outlet", tahap, c);
  if (harapanTerbuka(peran, R.penggunaGudang)) await cekWidget(page, d, "gudang", tahap, c);
  if (tahap === "pulang" && harapanTerbuka(peran, R.rekap)) await cekRekap(page, d, c);
  // Tanpa permukaan yang boleh dibuka (misalnya Supervisor berlokasi kerja Gudang tanpa
  // dashboard gudang): dicatat eksplisit; penolakan rutenya diuji PW64 dan PW75.
  if (!Object.values(R).some((rute) => harapanTerbuka(peran, rute))) {
    c.cek("-", `permukaan absensi ${tahap}`, "tidak ada yang boleh dibuka", "tidak ada", true);
  }
}

/** Masuk ulang sebagai Owner dan mengembalikan tokennya. */
export async function kembaliKeOwner(page: Page): Promise<Auth> {
  await masukUlang(page);
  return bukaDenganAuth(page, "/dashboard");
}

/** Penutup: sesi terbuka staf uji ditutup, dan lokasi kerja penonton dipulihkan ke bawaan PW64. */
export async function pulihkanAbsensi(page: Page, d: DataAbsensi | null, penonton: PeranTemplate[]) {
  const owner = await kembaliKeOwner(page);
  if (d) await tutupSesiTerbuka(page, owner, d);
  for (const id of new Set(penonton.map((p) => p.id))) await siapkanPeranDanPengguna(page, peranTemplate(id));
}

export { Catatan, type Rekaman };
