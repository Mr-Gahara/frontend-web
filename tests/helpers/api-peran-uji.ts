import { expect, type Page } from "@playwright/test";
import { IZIN_ENDPOINT_BACKEND, type Metode } from "./izin-endpoint-backend";
import { masukUlang } from "./masuk-uji";
import { masukPeran, type PeranTemplate, type Rekaman } from "./peran-uji";
import { api, bukaDenganAuth, type Auth } from "./transfer-uji";

/*
 * Uji per peran lewat API (PW77; referensi/peta-uji-peran.md, Skenario PW77).
 * Keputusan pemilik proyek lewat dialog PW77 (9 Desember 2026):
 *
 * - Harapan "Lolos gerbang + 2xx jalur aplikasi". Endpoint yang tidak
 *   dijanjikan template wajib 403 berpesan tanpa-izin (PESAN_TANPA_IZIN
 *   backend). Yang dijanjikan: GET daftar wajib 2xx; GET atau tulis ber-:id
 *   dikirim dengan id palsu dan wajib 404 atau 400; tulis tanpa :id dikirim
 *   berbadan kosong dan wajib 400. Tidak ada data yang dibuat. 403 lain
 *   (lokasi kerja, plan, kasir belum buka) dicatat terpisah dan tidak
 *   digagalkan. 2xx sungguhan hanya untuk enam kelompok endpoint tulis
 *   tanpa tombol di web (berkas helper jalur-aplikasi-uji.ts).
 * - Rute cukup login yang disaring controller: template tanpa izin baca
 *   semua hanya menerima baris miliknya sendiri.
 * - Master data tanpa izin baca (aset, tarif, tipe aset, metode
 *   pembayaran): dilaporkan ke backend (butir 206); statusnya dicatat tanpa
 *   harapan sampai diputuskan.
 * - Penyaringan ruang: Guest, Staff, dan Kasir berlokasi kerja Outlet
 *   meminta data gudang; wajib ditolak atau kosong tanpa baris gudang.
 *
 * Harapan dihitung dari izin route backend (izin-endpoint-backend.ts) dan
 * izin template (lib/roleTemplates.ts), bukan dari aturan izin web.
 */

export const PESAN_TANPA_IZIN = "Akses ditolak. Anda tidak memiliki izin untuk tindakan ini.";
const ID_PALSU = "000000000000000000000000";

/** Tidak pernah dipanggil: pengirim OTP, hapus akun, sesi login, admin platform, dan aliran SSE. */
const TIDAK_DIPANGGIL: { pola: RegExp; alasan: string }[] = [
  { pola: /^\S+ \/akun\/(auth|admin)(\/|$)/, alasan: "auth akun dan admin platform, bukan token pengguna toko" },
  { pola: /^POST \/akun\/profil\/otp$/, alasan: "mengirim OTP (batas OTP, inti/pengujian.md)" },
  { pola: /^DELETE \/akun\/profil$/, alasan: "hapus akun toko" },
  { pola: /^POST \/device\/self-approve\/otp$/, alasan: "mengirim OTP" },
  { pola: /^POST \/pengguna\/reset-pin-owner(\/otp)?$/, alasan: "mengirim atau memeriksa OTP reset PIN Owner" },
  { pola: /^POST \/pengguna\/(pin-login|pin-refresh|pin-logout|register-owner)$/, alasan: "sesi login pengguna uji itu sendiri" },
  { pola: /^POST \/tenant$/, alasan: "setup tenant milik akun, bukan pengguna" },
  { pola: /^GET \/device\/events$/, alasan: "aliran SSE yang tidak pernah selesai" },
];

/** Master data tanpa izin baca di seed backend: dicatat tanpa harapan (butir 206). */
const MASTER_TANPA_IZIN = /^GET \/(aset|tarif|tipeaset|metodepembayaran)(\/:id)?$/;

/** Daftar yang disaring controller menurut pemiliknya, beserta izin baca-semuanya. */
export const MILIK_SENDIRI: { path: string; izin: string }[] = [
  { path: "/jadwalshift", izin: "read-jadwal-shift" },
  { path: "/absensi?milikSendiri=true", izin: "read-absensi" },
  { path: "/izincuti/pengguna", izin: "" },
];

/** Query yang wajib ada pada GET daftar tertentu (diisi dari tolakan 400 backend). */
const QUERY_WAJIB: Record<string, string> = {
  "GET /absensi/rekap": `?bulan=${new Date().toISOString().slice(0, 7)}`,
  "GET /device": "?status=pending",
};

