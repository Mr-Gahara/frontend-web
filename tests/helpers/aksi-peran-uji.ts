import type { Page } from "@playwright/test";
import type { Rekaman } from "./peran-uji";

/*
 * Pemindai tombol aksi per peran (PW73; docs/referensi/peta-uji-peran.md,
 * Tombol aksi per rute). Harapan diambil dari izin route backend `ridho`
 * `ec32023` (checkPermission di routes/<modul>Route.js, dibaca langsung),
 * bukan dari aturan izin web, sehingga gerbang tombol yang lupa atau salah
 * izin ikut tertangkap (pemilik proyek, 6 Desember 2026).
 *
 * Yang dipindai di setiap laman terbuka, di 1280 dan 390 px: tombol dan tautan
 * berlabel kata kerja aksi di isi laman (bukan sidebar, topbar, tab, atau
 * paginasi), ditambah butir menu titik tiga baris pertama dan menu lain di
 * luar baris (misalnya Unduh). Pemindai hanya membuka menu lalu menutupnya
 * dengan Escape; tidak ada butir menu atau tombol aksi yang diklik.
 */

export interface AturanAksi {
  /** Nama terakses kontrol (aria-label atau teks), dicocokkan penuh. */
  pola: RegExp;
  /**
   * Izin backend endpoint-nya; checkPermission backend menerima salah satunya
   * (middleware/authorizePermission.js, `some`). [] berarti cukup login.
   */
  izin: readonly string[];
  /** Endpoint dan routes/<berkas> backend sumber izinnya. */
  sumber: string;
  /**
   * Tampil tanpa bergantung data atau status (tombol kepala laman, Unduh):
   * peran yang memegang izinnya wajib melihatnya. Tanpa tanda ini kontrol
   * bergantung baris atau status, dan ketiadaannya tidak dinilai.
   */
  tetap?: boolean;
  /**
   * Hanya bagi pengguna tanpa ruang lokasi kerja: backend menolak staf
   * berlokasi kerja (arus kas tidak terikat lokasi, cab06a2), sehingga laman
   * menyembunyikan kontrolnya bagi mereka (PW75).
   */
  tanpaLokasiKerja?: boolean;
}

/** Kata kerja yang menandai kontrol aksi; kontrol lain (tautan data, filter, paginasi) tidak dinilai. */
export const POLA_AKSI =
  /^(Tambah|Buat|Catat|Masukkan|Edit|Ubah|Hapus|Batalkan|Batal|Setujui|Tolak|Unduh|Non-?aktifkan|Aktifkan|Finalisasi|Bayar|Terima|Kirim|Void|Ajukan|Pindah|Daftarkan|Generate|Simpan|Sesuaikan|Submit|Proses|Tandai|Lepas|Izinkan|Cabut|Revisi|Kosongkan|Selesai|Tutup|Buka|Perpanjang|Atur|Salin|Cetak|Ganti|Berhenti|Hentikan|PDF|Excel|CSV)(kan)?\b/i;

const a = (pola: RegExp, izin: readonly string[], sumber: string, tetap = false): AturanAksi => ({
  pola,
  izin,
  sumber,
  ...(tetap ? { tetap } : {}),
});

/**
 * Kontrol tanpa endpoint: navigasi kembali, baris isian form, sakelar isian,
 * dan pil penyaring. Siapa pun yang boleh membuka lamannya boleh memakainya.
 */
const TANPA_ENDPOINT = (pola: RegExp, apa: string) => a(pola, [], `tanpa endpoint: ${apa}`);
const BATAL = TANPA_ENDPOINT(/^(Batal|Batalkan)$/, "kembali tanpa menyimpan");
const HAPUS_AKUN_PUBLIK = TANPA_ENDPOINT(/^Hapus Akun dan Data$/, "tautan ke laman publik /hapus-akun (PW87)");

/** Izin per ruang yang diterima route lalu disaring service (utils/izinRuang.js). */
const ruang = (aksi: string, modul: string, r: "outlet" | "gudang") => [`${aksi}-${modul}`, `${aksi}-${modul}-${r}`];

