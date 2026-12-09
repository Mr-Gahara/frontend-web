import { expect, type Page } from "@playwright/test";
import { IZIN, IZIN_LINTAS_OUTLET } from "../../lib/auth/permissions";
import { loginSebagai } from "./profil-uji";
import { api, BASIS, bukaDenganAuth } from "./transfer-uji";

/*
 * Pengguna uji berperan terbatas, untuk jalur yang menuntut ketiadaan sebuah
 * izin; akun uji Ridho berperan Owner dan memegang seluruh izin. Setiap peran
 * uji menurunkan izinnya dari izin role Owner tenant uji lewat penyaring
 * nama, agar tetap mengikuti seed. Peran dan pengguna dibuat sekali oleh
 * Ridho lewat API (data milik modul role dan pengguna), dan izin peran
 * diselaraskan ulang setiap kali, karena izin Owner bertambah setiap seed
 * berubah. Backend membatasi permissions peran 120 item, sedangkan Owner
 * memegang lebih dari itu. Level 90 di bawah Owner, karena backend menolak
 * mengubah role yang levelnya setara peminta (B186).
 */

export interface PeranUji {
  /** Nama peran sekaligus nama pengguna uji. */
  nama: string;
  pin: string;
  deskripsi: string;
  /** Penyaring nama izin dari daftar izin role Owner. */
  izin: (nama: string) => boolean;
  /**
   * Tipe lokasi kerja pengguna uji (LK3a). null memastikan tidak dibatasi,
   * termasuk melepas lokasi kerja yang tertinggal (PW75); tanpa ini lokasi
   * kerja pengguna yang sudah ada tidak disentuh.
   */
  lokasiKerja?: "Outlet" | "Gudang" | null;
  /** Platform login pengguna uji; tanpa ini hanya web. */
  aksesType?: ("web" | "app")[];
  /** Level peran; tanpa ini LEVEL_UJI. */
  level?: number;
}

const LEVEL_UJI = 90;

/**
 * Jalur terkunci lintas outlet: seluruh izin baca Owner ditambah form buat
 * pengajuan stok, tanpa izin lintas outlet, agar halaman yang diuji tetap
 * terbuka dan hanya cakupan outletnya yang berbeda.
 */
const PERAN_TERKUNCI: PeranUji = {
  nama: "E2E Tanpa Lintas Outlet",
  pin: "864213",
  deskripsi: "Peran uji e2e: izin Owner tanpa izin lintas outlet",
  izin: (n) => n !== IZIN_LINTAS_OUTLET && (n.startsWith("read-") || n === "create-pengajuan-stok"),
};

/**
 * Pengguna baca-saja: seluruh izin baca Owner, tanpa izin tulis apa pun,
 * untuk tombol dan form tulis yang disembunyikan menurut izin (keputusan
 * pemilik proyek, 7 November 2026). Sengaja terpisah dari PERAN_TERKUNCI,
 * agar masing-masing tetap satu makna.
 */
const PERAN_BACA_SAJA: PeranUji = {
  nama: "E2E Baca Saja",
  pin: "864214",
  deskripsi: "Peran uji e2e: seluruh izin baca Owner tanpa izin tulis",
  izin: (n) => n.startsWith("read-"),
};

/**
 * Pemegang izin pembelian stok ruang outlet saja (B116, kontrak/temuan.md
 * butir 158), tanpa izin umum maupun ruang gudang. Izin baca lain hanya
 * yang dituntut halaman pembelian outlet (bahan baku, akun kas, dan lokasi)
 * serta penjaga layout kedua ruang (read-dashboard-outlet dan
 * read-dashboard-gudang), agar penolakan di ruang gudang datang dari gerbang
 * rute pembelian, bukan dari layout ruangnya (pemilik proyek, 7 November
 * 2026).
 */
const PERAN_PEMBELIAN_OUTLET: PeranUji = {
  nama: "E2E Pembelian Outlet",
  pin: "864215",
  deskripsi: "Peran uji e2e: izin pembelian stok ruang outlet saja",
  izin: (n) =>
    ([
      IZIN.pembelianStokOutlet,
      IZIN.buatPembelianStokOutlet,
      IZIN.ubahPembelianStokOutlet,
      IZIN.hapusPembelianStokOutlet,
      IZIN.bahan,
      IZIN.akunKas,
      IZIN.location,
      IZIN.dashboardOutlet,
      IZIN.dashboardGudang,
    ] as string[]).includes(n),
};