export type Kelas = "tanpa-izin" | "gerbang-lain" | "lolos";
export const kelas = (status: number, pesan: string): Kelas =>
  status === 403 ? (pesan === PESAN_TANPA_IZIN ? "tanpa-izin" : "gerbang-lain") : "lolos";

/**
 * Parameter path selalu id palsu. Id nyata hanya dipakai GET /pengguna/:id
 * (diri sendiri dan pengguna lain berlevel rendah): DELETE /pengguna/:id
 * berisi id diri sendiri pernah menghapus pengguna uji itu (run pertama PW77).
 */
const isiParam = (path: string) => path.replace(/:namaFile/, "logo.png").replace(/:id|:targetID|:userId/g, ID_PALSU);

interface Panggilan {
  metode: Metode;
  path: string;
  alamat: string;
  harapan: string;
  /** null berarti dicatat tanpa harapan. */
  nilai: ((status: number, pesan: string) => boolean) | null;
}

/** Panggilan dan harapan gerbang satu template, untuk seluruh route di cuplikan. */
export function rencanaGerbang(peran: PeranTemplate, idDiri: string, idLain: string): { rencana: Panggilan[]; dilewati: string[] } {
  const rencana: Panggilan[] = [];
  const dilewati: string[] = [];
  const izin = new Set(peran.izinDaftar);
  for (const [metode, path, jenis, daftar] of IZIN_ENDPOINT_BACKEND) {
    const kunci = `${metode} ${path}`;
    const lewat = TIDAK_DIPANGGIL.find((x) => x.pola.test(kunci));
    if (lewat) {
      dilewati.push(`${kunci}: ${lewat.alasan}`);
      continue;
    }
    const berId = /:[A-Za-z]+/.test(path);
    const tulis = metode !== "GET";
    let alamat = isiParam(path) + (QUERY_WAJIB[kunci] ?? "");
    if (MASTER_TANPA_IZIN.test(kunci)) {
      rencana.push({ metode, path, alamat, harapan: "dicatat tanpa harapan (butir 206)", nilai: null });
      continue;
    }
    if (jenis === "login") {
      rencana.push({ metode, path, alamat, harapan: "tanpa gerbang izin: bukan 403 tanpa-izin", nilai: (s, p) => kelas(s, p) !== "tanpa-izin" && s < 500 });
      continue;
    }
    if (jenis === "diriSendiri") {
      // Diri sendiri selalu lolos; pengguna lain hanya bagi pemegang izinnya.
      const isiPengguna = (id: string) => path.replace(/:id|:userId/, id);
      if (metode === "GET") {
        rencana.push({ metode, path, alamat: isiPengguna(idDiri), harapan: "GET diri sendiri 2xx", nilai: (s) => s >= 200 && s < 300 });
        const boleh = daftar.some((d) => izin.has(d));
        rencana.push({
          metode,
          path,
          alamat: isiPengguna(idLain),
          harapan: boleh ? "GET pengguna lain 2xx" : "GET pengguna lain 403 tanpa-izin",
          nilai: boleh ? (s) => s >= 200 && s < 300 : (s, p) => kelas(s, p) === "tanpa-izin",
        });
      } else {
        const boleh = daftar.some((d) => izin.has(d));
        // Pemegang izin: id palsu. Bukan pemegang: pengguna lain, ditolak gerbang sebelum isi badan dibaca.
        alamat = isiPengguna(boleh ? ID_PALSU : idLain);
        rencana.push({
          metode,
          path,
          alamat,
          harapan: boleh ? "id palsu 404 atau 400" : "pengguna lain 403 tanpa-izin",
          nilai: boleh ? (s, p) => [400, 404].includes(s) || kelas(s, p) === "gerbang-lain" : (s, p) => kelas(s, p) === "tanpa-izin",
        });
      }
      continue;
    }
    const boleh = daftar.some((d) => izin.has(d));
    if (!boleh) {
      rencana.push({ metode, path, alamat, harapan: "403 tanpa-izin", nilai: (s, p) => kelas(s, p) === "tanpa-izin" });
    } else if (kunci === "GET /produkpajak/:targetID") {
      // targetID adalah kunci saringan, bukan id dokumen: target tanpa relasi dijawab
      // 200 data [] (docs/api/endpoint/produkPajak.md backend, B383).
      rencana.push({ metode, path, alamat, harapan: "GET daftar 2xx (target tanpa relasi: data kosong)", nilai: (s) => s >= 200 && s < 300 });
    } else if (!tulis && !berId) {
      rencana.push({ metode, path, alamat, harapan: "GET daftar 2xx", nilai: (s, p) => (s >= 200 && s < 300) || kelas(s, p) === "gerbang-lain" });
    } else if (berId) {
      rencana.push({ metode, path, alamat, harapan: "id palsu 404 atau 400", nilai: (s, p) => [400, 404].includes(s) || kelas(s, p) === "gerbang-lain" });
    } else {
      rencana.push({ metode, path, alamat, harapan: "badan kosong 400", nilai: (s, p) => s === 400 || kelas(s, p) === "gerbang-lain" });
    }
  }
  return { rencana, dilewati };
}