const UNDUH = (izin: readonly string[], sumber: string) => a(/^Unduh$/, izin, `GET ${sumber}?format`, true);
const FORMAT = (izin: readonly string[], sumber: string) => a(/^(PDF|Excel|CSV)$/, izin, `GET ${sumber}?format`, true);
const RESERVASI_KEPALA = a(/^Buat Reservasi Baru$/, ["create-booking"], "POST /sesibooking (sesiBookingRoute.js)", true);

const O = "/dashboard/outlet";
const G = "/dashboard/gudang";

/**
 * Aturan per rute IZIN_HALAMAN, dibaca dari routes/<modul>Route.js backend
 * `ec32023` (keluaran checkPermission per METHOD dan path). Rute tanpa entri
 * tidak punya kontrol aksi di isi lamannya.
 */
export const PETA_AKSI: Record<string, AturanAksi[]> = {
  "/dashboard/profil": [a(/^Simpan Data Diri$/, [], "PUT /pengguna/:id, checkPermissionOrSelf (profil sendiri)", true)],

  [`${O}/penjualan`]: [
    UNDUH(["read-penjualan"], "/penjualan"),
    a(/^Buat Penjualan$/, ["create-penjualan"], "POST /penjualan", true),
  ],
  [`${O}/penjualan/buatPenjualan`]: [
    TANPA_ENDPOINT(/^Tambah Item$/, "baris isian"),
    BATAL,
    a(/^Buat Penjualan$/, ["create-penjualan"], "POST /penjualan", true),
  ],
  [`${O}/penjualan/[id]/pembayaran`]: [a(/^(Bayar Uang Pas|Proses Pembayaran)$/, ["create-pembayaran"], "POST /pembayaran")],

  [`${O}/pengeluaran`]: [
    UNDUH(["read-beban-operasional"], "/bebanoperasional"),
    a(/^Catat Beban$/, ["create-beban-operasional"], "POST /bebanoperasional", true),
  ],
  [`${O}/pengeluaran/catatBeban`]: [BATAL, a(/^Simpan Beban$/, ["create-beban-operasional"], "POST /bebanoperasional", true)],

  [`${O}/keuangan/akunkas`]: [
    a(/^Pindah Dana$/, ["create-jurnal-transfer"], "POST /jurnaltransfer", true),
    a(/^Tambah Akun$/, ["create-akunkas"], "POST /akunkas", true),
    a(/^Ubah .+/, ["update-akunkas"], "PUT /akunkas/:id"),
  ],
  [`${O}/keuangan/akunkas/buatAkunKas`]: [BATAL, a(/^Simpan Akun Kas$/, ["create-akunkas"], "POST /akunkas", true)],
  [`${O}/keuangan/akunkas/[id]/ubah`]: [
    BATAL,
    a(/^(Simpan Perubahan|Aktifkan Kembali|Nonaktifkan.*)$/, ["update-akunkas"], "PUT /akunkas/:id"),
  ],
  [`${O}/keuangan/akunkas/pindahDana`]: [
    a(/^Batalkan transfer$/, ["update-jurnal-transfer"], "PUT /jurnaltransfer/:id (VOID)"),
    a(/^Pindahkan Dana$/, ["create-jurnal-transfer"], "POST /jurnaltransfer", true),
  ],
  [`${O}/keuangan/mutasiArusKas`]: [UNDUH(["read-akunkas"], "/akunkas/mutasi")],
  [`${O}/keuangan/ringkasanLabaRugi`]: [FORMAT(["read-laporan"], "/laporan/laba-rugi")],
  [`${O}/keuangan/arusKas`]: [FORMAT(["read-laporan"], "/laporan/arus-kas")],
  [`${O}/keuangan/pembayaranMetode`]: [FORMAT(["read-laporan"], "/laporan/pembayaran-per-metode")],
  [`${O}/keuangan/mesinKasir`]: [
    a(/^Tambah mesin kasir$/, ["kelola-perangkat-kasir"], "POST /sesikasir/perangkat"),
    a(/^(Ubah nama dan laci|Berhenti jadi mesin kasir)$/, ["kelola-perangkat-kasir"], "POST dan DELETE /sesikasir/perangkat"),
    a(/^Tutup kasir( dari web)?$/, ["kelola-perangkat-kasir"], "POST /sesikasir/:id/tutup"),
  ],
  [`${O}/keuangan/mesinKasir/[id]`]: [a(/^Tutup kasir dari web$/, ["kelola-perangkat-kasir"], "POST /sesikasir/:id/tutup")],
  [`${O}/keuangan/laporanTutupKasir/[id]`]: [
    a(/^Cetak struk$/, ["read-sesi-kasir", "buka-tutup-kasir"], "GET /sesikasir/periode/:id"),
    FORMAT(["read-sesi-kasir", "buka-tutup-kasir"], "/sesikasir/periode/:id"),
  ],
  [`${O}/keuangan/belanjaStok`]: [
    UNDUH(ruang("read", "pembelian-stok", "outlet"), "/pembelianstok"),
    a(/^Buka pembelian .+ di ruang gudang$/, ruang("read", "pembelian-stok", "gudang"), "GET /pembelianstok/:id (izinRuang.js)"),
  ],
  [`${O}/pengaturan/pajak`]: [
    a(/^Tambah Pajak$/, ["create-pajak"], "POST /pajak", true),
    a(/^Edit$/, ["update-pajak"], "PUT /pajak/:id"),
    a(/^Hapus$/, ["delete-pajak"], "DELETE /pajak/:id"),
  ],
  [`${O}/pengaturan/metodePembayaran`]: [
    a(/^Tambah Metode$/, ["create-metode-pembayaran"], "POST /metodepembayaran", true),
    a(/^(Edit|Aktifkan|Non-?aktifkan)$/i, ["update-metode-pembayaran"], "PUT /metodepembayaran/:id"),
  ],
  [`${O}/pengaturan/metodePembayaran/buatMetodePembayaran`]: [
    BATAL,
    a(/^Simpan Metode$/, ["create-metode-pembayaran"], "POST /metodepembayaran", true),
  ],
  [`${O}/pengaturan/metodePembayaran/[id]`]: [
    BATAL,
    a(/^Simpan Perubahan$/, ["update-metode-pembayaran"], "PUT /metodepembayaran/:id"),
  ],
  [`${O}/pengaturan/kategoriBeban`]: [
    a(/^Tambah Kategori$/, ["create-kategori-beban"], "POST /kategoribeban", true),
    a(/^Ganti nama$/, ["update-kategori-beban"], "PUT /kategoribeban/:id"),
    a(/^Hapus$/, ["delete-kategori-beban"], "DELETE /kategoribeban/:id"),
  ],

  [`${O}/pelanggan`]: [
    a(/^Simpan Pelanggan$/, ["create-pelanggan"], "POST /pelanggan"),
    a(/^Edit$/, ["update-pelanggan"], "PUT /pelanggan/:id"),
    a(/^Hapus$/, ["delete-pelanggan"], "DELETE /pelanggan/:id"),
  ],
  [`${O}/membership`]: [
    a(/^Daftarkan Member$/, ["create-membership"], "POST /membership"),
    a(/^Tambah Paket$/, ["create-paket-membership"], "POST /paketmembership"),
  ],

  [`${O}/reservasi`]: [RESERVASI_KEPALA],
  [`${O}/reservasi/buatReservasi`]: [
    RESERVASI_KEPALA,
    TANPA_ENDPOINT(/^Tambah Fasilitas Lain$/, "baris isian"),
    a(/^Proses & Buat Tagihan$/, ["create-booking"], "POST /sesibooking", true),
    BATAL,
  ],
  [`${O}/reservasi/aset`]: [
    RESERVASI_KEPALA,
    a(/^Tambah Aset Baru$/, ["create-aset"], "POST /aset", true),
    a(/^Edit$/, ["update-aset"], "PUT /aset/:id"),
    a(/^Hapus$/, ["delete-aset"], "DELETE /aset/:id"),
  ],
  [`${O}/reservasi/aset/buatAset`]: [RESERVASI_KEPALA, BATAL, a(/^Simpan Aset Baru$/, ["create-aset"], "POST /aset", true)],
  [`${O}/reservasi/aset/[id]/edit`]: [RESERVASI_KEPALA, BATAL, a(/^Simpan Perubahan$/, ["update-aset"], "PUT /aset/:id")],
  [`${O}/reservasi/tarif`]: [
    RESERVASI_KEPALA,
    a(/^Tambah Tarif$/, ["create-tarif"], "POST /tarif", true),
    a(/^Edit$/, ["update-tarif"], "PUT /tarif/:id"),
    a(/^Hapus$/, ["delete-tarif"], "DELETE /tarif/:id"),
  ],
  [`${O}/reservasi/tarif/buatTarif`]: [RESERVASI_KEPALA, BATAL, a(/^Simpan Tarif$/, ["create-tarif"], "POST /tarif", true)],
  [`${O}/reservasi/tarif/[id]/edit`]: [RESERVASI_KEPALA, BATAL, a(/^Simpan Perubahan$/, ["update-tarif"], "PUT /tarif/:id")],
  [`${O}/reservasi/tipeAset`]: [
    RESERVASI_KEPALA,
    a(/^Tambah Kategori$/, ["create-tipe-aset"], "POST /tipeaset", true),
    a(/^Edit$/, ["update-tipe-aset"], "PUT /tipeaset/:id"),
    a(/^Hapus$/, ["delete-tipe-aset"], "DELETE /tipeaset/:id"),
  ],
  [`${O}/reservasi/tipeAset/buatTipeAset`]: [
    RESERVASI_KEPALA,
    BATAL,
    a(/^Simpan Kategori Aset$/, ["create-tipe-aset"], "POST /tipeaset", true),
  ],
  [`${O}/reservasi/tipeAset/[id]/edit`]: [
    RESERVASI_KEPALA,
    BATAL,
    a(/^Simpan Perubahan$/, ["update-tipe-aset"], "PUT /tipeaset/:id"),
  ],
  [`${O}/diskon`]: [
    a(/^Tambah Diskon$/, ["create-diskon"], "POST /diskon", true),
    a(/^(Edit|Aktifkan|Non-?aktifkan)$/i, ["update-diskon"], "PUT /diskon/:id"),
  ],

  [`${O}/pengaturan/roles`]: [
    a(/^Tambah Posisi$/, ["create-role"], "POST /role", true),
    a(/^Edit$/, ["update-role"], "PUT /role/:id"),
    a(/^Hapus$/, ["delete-role"], "DELETE /role/:id"),
  ],
  [`${O}/pengaturan/roles/buatRole`]: [a(/^Buat Kustom$/, ["create-role"], "POST /role", true)],
  [`${O}/pengaturan/roles/buatRole/kostum`]: [BATAL, a(/^Buat Posisi$/, ["create-role"], "POST /role", true)],
  [`${O}/pengaturan/roles/[id]/edit`]: [
    TANPA_ENDPOINT(/^Kosongkan Grup$/, "isian izin"),
    BATAL,
    a(/^Simpan Perubahan$/, ["update-role"], "PUT /role/:id"),
  ],
  [`${O}/pengaturan/toko`]: [
    a(/^Simpan (Profil Toko|Jam Buka)$/, ["update-tenant"], "PUT /tenant/:id"),
    TANPA_ENDPOINT(/^Buka 24 jam.*/, "sakelar isian jam buka"),
    a(/^Simpan Lokasi Outlet$/, ["update-location"], "PUT /location/:id"),
    HAPUS_AKUN_PUBLIK,
  ],
  [`${O}/pengaturan/akun`]: [
    a(/^(Ubah email|Ubah password|Hapus akun)$/, ["update-akun"], "PUT dan DELETE /akun/profil"),
    HAPUS_AKUN_PUBLIK,
  ],
  [`${O}/pengguna`]: [
    a(/^Tambah Pengguna$/, ["create-pengguna"], "POST /pengguna/register-pengguna", true),
    a(/^Edit$/, ["update-pengguna"], "PUT /pengguna/:id"),
    a(/^Hapus$/, ["delete-pengguna"], "DELETE /pengguna/:id"),
  ],

  [`${O}/inventaris/produk`]: [
    a(/^Tambah Produk$/, ["create-produk"], "POST /produk", true),
    a(/^Edit Produk$/, ["update-produk"], "PUT /produk/:id"),
    a(/^Hapus Produk$/, ["delete-produk"], "DELETE /produk/:id"),
  ],
  [`${O}/inventaris/produk/buatProduk`]: [
    TANPA_ENDPOINT(/^Tambah Bahan$/, "baris resep"),
    BATAL,
    a(/^Simpan Produk Baru$/, ["create-produk"], "POST /produk", true),
  ],
  [`${O}/inventaris/produk/[id]/edit`]: [
    TANPA_ENDPOINT(/^Tambah Bahan$/, "baris resep"),
    BATAL,
    a(/^Simpan Perubahan$/, ["update-produk"], "PUT /produk/:id"),
  ],
  [`${O}/inventaris/kategori`]: [
    a(/^Tambah Kategori$/, ["create-kategori"], "POST /kategori", true),
    a(/^Edit$/, ["update-kategori"], "PUT /kategori/:id"),
    a(/^Hapus$/, ["delete-kategori"], "DELETE /kategori/:id"),
  ],
  [`${O}/inventaris/bahanBaku`]: [
    a(/^Tambah Bahan Baru$/, ["create-bahan"], "POST /bahanbaku", true),
    a(/^Edit$/, ["update-bahan"], "PUT /bahanbaku/:id"),
    a(/^Hapus$/, ["delete-bahan"], "DELETE /bahanbaku/:id"),
  ],
  [`${O}/inventaris/bahanBaku/buatBahanBaku`]: [
    TANPA_ENDPOINT(/^Tambah Kemasan$/, "baris kemasan"),
    BATAL,
    a(/^Simpan Bahan Baku$/, ["create-bahan"], "POST /bahanbaku", true),
  ],
  [`${O}/inventaris/bahanBaku/[id]/edit`]: [
    TANPA_ENDPOINT(/^Tambah Kemasan$/, "baris kemasan"),
    BATAL,
    a(/^Simpan Perubahan$/, ["update-bahan"], "PUT /bahanbaku/:id"),
  ],
  [`${O}/inventaris/stok`]: [
    UNDUH(ruang("read", "inventory", "outlet"), "/inventory"),
    a(/^Ubah batas minimum$/, ["update-inventory-minimum"], "PATCH /inventory/:id/minimum-stok"),
    a(/^Sesuaikan stok$/, ["opname-inventory"], "POST /inventory/:id/opname"),
  ],
  [`${O}/inventaris/stockOpname`]: [
    UNDUH(["read-stock-opname"], "/stockopname"),
    a(/^Buat Opname Baru$/, ["create-stock-opname"], "POST /stockopname"),
  ],
  [`${O}/inventaris/stockOpname/buatStockOpname`]: [
    BATAL,
    a(/^Buat Draft & Mulai Opname$/, ["create-stock-opname"], "POST /stockopname", true),
  ],
  [`${O}/inventaris/stockAdjustment`]: [UNDUH(ruang("read", "stock-adjustment", "outlet"), "/stockopname/adjustments")],
  [`${O}/inventaris/jurnalStok`]: [UNDUH(["read-jurnal-stok"], "/jurnalstok")],
  [`${O}/inventaris/pengajuanStok`]: [
    a(/^Buat Pengajuan Baru$/, ["create-pengajuan-stok"], "POST /pengajuanstok", true),
    TANPA_ENDPOINT(/^Selesai$/, "pil penyaring status"),
  ],
  [`${O}/inventaris/pengajuanStok/buatPengajuan`]: [
    TANPA_ENDPOINT(/^(Tambah Baris|Hapus baris.*)$/, "baris isian"),
    BATAL,
    a(/^Simpan sebagai Draft$/, ["create-pengajuan-stok"], "POST /pengajuanstok", true),
  ],
  [`${O}/inventaris/pembelianStok`]: [
    a(/^Catat Pembelian$/, ruang("create", "pembelian-stok", "outlet"), "POST /pembelianstok (izinRuang.js)", true),
  ],
  [`${O}/inventaris/pembelianStok/[id]`]: [
    a(/^Ubah Info$/, ruang("update", "pembelian-stok", "outlet"), "PUT /pembelianstok/:id (izinRuang.js)"),
    a(/^Hapus$/, ruang("delete", "pembelian-stok", "outlet"), "DELETE /pembelianstok/:id (izinRuang.js)"),
  ],
  [`${O}/inventaris/pembelianStok/catatPembelian`]: [
    TANPA_ENDPOINT(/^(Tambah Barang|Hapus barang baris.*)$/, "baris isian"),
    BATAL,
    a(/^Simpan Pembelian$/, ruang("create", "pembelian-stok", "outlet"), "POST /pembelianstok (izinRuang.js)", true),
  ],

  [`${O}/jadwal`]: [a(/^Tambah Manual$/, ["create-jadwal-shift"], "POST /jadwalshift")],
  [`${O}/jadwal/generate`]: [BATAL],
  [`${O}/pola-roster`]: [
    a(/^Buat Pola Roster$/, ["create-pola-roster"], "POST /polaroster", true),
    a(/^Edit Pola$/, ["update-pola-roster"], "PUT /polaroster/:id"),
    a(/^Hapus Pola$/, ["delete-pola-roster"], "DELETE /polaroster/:id"),
  ],
  [`${O}/shift`]: [
    a(/^Tambah Master Shift$/, ["create-shift"], "POST /shift", true),
    a(/^Edit Shift$/, ["update-shift"], "PUT /shift/:id"),
    a(/^Non-?Aktifkan$/i, ["delete-shift"], "DELETE /shift/:id (menonaktifkan)"),
  ],
  [`${O}/rekap-absensi`]: [FORMAT(["read-absensi"], "/absensi/rekap")],

  [`${G}/inventaris`]: [
    UNDUH(ruang("read", "inventory", "gudang"), "/inventory"),
    a(/^Masukkan Master Data$/, ["create-inventory"], "POST /inventory (PW69)", true),
    a(/^Ubah batas minimum$/, ["update-inventory-minimum"], "PATCH /inventory/:id/minimum-stok"),
    a(/^Sesuaikan stok$/, ["opname-inventory"], "POST /inventory/:id/opname"),
    a(/^Hapus dari gudang$/, ["delete-inventory"], "DELETE /inventory/:id, hanya baris stok 0 (PW78)"),
  ],
  [`${G}/jurnalStok`]: [UNDUH(["read-jurnal-stok"], "/jurnalstok")],
  [`${G}/stockOpname`]: [
    UNDUH(["read-stock-opname"], "/stockopname"),
    a(/^Buat Opname Gudang$/, ["create-stock-opname"], "POST /stockopname"),
  ],
  [`${G}/stockOpname/buatStockOpname`]: [
    BATAL,
    a(/^Buat Draft & Mulai Opname$/, ["create-stock-opname"], "POST /stockopname", true),
  ],
  [`${G}/stockAdjustment`]: [UNDUH(ruang("read", "stock-adjustment", "gudang"), "/stockopname/adjustments")],
  [`${G}/pengajuanStok`]: [TANPA_ENDPOINT(/^Selesai$/, "pil penyaring status")],
  [`${G}/pengajuanStok/[id]`]: [a(/^Buat Surat Jalan$/, ["create-transfer-stok"], "POST /transferstok")],
  [`${G}/pembelianStok`]: [
    a(/^Catat Pembelian$/, ruang("create", "pembelian-stok", "gudang"), "POST /pembelianstok (izinRuang.js)", true),
  ],
  [`${G}/pembelianStok/[id]`]: [
    a(/^Ubah Info$/, ruang("update", "pembelian-stok", "gudang"), "PUT /pembelianstok/:id (izinRuang.js)"),
    a(/^Hapus$/, ruang("delete", "pembelian-stok", "gudang"), "DELETE /pembelianstok/:id (izinRuang.js)"),
  ],
  [`${G}/pembelianStok/catatPembelian`]: [
    TANPA_ENDPOINT(/^(Tambah Barang|Hapus barang baris.*)$/, "baris isian"),
    BATAL,
    a(/^Simpan Pembelian$/, ruang("create", "pembelian-stok", "gudang"), "POST /pembelianstok (izinRuang.js)", true),
  ],
  [`${G}/jadwal`]: [a(/^Tambah Manual$/, ["create-jadwal-shift"], "POST /jadwalshift")],
  [`${G}/jadwal/generate`]: [BATAL],
  [`${G}/shift`]: [
    a(/^Tambah Master Shift$/, ["create-shift"], "POST /shift", true),
    a(/^Edit Shift$/, ["update-shift"], "PUT /shift/:id"),
    a(/^Non-?Aktifkan$/i, ["delete-shift"], "DELETE /shift/:id (menonaktifkan)"),
  ],
  [`${G}/pola-roster`]: [
    a(/^Buat Pola Roster$/, ["create-pola-roster"], "POST /polaroster", true),
    a(/^Edit Pola$/, ["update-pola-roster"], "PUT /polaroster/:id"),
    a(/^Hapus Pola$/, ["delete-pola-roster"], "DELETE /polaroster/:id"),
  ],
  [`${G}/pengguna`]: [
    a(/^Tambah Pengguna$/, ["create-pengguna"], "POST /pengguna/register-pengguna", true),
    a(/^Edit$/, ["update-pengguna"], "PUT /pengguna/:id"),
    a(/^Hapus$/, ["delete-pengguna"], "DELETE /pengguna/:id"),
  ],
  [`${G}/pengaturan`]: [a(/^Simpan Perubahan$/, ["update-location"], "PUT /location/:id")],
};