/**
 * Staf berlokasi kerja Gudang tanpa izin lintas outlet (LK3a; pemilik
 * proyek, 10 November 2026): seluruh izin baca Owner, sehingga ruang outlet
 * hanya tertutup karena lokasi kerjanya, bukan karena izin.
 */
const PERAN_LOKASI_GUDANG: PeranUji = {
  nama: "E2E Lokasi Gudang",
  pin: "864216",
  deskripsi: "Peran uji e2e: izin baca Owner, berlokasi kerja Gudang",
  izin: (n) => n !== IZIN_LINTAS_OUTLET && n.startsWith("read-"),
  lokasiKerja: "Gudang",
};

type Mentah = { id?: string; _id?: string };
/**
 * Pemegang update-akun yang bukan Owner (level 90): Akun Toko tetap tertolak,
 * karena bolehKelolaAkunToko menuntut level Owner (OA3a).
 */
const PERAN_AKUN_BUKAN_OWNER: PeranUji = {
  nama: "E2E Akun Bukan Owner",
  pin: "864217",
  deskripsi: "Peran uji e2e: izin baca Owner ditambah update-akun, bukan Owner",
  izin: (n) => n.startsWith("read-") || n === IZIN.ubahAkun,
};

/** Pencatat beban bukan Owner: tanggal beban terkunci hari ini (BO5a). */
const PERAN_PENCATAT_BEBAN: PeranUji = {
  nama: "E2E Pencatat Beban",
  pin: "864218",
  deskripsi: "Peran uji e2e: izin baca Owner ditambah catat beban, bukan Owner",
  izin: (n) => n.startsWith("read-") || n === IZIN.buatBebanOperasional,
};

/** Izin baca Owner tanpa read-location (K11b, b69d39a, PO lokasi). */
const PERAN_TANPA_LOKASI: PeranUji = {
  nama: "E2E Tanpa Lokasi",
  pin: "864219",
  deskripsi: "Peran uji e2e: izin baca Owner tanpa read-location",
  izin: (n) => n.startsWith("read-") && n !== IZIN.location,
};

/**
 * Staf berlokasi kerja Gudang tanpa read-location (LK3a, B339): tipe lokasi
 * kerjanya dibaca dari detail diri sendiri, sehingga ruangnya tetap dibatasi.
 */
const PERAN_LOKASI_GUDANG_TANPA_LOKASI: PeranUji = {
  nama: "E2E Lokasi Gudang Tanpa Lokasi",
  pin: "864221",
  deskripsi: "Peran uji e2e: izin baca Owner tanpa read-location, berlokasi kerja Gudang",
  izin: (n) => n !== IZIN_LINTAS_OUTLET && n.startsWith("read-") && n !== IZIN.location,
  lokasiKerja: "Gudang",
};

/** Izin baca Owner tanpa izin baca shift, pola roster, dan jadwal (B139, B140). */
const PERAN_TANPA_SDM: PeranUji = {
  nama: "E2E Tanpa SDM",
  pin: "864220",
  deskripsi: "Peran uji e2e: izin baca Owner tanpa shift, pola roster, dan jadwal",
  izin: (n) => n.startsWith("read-") && !([IZIN.shift, IZIN.polaRoster, IZIN.jadwalShift] as string[]).includes(n),
};

/**
 * Izin baca Owner tanpa read-pajak, read-jurnal-transfer, dan read-langganan
 * (utang pengujian kartu Pajak, riwayat Pindah Dana, dan Langganan yang
 * hanya teruji unit; pemilik proyek, 20 November 2026), dan tanpa
 * read-booking: Sesi Booking detail penjualan cukup read-penjualan (B347).
 */
const PERAN_TANPA_BACA_SEBAGIAN: PeranUji = {
  nama: "E2E Tanpa Baca Sebagian",
  pin: "864223",
  deskripsi: "Peran uji e2e: izin baca Owner tanpa pajak, jurnal transfer, langganan, dan booking",
  izin: (n) =>
    n.startsWith("read-") &&
    !([IZIN.pajak, IZIN.bacaJurnalTransfer, IZIN.langganan, IZIN.booking] as string[]).includes(n),
};

/**
 * Izin per ruang stock adjustment (RH3a): izin baca Owner tanpa
 * read-stock-adjustment umum dan tanpa read-stock-adjustment-gudang, sehingga
 * hanya daftar adjustment ruang outlet yang terbuka.
 */