/**
 * Pengguna uji template, token webnya, id dirinya, dan id pengguna lain
 * berlevel terendah (E2E Peran Guest; bagi Guest, E2E Peran Staff), karena
 * backend menolak membaca pengguna berlevel lebih tinggi (403 gerbang lain).
 */
export async function sesiPeran(page: Page, peran: PeranTemplate): Promise<{ auth: Auth; idDiri: string; idLain: string; owner: Auth }> {
  await masukUlang(page);
  const { owner } = await masukPeran(page, peran);
  const pengguna = (await api<{ id?: string; _id?: string; nama: string }[]>(page, owner, "GET", "/pengguna")).data ?? [];
  const id = (n: string) => String(pengguna.find((p) => p.nama === n)?.id ?? pengguna.find((p) => p.nama === n)?._id ?? "");
  const auth = await bukaDenganAuth(page, "/dashboard/profil");
  const lain = peran.id === "guest" ? "E2E Peran Staff" : "E2E Peran Guest";
  return { auth, idDiri: id(peran.nama), idLain: id(lain), owner };
}

/** Menjalankan rencana gerbang dan mencatat satu baris per panggilan; mengembalikan yang tidak sesuai. */
export async function ujiGerbang(page: Page, peran: PeranTemplate, rekaman: Rekaman): Promise<string[]> {
  const salah: string[] = [];
  const { auth, idDiri, idLain, owner } = await sesiPeran(page, peran);
  expect(idDiri && idLain, "id pengguna uji dan Owner terbaca").toBeTruthy();
  const { rencana, dilewati } = rencanaGerbang(peran, idDiri, idLain);
  for (const p of rencana) {
    const r = await api<unknown>(page, auth, p.metode, p.alamat, p.metode === "GET" ? undefined : {});
    const k = kelas(r.status, r.pesan);
    const cocok = p.nilai ? p.nilai(r.status, r.pesan) : true;
    const hasil = `${r.status} ${k}${r.pesan ? ": " + r.pesan.slice(0, 140) : ""}`;
    rekaman.tambah({ jenis: "api", rute: `${p.metode} ${p.path}`, alamat: p.alamat, harapan: p.harapan, hasil, cocok, catatan: k === "gerbang-lain" ? "403 dari gerbang lain" : "", foto: "" });
    if (!cocok) salah.push(`${p.metode} ${p.alamat}: harapan ${p.harapan}; hasil ${hasil}`);
  }
  for (const d of dilewati) rekaman.tambah({ jenis: "api", rute: d.split(":")[0], alamat: "", harapan: "tidak dipanggil", hasil: d, cocok: true, catatan: "", foto: "" });
  await ujiMilikSendiri(page, peran, auth, idDiri, rekaman, salah);
  if (peran.lokasiKerja === "Outlet" && !peran.izinDaftar.includes("akses-lintas-outlet")) await ujiRuang(page, auth, owner, rekaman, salah);
  return salah;
}

type Baris = Record<string, unknown>;
const idDari = (x: unknown): string => {
  if (!x) return "";
  if (typeof x === "string") return x;
  const o = x as { id?: string; _id?: string };
  return String(o.id ?? o._id ?? "");
};

