import { expect, type Locator, type Page } from "@playwright/test";
import { kirimAbsen } from "./absensi-peran-uji";
import { api, type Auth } from "./transfer-uji";

/*
 * Riwayat, koreksi, dan absen manual (PW83, RA1a sampai RA5a). Absensi tidak
 * dapat dihapus, sehingga setiap run menambah absen manual permanen berdurasi
 * beberapa menit di celah kosong hari ini.
 */

export const RUTE_RIWAYAT = "/dashboard/outlet/rekap-absensi?tab=riwayat";
export const POLA_RIWAYAT = /\/api\/absensi\?/i;

export interface AbsenUji {
  id: string;
  waktuMasuk: string;
  waktuSelesai: string | null;
  keterangan: string | null;
  durasiKerja: number;
  manual: boolean;
  dikoreksi: boolean;
  dapatDikoreksi?: boolean;
}

const MENIT = 60_000;
const LEBAR_CELAH = 30;
export const hariWIB = (t = new Date()) => t.toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });

/** Awal celah 30 menit terakhir hari ini (WIB) yang tidak menyentuh absen staf itu . */
export async function celahKosong(page: Page, auth: Auth, penggunaID: string): Promise<{ jam: string; menit: string }> {
  const hari = hariWIB();
  const kemarin = hariWIB(new Date(Date.now() - 24 * 60 * MENIT));
  const daftar = await api<AbsenUji[]>(page, auth, "GET", `/absensi?penggunaID=${penggunaID}&dari=${kemarin}&sampai=${hari}&limit=100`);
  expect(daftar.status, `GET /absensi: ${daftar.pesan}`).toBe(200);
  const awalHari = new Date(`${hari}T00:00:00+07:00`).getTime();
  const slot = Math.floor((Date.now() - awalHari) / MENIT / LEBAR_CELAH) - 1;
  for (let i = slot; i >= 0; i--) {
    const mulai = awalHari + i * LEBAR_CELAH * MENIT;
    const selesai = mulai + LEBAR_CELAH * MENIT;
    const bentrok = daftar.data.some(
      (a) => new Date(a.waktuMasuk).getTime() < selesai && (!a.waktuSelesai || new Date(a.waktuSelesai).getTime() > mulai),
    );
    if (!bentrok) {
      const m = i * LEBAR_CELAH;
      return { jam: String(Math.floor(m / 60)).padStart(2, "0"), menit: String(m % 60).padStart(2, "0") };
    }
  }
  throw new Error("Tidak ada celah kosong hari ini untuk absen manual uji");
}

/** Absen masuk berfoto lewat jalur aplikasi di Outlet; sesi yang masih terbuka ditutup lebih dulu. */
export async function absenMasukBerfoto(page: Page, auth: Auth, penggunaID: string) {
  const lokasi = await api<{ id?: string; _id?: string; tipe: string; koordinat?: { coordinates: [number, number] } }[]>(page, auth, "GET", "/location");
  const outlet = lokasi.data.find((l) => l.tipe === "Outlet");
  expect(outlet?.koordinat, "Outlet uji berkoordinat").toBeTruthy();
  const [lng, lat] = outlet!.koordinat!.coordinates;
  const titik = { id: String(outlet!.id ?? outlet!._id), lat, lng };
  const pulang = async (id: string) => {
    const r = await kirimAbsen(page, auth, "PUT", `/absensi/${id}`, "fotoSelesai", titik);
    expect(r.status, `absen pulang berfoto: ${r.pesan}`).toBe(200);
  };
  const daftar = await api<AbsenUji[]>(page, auth, "GET", `/absensi?penggunaID=${penggunaID}&limit=100`);
  for (const a of daftar.data.filter((x) => !x.waktuSelesai)) await pulang(a.id);
  const r = await kirimAbsen(page, auth, "POST", "/absensi", "fotoMasuk", titik, penggunaID);
  expect(r.status, `absen masuk berfoto: ${r.pesan}`).toBe(201);
  const absen = (await api<AbsenUji>(page, auth, "GET", `/absensi/${r.data!.id}`)).data;
  return { absen, pulang: () => pulang(absen.id) };
}

export const tambahMenit = (jam: string, menit: string, tambah: number) => {
  const total = Number(jam) * 60 + Number(menit) + tambah;
  return { jam: String(Math.floor(total / 60)).padStart(2, "0"), menit: String(total % 60).padStart(2, "0") };
};
export const isoHariIni = (w: { jam: string; menit: string }) => new Date(`${hariWIB()}T${w.jam}:${w.menit}:00+07:00`).toISOString();

export async function isiJam(dialog: Locator, label: "Jam masuk" | "Jam pulang", w: { jam: string; menit: string }) {
  await dialog.getByRole("textbox", { name: `${label} (jam)` }).fill(w.jam);
  await dialog.getByRole("textbox", { name: `${label} (menit)` }).fill(w.menit);
}

export async function idPengguna(page: Page, auth: Auth, nama: string): Promise<string> {
  const r = await api<{ id?: string; _id?: string; nama: string }[]>(page, auth, "GET", "/pengguna");
  expect(r.status, `GET /pengguna: ${r.pesan}`).toBe(200);
  const p = r.data.find((x) => x.nama === nama);
  expect(p, `pengguna uji ${nama} ada`).toBeTruthy();
  return String(p!.id ?? p!._id);
}

/** Saring riwayat menurut staf, dan kembalikan respons yang menyertainya. */
export async function saringStaf(page: Page, nama: string, id: string) {
  const t = page.waitForResponse((r) => POLA_RIWAYAT.test(r.url()) && new URL(r.url()).searchParams.get("penggunaID") === id);
  await page.getByRole("combobox", { name: "Staf" }).click();
  await page.getByRole("option", { name: nama, exact: true }).click();
  const res = await t;
  expect(res.status()).toBe(200);
  return res;
}

export const tombolAbsen = (page: Page, nama: string, jam: string) =>
  page.getByRole("button", { name: new RegExp(`^Detail absen ${nama}, .*, ${jam} WIB$`) });