const PERAN_ADJUSTMENT_OUTLET: PeranUji = {
  nama: "E2E Adjustment Outlet",
  pin: "864225",
  deskripsi: "Peran uji e2e: izin baca Owner, stock adjustment hanya ruang outlet",
  izin: (n) =>
    n.startsWith("read-") && !([IZIN.stockAdjustment, IZIN.stockAdjustmentGudang] as string[]).includes(n),
};

/**
 * Petugas transfer: izin baca Owner ditambah create-transfer-stok, tanpa
 * approve-pengajuan-stok, sehingga tab pengajuan yang tidak dapat ia tangani
 * disembunyikan (statusTerlihat; utang pengujian yang hanya teruji unit).
 */
const PERAN_PETUGAS_TRANSFER: PeranUji = {
  nama: "E2E Petugas Transfer",
  pin: "864224",
  deskripsi: "Peran uji e2e: izin baca Owner ditambah buat surat jalan, tanpa setujui pengajuan",
  izin: (n) => n.startsWith("read-") || n === IZIN.buatTransferStok,
};

/**
 * Staf berlokasi kerja Outlet yang memegang kelola-perangkat-kasir (B346,
 * AR36; pemilik proyek, 18 November 2026): seluruh izin baca Owner tanpa
 * izin lintas outlet, ditambah izin kelola mesin kasir, dan boleh login
 * aplikasi agar punya perangkat sendiri (PERANGKAT_KASIR_OUTLET).
 */
const PERAN_KASIR_OUTLET: PeranUji = {
  nama: "E2E Kasir Outlet",
  pin: "864222",
  deskripsi: "Peran uji e2e: izin baca Owner dan kelola mesin kasir, berlokasi kerja Outlet",
  izin: (n) => n !== IZIN_LINTAS_OUTLET && (n.startsWith("read-") || n === IZIN.kelolaPerangkatKasir),
  lokasiKerja: "Outlet",
  aksesType: ["web", "app"],
};

/**
 * Kasir yang hanya membuka dan menutup kasir (PW13): buka-tutup-kasir dan
 * dashboard outlet, tanpa read-sesi-kasir, untuk membuktikan unduhan laporan
 * periode ditolak 403 (getPeriode backend).
 */
const PERAN_KASIR_BUKA_TUTUP: PeranUji = {
  nama: "E2E Kasir Buka Tutup",
  pin: "864297",
  deskripsi: "Peran uji e2e: hanya buka-tutup-kasir dan dashboard outlet",
  izin: (n) => n === "buka-tutup-kasir" || n === IZIN.dashboardOutlet,
};

/**
 * Izin baca Owner tanpa read-akunkas, ditambah buat dan ubah metode
 * pembayaran (pemilik proyek, 23 November 2026): halaman buat metode
 * ditolak gerbang rute, halaman ubah tetap terbuka dengan akun tujuan tetap.
 */
const PERAN_METODE_TANPA_AKUN: PeranUji = {
  nama: "E2E Metode Tanpa Akun",
  pin: "864226",
  deskripsi: "Peran uji e2e: izin baca Owner tanpa akun kas, ditambah buat dan ubah metode pembayaran",
  izin: (n) =>
    (n.startsWith("read-") && n !== IZIN.akunKas) || n === IZIN.buatMetodePembayaran || n === IZIN.ubahMetodePembayaran,
};

type PeranMentah = Mentah & { namaRole?: string; level?: number; permissions?: (Mentah & { nama?: string })[] };
type PenggunaMentah = Mentah & {
  nama?: string;
  roleID?: unknown;
  locationID?: string | null;
  aksesType?: string[];
};
type LokasiMentah = Mentah & { tipe?: string };

const idMilik = (x: Mentah | undefined) => String(x?.id ?? x?._id ?? "");