interface Kontrol {
  nama: string;
  asal: "laman" | "menu";
}

const ISI = "main > div.overflow-y-auto";

/**
 * Mengumpulkan kontrol aksi yang tampil di isi laman, lalu membuka menu titik
 * tiga baris pertama dan setiap menu di luar baris untuk membaca butirnya.
 */
async function kumpulkanKontrol(page: Page): Promise<Kontrol[]> {
  const { kontrol, menu } = await page.locator(ISI).first().evaluate((isi) => {
    const tampil = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
    };
    const namaDari = (el: Element) =>
      (el.getAttribute("aria-label") || (el as HTMLElement).innerText || el.textContent || "").replace(/\s+/g, " ").trim();
    const kontrol: string[] = [];
    const menu: number[] = [];
    let barisDiambil = false;
    let i = 0;
    for (const el of isi.querySelectorAll("button, a[href], [role='button']")) {
      if (!tampil(el)) continue;
      if (el.closest("[role='tablist'], [role='tab'], nav, [data-sidebar], [role='dialog']")) continue;
      if (el.getAttribute("aria-haspopup") === "menu") {
        const diBaris = !!el.closest("tr, [data-kartu], li");
        if (diBaris && barisDiambil) continue;
        if (diBaris) barisDiambil = true;
        el.setAttribute("data-pindai-menu", String(i));
        menu.push(i++);
        continue;
      }
      kontrol.push(namaDari(el));
    }
    return { kontrol, menu };
  });
  const hasil: Kontrol[] = kontrol.map((nama) => ({ nama, asal: "laman" }));
  for (const i of menu) {
    const pemicu = page.locator(`[data-pindai-menu="${i}"]`);
    await pemicu.click();
    const daftar = page.getByRole("menu").last();
    await daftar.waitFor({ state: "visible", timeout: 5_000 }).catch(() => undefined);
    const butir = await daftar
      .getByRole("menuitem")
      .evaluateAll((xs) => xs.map((x) => ((x as HTMLElement).innerText || "").replace(/\s+/g, " ").trim()))
      .catch(() => [] as string[]);
    hasil.push(...butir.map((nama) => ({ nama, asal: "menu" as const })));
    await page.keyboard.press("Escape");
    await daftar.waitFor({ state: "hidden", timeout: 5_000 }).catch(() => undefined);
  }
  // Kontrol bernama sama di banyak baris (Edit, Hapus) dinilai sekali per laman.
  const unik = new Map(hasil.map((k) => [`${k.asal}:${k.nama}`, k]));
  return [...unik.values()].filter((k) => k.nama && POLA_AKSI.test(k.nama));
}