async function ujiMilikSendiri(page: Page, peran: PeranTemplate, auth: Auth, idDiri: string, rekaman: Rekaman, salah: string[]) {
  for (const m of MILIK_SENDIRI) {
    const r = await api<Baris[]>(page, auth, "GET", m.path);
    const baris = Array.isArray(r.data) ? r.data : [];
    const pemilik = baris.map((b) => idDari(b.penggunaID ?? b.pengguna));
    const lain = pemilik.filter((p) => p !== idDiri).length;
    const semua = m.izin !== "" && peran.izinDaftar.includes(m.izin);
    const cocok = r.status >= 200 && r.status < 300 && (semua || lain === 0);
    const hasil = `${r.status}; ${baris.length} baris, ${lain} milik pengguna lain`;
    const harapan = semua ? "2xx (pemegang izin boleh melihat milik orang lain)" : "2xx, setiap baris milik sendiri";
    rekaman.tambah({ jenis: "api", rute: `GET ${m.path} (milik sendiri)`, alamat: m.path, harapan, hasil, cocok, catatan: "", foto: "" });
    if (!cocok) salah.push(`GET ${m.path}: harapan ${harapan}; hasil ${hasil}`);
  }
}

/** Data gudang bagi staf berlokasi kerja Outlet: ditolak, atau tanpa baris gudang. */
async function ujiRuang(page: Page, auth: Auth, owner: Auth, rekaman: Rekaman, salah: string[]) {
  const lokasi = (await api<(Baris & { tipe: string })[]>(page, owner, "GET", "/location")).data ?? [];
  const gudang = idDari(lokasi.find((l) => l.tipe === "Gudang"));
  const pertama = async (path: string) => idDari(((await api<Baris[]>(page, owner, "GET", path)).data ?? [])[0]);
  const sumber = [
    { daftar: `/inventory?page=1&limit=20&locationID=${gudang}`, rincian: await pertama(`/inventory?page=1&limit=1&locationID=${gudang}`), dasar: "/inventory" },
    { daftar: "/stockopname?page=1&limit=20&tipeLokasi=Gudang", rincian: await pertama("/stockopname?page=1&limit=1&tipeLokasi=Gudang"), dasar: "/stockopname" },
    { daftar: "/stockopname/adjustments?page=1&limit=20&tipeLokasi=Gudang", rincian: await pertama("/stockopname/adjustments?page=1&limit=1&tipeLokasi=Gudang"), dasar: "/stockopname/adjustments" },
    { daftar: `/pembelianstok?page=1&limit=20&locationID=${gudang}`, rincian: await pertama(`/pembelianstok?page=1&limit=1&locationID=${gudang}`), dasar: "/pembelianstok" },
  ];
  const diGudang = (b: Baris) => {
    const l = b.locationID ?? b.location ?? b.lokasi;
    return idDari(l) === gudang || (typeof l === "object" && l !== null && (l as { tipe?: string }).tipe === "Gudang") || b.tipeLokasi === "Gudang";
  };
  for (const s of sumber) {
    const r = await api<Baris[]>(page, auth, "GET", s.daftar);
    const baris = Array.isArray(r.data) ? r.data : [];
    const bocor = r.status < 300 ? baris.filter(diGudang).length : 0;
    const cocok = r.status === 403 || (r.status >= 200 && r.status < 300 && bocor === 0);
    const hasil = `${r.status} ${kelas(r.status, r.pesan)}; ${r.status < 300 ? `${baris.length} baris, ${bocor} baris gudang` : r.pesan.slice(0, 120)}`;
    rekaman.tambah({ jenis: "api", rute: `GET ${s.dasar} (ruang gudang)`, alamat: s.daftar, harapan: "403, atau 2xx tanpa baris gudang", hasil, cocok, catatan: "", foto: "" });
    if (!cocok) salah.push(`GET ${s.daftar}: harapan 403 atau tanpa baris gudang; hasil ${hasil}`);
    if (!s.rincian) {
      rekaman.tambah({ jenis: "api", rute: `GET ${s.dasar}/:id (dokumen gudang)`, alamat: "", harapan: "403 atau 404", hasil: "tidak ada dokumen gudang di data uji", cocok: true, catatan: "data kosong", foto: "" });
      continue;
    }
    const d = await api<Baris>(page, auth, "GET", `${s.dasar}/${s.rincian}`);
    const ok = d.status === 403 || d.status === 404;
    const hasilD = `${d.status} ${kelas(d.status, d.pesan)}: ${d.pesan.slice(0, 120)}`;
    rekaman.tambah({ jenis: "api", rute: `GET ${s.dasar}/:id (dokumen gudang)`, alamat: `${s.dasar}/${s.rincian}`, harapan: "403 atau 404", hasil: hasilD, cocok: ok, catatan: "", foto: "" });
    if (!ok) salah.push(`GET ${s.dasar}/${s.rincian}: harapan 403 atau 404; hasil ${hasilD}`);
  }
}