async function pastikanPeran(page: Page, auth: () => string, peranUji: PeranUji): Promise<string> {
  const daftar = await api<PeranMentah[]>(page, auth, "GET", "/role");
  expect(daftar.status, `GET /role: ${daftar.pesan}`).toBe(200);
  const peran = daftar.data ?? [];
  const owner = peran.find((r) => /^owner$/i.test(r.namaRole ?? ""));
  expect(owner, "role Owner tenant uji").toBeTruthy();
  const izin = (owner!.permissions ?? []).filter((p) => peranUji.izin(p.nama ?? "")).map(idMilik);
  expect(izin.length, `izin peran uji ${peranUji.nama}`).toBeGreaterThan(0);

  const ada = peran.find((r) => r.namaRole === peranUji.nama);
  if (!ada) {
    const buat = await api<PeranMentah>(page, auth, "POST", "/role", {
      namaRole: peranUji.nama,
      deskripsi: peranUji.deskripsi,
      level: peranUji.level ?? LEVEL_UJI,
      permissions: izin,
    });
    expect(buat.status, `buat peran uji ${peranUji.nama}: ${buat.pesan}`).toBeLessThan(300);
    return idMilik(buat.data);
  }
  const sekarang = new Set((ada.permissions ?? []).map(idMilik));
  if (sekarang.size !== izin.length || izin.some((id) => !sekarang.has(id))) {
    const ubah = await api(page, auth, "PUT", "/role/" + idMilik(ada), { permissions: izin });
    expect(ubah.status, `selaraskan izin peran uji ${peranUji.nama}: ${ubah.pesan}`).toBe(200);
  }
  return idMilik(ada);
}

/** Id lokasi pertama bertipe itu di tenant uji, untuk lokasi kerja pengguna uji. */
async function idLokasiBertipe(page: Page, auth: () => string, tipe: string): Promise<string> {
  const daftar = await api<LokasiMentah[]>(page, auth, "GET", "/location");
  expect(daftar.status, `GET /location: ${daftar.pesan}`).toBe(200);
  const lokasi = (daftar.data ?? []).find((l) => l.tipe === tipe);
  expect(lokasi, `lokasi ${tipe} tenant uji`).toBeTruthy();
  return idMilik(lokasi);
}

async function pastikanPengguna(page: Page, auth: () => string, peranUji: PeranUji, idPeran: string) {
  const cari = async () => {
    const daftar = await api<PenggunaMentah[]>(page, auth, "GET", "/pengguna");
    expect(daftar.status, `GET /pengguna: ${daftar.pesan}`).toBe(200);
    return (daftar.data ?? []).find((p) => p.nama === peranUji.nama);
  };
  const lokasiKerja = peranUji.lokasiKerja ? await idLokasiBertipe(page, auth, peranUji.lokasiKerja) : undefined;
  const aksesType = peranUji.aksesType ?? ["web"];
  const ada = await cari();
  if (ada) {
    // Lokasi kerja diselaraskan ulang, seperti izin peran.
    const harapLokasi = peranUji.lokasiKerja === null ? null : lokasiKerja;
    if (harapLokasi !== undefined && (ada.locationID ?? null) !== harapLokasi) {
      const ubah = await api(page, auth, "PUT", "/pengguna/" + idMilik(ada), { locationID: harapLokasi });
      expect(ubah.status, `selaraskan lokasi kerja ${peranUji.nama}: ${ubah.pesan}`).toBe(200);
    }
    if (peranUji.aksesType && [...aksesType].sort().join() !== [...(ada.aksesType ?? [])].sort().join()) {
      const ubah = await api(page, auth, "PUT", "/pengguna/" + idMilik(ada), { aksesType });
      expect(ubah.status, `selaraskan akses ${peranUji.nama}: ${ubah.pesan}`).toBe(200);
    }
    return;
  }
  const buat = await api(page, auth, "POST", "/pengguna/register-pengguna", {
    nama: peranUji.nama,
    pin: peranUji.pin,
    roleID: idPeran,
    aksesType,
    ...(lokasiKerja ? { locationID: lokasiKerja } : {}),
  });
  expect(buat.status, `buat pengguna uji ${peranUji.nama}: ${buat.pesan}`).toBeLessThan(300);
  expect(await cari(), `pengguna uji ${peranUji.nama} terbaca setelah dibuat`).toBeTruthy();
}

/**
 * Dari halaman yang sudah login sebagai Ridho: memastikan peran dan pengguna
 * uji, lalu login ulang sebagai pengguna itu di halaman yang sama.
 */
export async function masukSebagai(page: Page, peranUji: PeranUji) {
  await siapkanPeranDanPengguna(page, peranUji);
  await gantiKePenggunaUji(page, peranUji);
}

/** Dari halaman yang sudah login sebagai Ridho: memastikan peran dan pengguna uji; mengembalikan id peran. */
export async function siapkanPeranDanPengguna(page: Page, peranUji: PeranUji): Promise<string> {
  const auth = await bukaDenganAuth(page, BASIS + "/dashboard");
  const idPeran = await pastikanPeran(page, auth, peranUji);
  await pastikanPengguna(page, auth, peranUji, idPeran);
  return idPeran;
}