export interface HasilAksi {
  salah: string[];
  /** Aturan yang pernah terlihat, untuk menyebut aturan yang tidak teramati. */
  teramati: Set<AturanAksi>;
  /** Kontrol aksi tanpa aturan, per rute (bahan memetakan). */
  belumDipetakan: Map<string, Set<string>>;
}

/**
 * Memindai setiap rute: kontrol aksi yang tampil harus cocok dengan satu
 * aturan rutenya dan dipegang izinnya; aturan `tetap` yang izinnya dipegang
 * wajib tampil. Diperiksa di 1280 px lalu 390 px tanpa memuat ulang laman.
 */
export async function periksaAksi(
  page: Page,
  opsi: {
    rute: readonly string[];
    alamat: (rute: string) => string;
    dimiliki: readonly string[];
    rekaman: Rekaman;
    /** Pengguna memegang ruang lokasi kerja (ruangKerja bukan null). */
    berlokasiKerja?: boolean;
  },
): Promise<HasilAksi> {
  const salah: string[] = [];
  const teramati = new Set<AturanAksi>();
  const belumDipetakan = new Map<string, Set<string>>();
  const pegang = (a: AturanAksi) =>
    !(a.tanpaLokasiKerja && opsi.berlokasiKerja) && (a.izin.length === 0 || a.izin.some((x) => opsi.dimiliki.includes(x)));
  for (const rute of opsi.rute) {
    const alamat = opsi.alamat(rute);
    const aturan = PETA_AKSI[rute] ?? [];
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(alamat, { waitUntil: "commit" });
    await page.waitForLoadState("networkidle");
    // Jangkar positif sebelum menilai ketiadaan (pola baris 184, inti/pengujian.md).
    await page.locator(`${ISI} h1`).first().waitFor({ state: "visible", timeout: 10_000 }).catch(() => undefined);
    for (const lebar of [1280, 390]) {
      if (lebar !== 1280) {
        await page.setViewportSize({ width: lebar, height: 844 });
        await page.waitForTimeout(300);
        await page.waitForLoadState("networkidle");
      }
      const sebelum = salah.length;
      const kontrol = await kumpulkanKontrol(page);
      const terlihat = new Set<AturanAksi>();
      for (const k of kontrol) {
        const a = aturan.find((x) => x.pola.test(k.nama));
        if (!a) {
          if (!belumDipetakan.has(rute)) belumDipetakan.set(rute, new Set());
          belumDipetakan.get(rute)!.add(`${k.asal}: ${k.nama}`);
          salah.push(`${rute} ${lebar}px: "${k.nama}" (${k.asal}) belum dipetakan`);
          continue;
        }
        terlihat.add(a);
        teramati.add(a);
        if (!pegang(a)) {
          const sebab = a.tanpaLokasiKerja && opsi.berlokasiKerja ? "bagi staf berlokasi kerja" : `tanpa ${a.izin.join(" atau ")}`;
          salah.push(`${rute} ${lebar}px: "${k.nama}" tampil ${sebab} (${a.sumber})`);
        }
      }
      for (const a of aturan) {
        if (a.tetap && pegang(a) && !terlihat.has(a)) {
          salah.push(`${rute} ${lebar}px: ${a.pola} tidak tampil, padahal ${a.izin.join(" atau ") || "cukup login"}`);
        }
      }
      const baru = salah.slice(sebelum);
      opsi.rekaman.tambah({
        jenis: "aksi",
        rute,
        alamat: `${alamat} ${lebar}px`,
        harapan: aturan.length
          ? aturan.map((a) => `${a.pola.source} [${a.izin.join("|") || "login"}]${a.tetap ? " tetap" : ""}${a.tanpaLokasiKerja ? " tanpa lokasi kerja" : ""}`).join("; ")
          : "tanpa kontrol aksi",
        hasil: [...new Set(kontrol.map((k) => k.nama))].join(", ") || "tanpa kontrol aksi",
        cocok: baru.length === 0,
        catatan: baru.join("; "),
        foto: baru.length ? await opsi.rekaman.foto(page, `aksi-${rute}-${lebar}`) : "",
      });
    }
  }
  return { salah, teramati, belumDipetakan };
}