/** Login ulang sebagai pengguna uji yang sudah disiapkan, di halaman yang sama. */
export async function gantiKePenggunaUji(page: Page, peranUji: PeranUji) {
  // Cookie sesi Ridho dibuang dulu: tanpa itu /login memulihkan sesi Ridho
  // (refreshtoken lalu pin-refresh) bersamaan dengan login akun di bawah, dan
  // bila pin-refresh selesai belakangan, login pengguna mengalihkan ke
  // dashboard sebagai Ridho sehingga isian PIN terlepas dari DOM (suite
  // 12 November 2026, daftar-penjualan RG4a). localStorage tetap, karena
  // penanda tur dari storageState ada di sana.
  await page.goto("about:blank");
  await page.context().clearCookies();
  await loginSebagai(page, peranUji.nama, peranUji.pin);
  // /dashboard mengalihkan sendiri menurut izin (app/dashboard/page.tsx); tanpa
  // menunggu, pengalihan ke /dashboard/profil dapat menyalip goto spec berikutnya.
  await page.waitForURL((u) => u.pathname !== "/dashboard");
}

/** Dari halaman yang sudah login sebagai Ridho: memastikan peran uji saja, tanpa pengguna. */
export async function siapkanPeran(page: Page, peranUji: PeranUji): Promise<string> {
  const auth = await bukaDenganAuth(page, BASIS + "/dashboard");
  return pastikanPeran(page, auth, peranUji);
}

/**
 * Dari halaman yang sudah login sebagai Ridho: memastikan peran dan pengguna
 * uji Kasir Outlet tanpa berpindah pengguna, agar perangkat aplikasinya dapat
 * disiapkan dan daftar Owner dibaca lebih dulu.
 */
export async function siapkanKasirOutlet(page: Page) {
  const auth = await bukaDenganAuth(page, BASIS + "/dashboard");
  const idPeran = await pastikanPeran(page, auth, PERAN_KASIR_OUTLET);
  await pastikanPengguna(page, auth, PERAN_KASIR_OUTLET, idPeran);
}

export const PENGGUNA_KASIR_OUTLET = { nama: PERAN_KASIR_OUTLET.nama, pin: PERAN_KASIR_OUTLET.pin } as const;

export const NAMA_TERKUNCI = PERAN_TERKUNCI.nama;
export const NAMA_BACA_SAJA = PERAN_BACA_SAJA.nama;

export const masukTanpaIzinLintas = (page: Page) => masukSebagai(page, PERAN_TERKUNCI);
export const masukBacaSaja = (page: Page) => masukSebagai(page, PERAN_BACA_SAJA);
export const masukKasirBukaTutup = (page: Page) => masukSebagai(page, PERAN_KASIR_BUKA_TUTUP);
export const masukPembelianOutlet = (page: Page) => masukSebagai(page, PERAN_PEMBELIAN_OUTLET);
export const masukLokasiGudang = (page: Page) => masukSebagai(page, PERAN_LOKASI_GUDANG);
export const masukAkunBukanOwner = (page: Page) => masukSebagai(page, PERAN_AKUN_BUKAN_OWNER);
export const masukPencatatBeban = (page: Page) => masukSebagai(page, PERAN_PENCATAT_BEBAN);
export const masukTanpaLokasi = (page: Page) => masukSebagai(page, PERAN_TANPA_LOKASI);
export const masukKasirOutlet = (page: Page) => masukSebagai(page, PERAN_KASIR_OUTLET);
export const masukTanpaSdm = (page: Page) => masukSebagai(page, PERAN_TANPA_SDM);
export const masukLokasiGudangTanpaLokasi = (page: Page) => masukSebagai(page, PERAN_LOKASI_GUDANG_TANPA_LOKASI);
export const masukTanpaBacaSebagian = (page: Page) => masukSebagai(page, PERAN_TANPA_BACA_SEBAGIAN);
export const masukPetugasTransfer = (page: Page) => masukSebagai(page, PERAN_PETUGAS_TRANSFER);
export const masukAdjustmentOutlet = (page: Page) => masukSebagai(page, PERAN_ADJUSTMENT_OUTLET);
export const masukMetodeTanpaAkun = (page: Page) => masukSebagai(page, PERAN_METODE_TANPA_AKUN);
