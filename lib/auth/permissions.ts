/**
 * Permission dan kebutuhan izin per halaman.
 *
 * Sebelumnya nama permission ditulis langsung di sidebar, dan beberapa di
 * antaranya tidak memberi akses ke data halamannya:
 *   - grup menu inventaris memakai read-inventory-outlet dan
 *     read-inventory-gudang, sehingga menu tersembunyi walau pengguna berhak
 *     atas produk atau kategori. Kedua izin itu sah untuk membaca stok:
 *     GET /inventory menerima salah satu dari read-inventory,
 *     read-inventory-gudang, dan read-inventory-outlet (inventoryRoute.js),
 *     sehingga keduanya dipakai sebagai alternatif pada gate halaman stok
 *   - menu Pengiriman Stok memakai read-pengiriman-stok padahal endpointnya
 *     mewajibkan read-transfer-stok
 *   - banyak menu inventaris tanpa gate sama sekali, sehingga pengguna
 *     melihat menu lalu mendapat 403 saat halaman memuat data
 *
 * Peta di bawah diturunkan dari docs/kontrak/izin-halaman.md bagian 5: untuk setiap
 * halaman, izin yang benar-benar diwajibkan backend bagi endpoint yang
 * dipanggil halaman itu.
 */

/**
 * Nama permission yang dikenal web, sesuai route dan seed backend. Satu
 * sumber nama izin: gerbang rute, sidebar, dan aturan aksi di
 * features/<modul>/izin.ts merujuk ke sini. Yang tetap ditulis sebagai
 * teks hanya data template role (lib/roleTemplates.ts).
 */
import { ROLE_TEMPLATES } from "@/lib/roleTemplates";

export const IZIN = {
  // Izin ruang dan izin baca.
  dashboardOutlet: "read-dashboard-outlet",
  dashboardGudang: "read-dashboard-gudang",

  produk: "read-produk",
  kategori: "read-kategori",
  bahan: "read-bahan",
  inventory: "read-inventory",
  inventoryOutlet: "read-inventory-outlet",
  inventoryGudang: "read-inventory-gudang",
  location: "read-location",
  jurnalStok: "read-jurnal-stok",
  stockOpname: "read-stock-opname",
  stockAdjustment: "read-stock-adjustment",
  stockAdjustmentOutlet: "read-stock-adjustment-outlet",
  stockAdjustmentGudang: "read-stock-adjustment-gudang",
  pengajuanStok: "read-pengajuan-stok",
  transferStok: "read-transfer-stok",
  pembelianStok: "read-pembelian-stok",
  pembelianStokOutlet: "read-pembelian-stok-outlet",
  pembelianStokGudang: "read-pembelian-stok-gudang",

  penjualan: "read-penjualan",
  pembayaran: "read-pembayaran",
  akunKas: "read-akunkas",
  sesiKasir: "read-sesi-kasir",
  langganan: "read-langganan",
  /** Aksi Owner atas akun toko (B179 sampai B181); backend juga menuntut level Owner. */
  ubahAkun: "update-akun",
  laporan: "read-laporan",
  pelanggan: "read-pelanggan",
  membership: "read-membership",
  paketMembership: "read-paket-membership",
  // Seluruh diskon termasuk Non-Aktif (backend P93, butir 200, PW105).
  diskon: "read-diskon",
  booking: "read-booking",
  pajak: "read-pajak",
  bebanOperasional: "read-beban-operasional",
  kategoriBeban: "read-kategori-beban",
  aksesPos: "akses-pos",

  pengguna: "read-pengguna",
  role: "read-role",
  absensi: "read-absensi",
  buatAbsensi: "create-absensi",
  ubahAbsensi: "update-absensi",
  izinCuti: "read-izin-cuti",
  shift: "read-shift",
  polaRoster: "read-pola-roster",
  jadwalShift: "read-jadwal-shift",
  buatShift: "create-shift",
  ubahShift: "update-shift",
  hapusShift: "delete-shift",
  buatPolaRoster: "create-pola-roster",
  ubahPolaRoster: "update-pola-roster",
  hapusPolaRoster: "delete-pola-roster",
  buatJadwalShift: "create-jadwal-shift",
  ubahJadwalShift: "update-jadwal-shift",
  hapusJadwalShift: "delete-jadwal-shift",

  // Izin tulis halaman form: syarat gerbang rute di samping izin bacanya
  // (keputusan GR5a).
  buatPenjualan: "create-penjualan",
  buatPembayaran: "create-pembayaran",
  buatAkunKas: "create-akunkas",
  ubahAkunKas: "update-akunkas",
  buatBooking: "create-booking",
  ubahBooking: "update-booking",
  buatAset: "create-aset",
  ubahAset: "update-aset",
  buatTarif: "create-tarif",
  ubahTarif: "update-tarif",
  buatTipeAset: "create-tipe-aset",
  ubahTipeAset: "update-tipe-aset",
  hapusAset: "delete-aset",
  hapusTarif: "delete-tarif",
  hapusTipeAset: "delete-tipe-aset",
  buatMetodePembayaran: "create-metode-pembayaran",
  ubahMetodePembayaran: "update-metode-pembayaran",
  buatRole: "create-role",
  ubahRole: "update-role",
  hapusRole: "delete-role",
  buatProduk: "create-produk",
  ubahProduk: "update-produk",
  hapusProduk: "delete-produk",
  buatKategori: "create-kategori",
  ubahKategori: "update-kategori",
  hapusKategori: "delete-kategori",
  buatBahan: "create-bahan",
  ubahBahan: "update-bahan",
  hapusBahan: "delete-bahan",
  ubahStokMinimum: "update-inventory-minimum",
  opnameInventory: "opname-inventory",
  /** Masukkan barang master ke inventaris gudang (POST /inventory, PW69). */
  buatInventory: "create-inventory",
  /** Hapus barang gudang yang salah dimasukkan (DELETE /inventory/:id, PW78). */
  hapusInventory: "delete-inventory",
  buatStockOpname: "create-stock-opname",
  buatPengajuanStok: "create-pengajuan-stok",
  ubahPengajuanStok: "update-pengajuan-stok",
  buatTransferStok: "create-transfer-stok",
  buatBebanOperasional: "create-beban-operasional",
  buatPembelianStok: "create-pembelian-stok",
  buatPembelianStokOutlet: "create-pembelian-stok-outlet",
  buatPembelianStokGudang: "create-pembelian-stok-gudang",

  // Izin aksi di dalam halaman: tombol dan bagian mengikuti izin
  // endpoint-nya lewat features/<modul>/izin.ts (keputusan rancangan
  // butir 9 dan 14).
  ubahPenjualan: "update-penjualan",
  hapusPenjualan: "delete-penjualan",
  ubahPembayaran: "update-pembayaran",
  buatDiskon: "create-diskon",
  ubahDiskon: "update-diskon",
  buatPengguna: "create-pengguna",
  ubahPengguna: "update-pengguna",
  hapusPengguna: "delete-pengguna",
  bacaJurnalTransfer: "read-jurnal-transfer",
  buatJurnalTransfer: "create-jurnal-transfer",
  ubahJurnalTransfer: "update-jurnal-transfer",
  kelolaPerangkatKasir: "kelola-perangkat-kasir",
  buatPajak: "create-pajak",
  ubahPajak: "update-pajak",
  hapusPajak: "delete-pajak",
  buatPelanggan: "create-pelanggan",
  ubahPelanggan: "update-pelanggan",
  hapusPelanggan: "delete-pelanggan",
  buatMembership: "create-membership",
  ubahMembership: "update-membership",
  hapusMembership: "delete-membership",
  buatPaketMembership: "create-paket-membership",
  ubahPaketMembership: "update-paket-membership",
  hapusPaketMembership: "delete-paket-membership",
  hitungStockOpname: "submit-stock-opname",
  tinjauStockOpname: "review-stock-opname",
  kirimTransferStok: "approve-transfer-stok",
  batalTransferStok: "cancel-transfer-stok",
  terimaTransferStok: "receive-transfer-stok",
  setujuiPengajuanStok: "approve-pengajuan-stok",
  tolakPengajuanStok: "reject-pengajuan-stok",
  buatLocation: "create-location",
  ubahLocation: "update-location",
  ubahTenant: "update-tenant",
  ubahBebanOperasional: "update-beban-operasional",
  buatKategoriBeban: "create-kategori-beban",
  ubahKategoriBeban: "update-kategori-beban",
  hapusKategoriBeban: "delete-kategori-beban",
  ubahPembelianStok: "update-pembelian-stok",
  ubahPembelianStokOutlet: "update-pembelian-stok-outlet",
  ubahPembelianStokGudang: "update-pembelian-stok-gudang",
  hapusPembelianStok: "delete-pembelian-stok",
  hapusPembelianStokOutlet: "delete-pembelian-stok-outlet",
  hapusPembelianStokGudang: "delete-pembelian-stok-gudang",
} as const;

export type Izin = (typeof IZIN)[keyof typeof IZIN];

/**
 * Permission yang mengizinkan pengguna bekerja lintas outlet: melihat data
 * seluruh outlet tenant di ruang outlet (useCakupanLokasiOutlet) dan
 * mengajukan stok atas nama outlet lain (form pengajuan stok). Keputusan
 * pemilik proyek 22 September 2026: akses ditentukan role dan permission,
 * bukan nama role maupun lokasi pengguna.
 *
 * Ditetapkan backend sebagai akses-lintas-outlet (grup Location, B142).
 * Backend tidak memeriksanya, sehingga kunci outlet tetap di klien. Owner
 * menerimanya lewat seedOwnerPermission, General Manajer lewat templat
 * role, dan role lain lewat pengaturan role. Di MVP (satu outlet per
 * tenant) datanya sama dengan pengguna yang terkunci. Tipenya tetap boleh
 * null agar bolehLintasOutlet dan helper e2e tidak berubah.
 */
export const IZIN_LINTAS_OUTLET: string | null = "akses-lintas-outlet";

/** True bila pengguna memegang izin lintas outlet; selalu false bila izinnya null. */
export function bolehLintasOutlet(
  permissions: readonly string[],
  izin: string | null = IZIN_LINTAS_OUTLET,
): boolean {
  return izin !== null && permissions.includes(izin);
}

/**
 * Satu syarat gate: satu izin, atau array izin yang cukup dipenuhi salah
 * satunya, untuk endpoint yang menerima beberapa izin alternatif.
 */
export type SyaratIzin = Izin | readonly Izin[];

/**
 * Pembaca daftar aset, tarif, dan tipe aset: pemakai booking atau pengelola
 * salah satunya (GR6b, PW135), sama dengan IZIN_BACA_MASTER_BOOKING backend.
 * Backend juga menerima read-dashboard-outlet untuk GET /aset demi panel
 * Status Venue; laman daftar Aset sengaja tidak (keputusan Nizar, PW135).
 */
const BACA_MASTER_BOOKING: readonly Izin[] = [
  IZIN.booking,
  IZIN.buatBooking,
  IZIN.ubahBooking,
  IZIN.buatAset,
  IZIN.ubahAset,
  IZIN.hapusAset,
  IZIN.buatTarif,
  IZIN.ubahTarif,
  IZIN.hapusTarif,
  IZIN.buatTipeAset,
  IZIN.ubahTipeAset,
  IZIN.hapusTipeAset,
];

/** Pembaca metode pembayaran: kasir, pencatat pembayaran, atau pengelolanya (GR6b, PW135). */
const BACA_METODE_PEMBAYARAN: readonly Izin[] = [
  IZIN.aksesPos,
  IZIN.buatPenjualan,
  IZIN.buatPembayaran,
  IZIN.ubahPembayaran,
  IZIN.buatMetodePembayaran,
  IZIN.ubahMetodePembayaran,
];

/**
 * Izin yang dibutuhkan setiap halaman.
 *
 * Halaman ditampilkan bila pengguna memiliki SELURUH izin dalam daftar,
 * karena halaman memanggil semua endpoint itu saat dimuat. Daftar kosong
 * berarti halaman tidak memuat data berizin.
 *
 * Catatan: shift, pola roster, dan jadwal shift diperiksa per operasi di
 * route sejak backend ridho 02b5a60 (B139, B140), dan monitoring absensi
 * memeriksa read-absensi di route (B141). Laporan memeriksa
 * read-laporan sejak backend 465b438, dan pelanggan memeriksa read-pelanggan
 * sejak backend nizar 8dc6211; gate keduanya sudah dipasang lebih dulu
 * memakai permission yang ada di seed. Laman daftar aset, tarif, tipe aset,
 * dan metode pembayaran cukup salah satu izin pemakai atau pengelolanya,
 * seperti backend (P104, PW135). Laman Promo & Diskon memeriksa read-diskon
 * sejak backend 09f83db (P93, PW105).
 */
export const IZIN_HALAMAN: Record<string, readonly SyaratIzin[]> = {
  // Akar dan profil: tanpa data berizin.
  "/dashboard": [],
  "/dashboard/profil": [],

  // Outlet. Layout ruang outlet tidak menuntut izin dashboard; laman
  // Dashboard sendiri yang menuntutnya, sehingga pengguna tanpa izin itu
  // (template Guest) tetap dapat membuka laman lain ruang outlet (PW60).
  "/dashboard/outlet": [IZIN.dashboardOutlet],
  "/dashboard/outlet/penjualan": [IZIN.penjualan],
  // Pajak transaksi menentukan total (GET /pajak menerima read-pajak atau
  // akses-pos); dibuktikan trace akses/syarat-rute (25 November 2026).
  "/dashboard/outlet/penjualan/buatPenjualan": [
    [IZIN.produk, IZIN.aksesPos],
    IZIN.pelanggan,
    IZIN.buatPenjualan,
    [IZIN.pajak, IZIN.aksesPos],
  ],
  "/dashboard/outlet/penjualan/[id]": [IZIN.penjualan],
  "/dashboard/outlet/penjualan/[id]/pembayaran": [IZIN.penjualan, IZIN.buatPembayaran],
  "/dashboard/outlet/pengeluaran": [IZIN.bebanOperasional],
  // Kategori dan akun kas wajib untuk menyimpan (keputusan GR5a dan GR7a).
  "/dashboard/outlet/pengeluaran/catatBeban": [IZIN.kategoriBeban, IZIN.akunKas, IZIN.buatBebanOperasional],
  "/dashboard/outlet/keuangan/akunkas": [IZIN.akunKas],
  "/dashboard/outlet/keuangan/akunkas/buatAkunKas": [IZIN.buatAkunKas],
  "/dashboard/outlet/keuangan/akunkas/[id]/ubah": [IZIN.akunKas, IZIN.ubahAkunKas],
  // Izin per bagian di dalam halaman (keputusan DN1a).
  "/dashboard/outlet/keuangan/akunkas/pindahDana": [],
  "/dashboard/outlet/keuangan/mutasiArusKas": [IZIN.akunKas],
  "/dashboard/outlet/keuangan/ringkasanLabaRugi": [IZIN.laporan],
  "/dashboard/outlet/keuangan/arusKas": [IZIN.laporan],
  "/dashboard/outlet/keuangan/pembayaranMetode": [IZIN.laporan],
  // Mesin Kasir: kasir yang buka dan riwayat butuh read-sesi-kasir; panel
  // mesin kasir dan tutup dari web tambahan bagi pemegang kelola (keputusan
  // pemilik proyek, 7 November 2026; features/sesi-kasir/izin.ts).
  "/dashboard/outlet/keuangan/mesinKasir": [IZIN.sesiKasir],
  "/dashboard/outlet/keuangan/mesinKasir/[id]": [IZIN.sesiKasir],
  // Laporan Tutup Kasir per periode (PW10, B375): read-sesi-kasir, seperti
  // Mesin Kasir; buka-tutup-kasir hanya untuk aplikasi kasir.
  "/dashboard/outlet/keuangan/laporanTutupKasir": [IZIN.sesiKasir],
  "/dashboard/outlet/keuangan/laporanTutupKasir/[id]": [IZIN.sesiKasir],
  // Belanja Stok: pembelian di ruang yang diizinkan (izin umum untuk semua
  // ruang, atau izin per ruang yang dijumlahkan backend sesuai ruangnya, B116);
  // daftar lokasi mengisi pilihan filter lokasi penerima.
  "/dashboard/outlet/keuangan/belanjaStok": [
    [IZIN.pembelianStok, IZIN.pembelianStokOutlet, IZIN.pembelianStokGudang],
    IZIN.akunKas,
    IZIN.location,
  ],
  "/dashboard/outlet/pelanggan": [IZIN.pelanggan],
  // Tab Member menuntut read-membership; tab Paket read-paket-membership (MB1a).
  "/dashboard/outlet/membership": [[IZIN.membership, IZIN.paketMembership]],
  "/dashboard/outlet/reservasi": [IZIN.booking],
  "/dashboard/outlet/reservasi/buatReservasi": [IZIN.booking, IZIN.pelanggan, IZIN.buatBooking],
  // Master reservasi: cukup salah satu izin booking atau pengelola (GR6b).
  "/dashboard/outlet/reservasi/aset": [BACA_MASTER_BOOKING],
  "/dashboard/outlet/reservasi/aset/buatAset": [IZIN.buatAset],
  "/dashboard/outlet/reservasi/aset/[id]/edit": [IZIN.ubahAset],
  "/dashboard/outlet/reservasi/tarif": [BACA_MASTER_BOOKING],
  "/dashboard/outlet/reservasi/tarif/buatTarif": [IZIN.buatTarif],
  "/dashboard/outlet/reservasi/tarif/[id]/edit": [IZIN.ubahTarif],
  "/dashboard/outlet/reservasi/tipeAset": [BACA_MASTER_BOOKING],
  "/dashboard/outlet/reservasi/tipeAset/buatTipeAset": [IZIN.buatTipeAset],
  "/dashboard/outlet/reservasi/tipeAset/[id]/edit": [IZIN.ubahTipeAset],
  // Daftar lengkap, termasuk Non-Aktif, hanya bagi read-diskon (backend
  // 09f83db, P93; keputusan Nizar PW105). Layar kasir membaca diskon Aktif
  // lewat izin kasirnya (IZIN_BACA_DISKON, features/diskon/izin.ts).
  "/dashboard/outlet/diskon": [IZIN.diskon],
  "/dashboard/outlet/pengaturan": [],
  // Bukan menu sidebar: dibaca halaman pajak dan kartu indeks pengaturan.
  // GET /pajak menerima read-pajak atau akses-pos sejak backend fc29433.
  "/dashboard/outlet/pengaturan/pajak": [[IZIN.pajak, IZIN.aksesPos]],
  "/dashboard/outlet/pengaturan/metodePembayaran": [BACA_METODE_PEMBAYARAN],
  // Akun tujuan wajib saat membuat metode, sehingga read-akunkas ikut (GR7a).
  "/dashboard/outlet/pengaturan/metodePembayaran/buatMetodePembayaran": [IZIN.akunKas, IZIN.buatMetodePembayaran],
  "/dashboard/outlet/pengaturan/metodePembayaran/[id]": [IZIN.ubahMetodePembayaran],
  // Bukan menu sidebar: dibuka dari kartu indeks pengaturan (keputusan BO4a).
  "/dashboard/outlet/pengaturan/kategoriBeban": [IZIN.kategoriBeban],
  "/dashboard/outlet/pengaturan/roles": [IZIN.role],
  "/dashboard/outlet/pengaturan/roles/buatRole": [IZIN.role, IZIN.buatRole],
  "/dashboard/outlet/pengaturan/roles/buatRole/kostum": [IZIN.role, IZIN.buatRole],
  "/dashboard/outlet/pengaturan/roles/[id]/edit": [IZIN.role, IZIN.ubahRole],
  // Izin per bagian di dalam halaman (keputusan PO14a).
  "/dashboard/outlet/pengaturan/toko": [],
  // read-langganan dipegang Owner dan dapat diberikan ke role lain (B229),
  // menggantikan pengecualian role LG2a.
  "/dashboard/outlet/pengaturan/langganan": [IZIN.langganan],
  // Bukan menu sidebar (OA7, OA8a); level Owner diperiksa halaman dan kartunya.
  "/dashboard/outlet/pengaturan/akun": [IZIN.ubahAkun],
  "/dashboard/outlet/pengguna": [IZIN.pengguna, IZIN.role],

  // Inventaris outlet
  "/dashboard/outlet/inventaris/produk": [IZIN.produk],
  "/dashboard/outlet/inventaris/produk/buatProduk": [IZIN.kategori, IZIN.buatProduk],
  "/dashboard/outlet/inventaris/produk/[id]/edit": [IZIN.produk, IZIN.kategori, IZIN.ubahProduk],
  "/dashboard/outlet/inventaris/kategori": [IZIN.kategori],
  // Rute stok dan bahan baku outlet membaca outlet tenant lewat
  // /location/current, yang tidak menuntut read-location sejak backend B397
  // (P91); daftar lokasi hanya diminta pemegang lintas outlet (PW60).
  "/dashboard/outlet/inventaris/bahanBaku": [[IZIN.inventory, IZIN.inventoryOutlet]],
  // Lokasi outlet menentukan lokasi stok awal (trace akses/syarat-rute).
  "/dashboard/outlet/inventaris/bahanBaku/buatBahanBaku": [IZIN.location, IZIN.buatBahan],
  "/dashboard/outlet/inventaris/bahanBaku/[id]/edit": [IZIN.bahan, IZIN.ubahBahan],
  "/dashboard/outlet/inventaris/stok": [[IZIN.inventory, IZIN.inventoryOutlet]],
  "/dashboard/outlet/inventaris/stockOpname": [IZIN.stockOpname],
  "/dashboard/outlet/inventaris/stockOpname/buatStockOpname": [IZIN.buatStockOpname],
  "/dashboard/outlet/inventaris/stockOpname/[id]": [IZIN.stockOpname],
  "/dashboard/outlet/inventaris/stockAdjustment": [[IZIN.stockAdjustment, IZIN.stockAdjustmentOutlet]],
  "/dashboard/outlet/inventaris/stockAdjustment/[id]": [[IZIN.stockAdjustment, IZIN.stockAdjustmentOutlet]],
  "/dashboard/outlet/inventaris/jurnalStok": [IZIN.jurnalStok],
  "/dashboard/outlet/inventaris/pengajuanStok": [IZIN.pengajuanStok, IZIN.location],
  "/dashboard/outlet/inventaris/pengajuanStok/buatPengajuan": [IZIN.bahan, IZIN.location, IZIN.buatPengajuanStok],
  "/dashboard/outlet/inventaris/pengajuanStok/[id]": [IZIN.pengajuanStok],
  "/dashboard/outlet/inventaris/pengajuanStok/[id]/edit": [IZIN.pengajuanStok, IZIN.bahan, IZIN.location, IZIN.ubahPengajuanStok],
  "/dashboard/outlet/inventaris/penerimaanBarang": [IZIN.location, IZIN.transferStok],
  "/dashboard/outlet/inventaris/penerimaanBarang/[id]": [IZIN.transferStok],
  "/dashboard/outlet/inventaris/pengirimanBarang": [IZIN.transferStok],
  "/dashboard/outlet/inventaris/pengirimanBarang/[id]": [IZIN.transferStok],
  "/dashboard/outlet/inventaris/pengirimanBarang/[id]/edit": [IZIN.transferStok, IZIN.buatTransferStok],
  // Pembelian stok: daftar memakai cakupan lokasi outlet, detail membaca tipe
  // lokasi penerima dari locationID ter-populate (B112, penjaga ruang). Izin
  // umum atau izin ruangnya, seperti route backend (B116; aksi di
  // features/pembelian-stok/izin.ts).
  "/dashboard/outlet/inventaris/pembelianStok": [[IZIN.pembelianStok, IZIN.pembelianStokOutlet], IZIN.location],
  "/dashboard/outlet/inventaris/pembelianStok/[id]": [[IZIN.pembelianStok, IZIN.pembelianStokOutlet]],
  "/dashboard/outlet/inventaris/pembelianStok/catatPembelian": [
    IZIN.bahan,
    IZIN.akunKas,
    IZIN.location,
    [IZIN.buatPembelianStok, IZIN.buatPembelianStokOutlet],
  ],

  // Jadwal outlet: lokasi ruang menyaring shift dan pola per lokasi (B168).
  // Ruang outlet membacanya dari /location/current, yang cukup login sejak
  // backend B397, sehingga read-location tidak dituntut (PW64, keputusan
  // rancangan butir 29); ruang gudang tetap, karena memakai /location.
  // Tanpa read-jadwal-shift backend hanya mengirim jadwal sendiri (B140),
  // sehingga kalender karyawan ruang menuntutnya.
  "/dashboard/outlet/jadwal": [IZIN.pengguna, IZIN.jadwalShift, IZIN.shift],
  "/dashboard/outlet/jadwal/generate": [IZIN.pengguna, IZIN.shift, IZIN.polaRoster, IZIN.buatJadwalShift],
  "/dashboard/outlet/pola-roster": [IZIN.polaRoster, IZIN.shift],
  "/dashboard/outlet/shift": [IZIN.shift],
  // Rekap absensi per lokasi ruang (B358): locationID dari lokasi ruang,
  // seperti monitoring (keputusan rancangan butir 29).
  "/dashboard/outlet/rekap-absensi": [IZIN.absensi],

  // Gudang
  "/dashboard/gudang": [],
  "/dashboard/gudang/inventaris": [IZIN.location, [IZIN.inventory, IZIN.inventoryGudang], IZIN.bahan],
  "/dashboard/gudang/jurnalStok": [IZIN.jurnalStok, IZIN.location],
  "/dashboard/gudang/stockOpname": [IZIN.stockOpname],
  "/dashboard/gudang/stockOpname/buatStockOpname": [IZIN.location, IZIN.buatStockOpname],
  "/dashboard/gudang/stockOpname/[id]": [IZIN.stockOpname],
  "/dashboard/gudang/stockAdjustment": [[IZIN.stockAdjustment, IZIN.stockAdjustmentGudang]],
  "/dashboard/gudang/stockAdjustment/[id]": [[IZIN.stockAdjustment, IZIN.stockAdjustmentGudang]],
  "/dashboard/gudang/pengajuanStok": [IZIN.pengajuanStok],
  "/dashboard/gudang/pengajuanStok/[id]": [IZIN.pengajuanStok],
  "/dashboard/gudang/transferStok": [IZIN.transferStok],
  "/dashboard/gudang/transferStok/[id]": [IZIN.transferStok],
  "/dashboard/gudang/pembelianStok": [[IZIN.pembelianStok, IZIN.pembelianStokGudang], IZIN.location],
  "/dashboard/gudang/pembelianStok/[id]": [[IZIN.pembelianStok, IZIN.pembelianStokGudang]],
  "/dashboard/gudang/pembelianStok/catatPembelian": [
    IZIN.bahan,
    IZIN.akunKas,
    IZIN.location,
    [IZIN.buatPembelianStok, IZIN.buatPembelianStokGudang],
  ],
  "/dashboard/gudang/transferStok/[id]/edit": [IZIN.transferStok, IZIN.buatTransferStok],
  "/dashboard/gudang/pengirimanStok": [IZIN.transferStok],
  // Sama dengan Penerimaan Barang outlet: pemilih lokasi (trace akses/syarat-rute).
  "/dashboard/gudang/penerimaanStok": [IZIN.location, IZIN.transferStok],
  "/dashboard/gudang/penerimaanStok/[id]": [IZIN.transferStok],
  "/dashboard/gudang/jadwal": [IZIN.location, IZIN.pengguna, IZIN.jadwalShift, IZIN.shift],
  "/dashboard/gudang/jadwal/generate": [
    IZIN.location,
    IZIN.pengguna,
    IZIN.shift,
    IZIN.polaRoster,
    IZIN.buatJadwalShift,
  ],
  "/dashboard/gudang/shift": [IZIN.location, IZIN.shift],
  "/dashboard/gudang/pola-roster": [IZIN.location, IZIN.polaRoster, IZIN.shift],
  "/dashboard/gudang/pengguna": [IZIN.pengguna, IZIN.role],
  "/dashboard/gudang/pengaturan": [IZIN.location],
};

/**
 * Menentukan apakah sebuah halaman boleh ditampilkan.
 *
 * Setiap syarat di IZIN_HALAMAN wajib terpenuhi. Syarat berupa array
 * terpenuhi bila salah satu izin di dalamnya dimiliki.
 *
 * Owner memegang seluruh permission di backend (role level 100), sehingga
 * pemeriksaan berbasis daftar permission sudah mencakupnya tanpa perlu
 * memeriksa nama role.
 */
export function bolehBukaHalaman(href: string, dimiliki: string[]): boolean {
  const butuh = IZIN_HALAMAN[href];
  if (!butuh) return true;
  if (ditutupBagiBacaKeuangan(href, dimiliki)) return false;
  return penuhiSyarat(butuh, dimiliki);
}

/**
 * Izin peran baca keuangan (keputusan GR11a, pemilik proyek 6 Desember
 * 2026), sama dengan izin template Guest. Pengguna yang memegang
 * read-laporan dan seluruh izinnya ada di daftar ini hanya membuka rute
 * RUTE_BACA_KEUANGAN. Syarat read-laporan menjaga peran kostum yang hanya
 * memegang izin akun kas atau sesi kasir tetap membuka lamannya.
 */
export const IZIN_BACA_KEUANGAN: readonly string[] = [
  "read-akun",
  "read-tenant",
  IZIN.akunKas,
  IZIN.pembayaran,
  IZIN.penjualan,
  IZIN.laporan,
];

/** Benar bila pengguna memegang read-laporan dan seluruh izinnya izin baca keuangan (GR11a). */
export function hanyaBacaKeuangan(dimiliki: readonly string[]): boolean {
  return dimiliki.includes(IZIN.laporan) && dimiliki.every((izin) => IZIN_BACA_KEUANGAN.includes(izin));
}

/**
 * Satu-satunya rute yang dibuka peran baca keuangan (GR11a, pemilik proyek
 * 6 Desember 2026): Penjualan, Ringkasan Laba/Rugi, dan Profil. Pengaturan
 * Outlet, master reservasi, Akun Kas & Bank (termasuk Pindah Dana), Mutasi
 * Kas, Arus Kas, dan Pembayaran per Metode ditutup dari menu maupun
 * alamat langsung, walau izin bacanya dipegang. Kunci sama dengan
 * IZIN_HALAMAN; syarat izin tiap rute tetap berlaku.
 */
const RUTE_BACA_KEUANGAN = new Set([
  "/dashboard",
  "/dashboard/profil",
  "/dashboard/outlet/penjualan",
  "/dashboard/outlet/penjualan/[id]",
  "/dashboard/outlet/keuangan/ringkasanLabaRugi",
]);

function ditutupBagiBacaKeuangan(kunci: string | undefined, dimiliki: readonly string[]): boolean {
  if (hanyaBacaKeuangan(dimiliki) && !(kunci && RUTE_BACA_KEUANGAN.has(kunci))) return true;
  return Boolean(kunci && RUTE_TUTUP_KASIR.has(kunci) && peranKasir(dimiliki));
}

/**
 * Izin template Kasir (lib/roleTemplates.ts). Sejak GR12a (pemilik proyek,
 * 6 Desember 2026) Kasir memegang read-laporan hanya agar kartu dan grafik
 * Dashboard outlet lengkap; laman Laporan yang ikut terbuka tetap ditutup
 * bagi peran kasir, dan menunya disembunyikan. Sesi booking, reservasi, dan
 * membership terbuka penuh sesuai izinnya.
 */
const IZIN_TEMPLATE_KASIR: readonly string[] = ROLE_TEMPLATES.find((t) => t.id === "kasir")?.permissions ?? [];

const RUTE_TUTUP_KASIR = new Set([
  "/dashboard/outlet/keuangan/ringkasanLabaRugi",
  "/dashboard/outlet/keuangan/arusKas",
  "/dashboard/outlet/keuangan/pembayaranMetode",
]);

/**
 * Benar bila pengguna adalah peran kasir (GR12a): memegang akses-pos dan
 * read-laporan, dan seluruh izinnya ada di template Kasir. Syarat akses-pos
 * menjaga peran kostum pembaca laporan (misalnya read-laporan saja) tetap
 * membuka laman Laporan.
 */
export function peranKasir(dimiliki: readonly string[]): boolean {
  return (
    dimiliki.includes(IZIN.aksesPos) &&
    dimiliki.includes(IZIN.laporan) &&
    dimiliki.every((izin) => IZIN_TEMPLATE_KASIR.includes(izin))
  );
}

function penuhiSyarat(butuh: readonly SyaratIzin[], dimiliki: string[]): boolean {
  return butuh.every((syarat) =>
    typeof syarat === "string"
      ? dimiliki.includes(syarat)
      : syarat.some((i) => dimiliki.includes(i)),
  );
}

/** Kunci IZIN_HALAMAN yang memuat segmen berparameter, misalnya [id]. */
const POLA_HALAMAN = Object.keys(IZIN_HALAMAN)
  .filter((kunci) => kunci.includes("["))
  .map((kunci) => ({ kunci, bagian: kunci.split("/") }));

/**
 * Syarat izin sebuah rute nyata (hasil usePathname).
 *
 * Kunci yang cocok persis didahulukan, sehingga rute statis seperti
 * penjualan/buatPenjualan tidak pernah jatuh ke pola penjualan/[id]. Pola
 * hanya cocok bila jumlah segmennya sama. Rute yang tidak dikenal
 * mengembalikan undefined.
 */
export function syaratRute(pathname: string): readonly SyaratIzin[] | undefined {
  const kunci = kunciRute(pathname);
  return kunci ? IZIN_HALAMAN[kunci] : undefined;
}

/** Kunci IZIN_HALAMAN sebuah rute nyata, dengan aturan cocok syaratRute. */
function kunciRute(pathname: string): string | undefined {
  if (IZIN_HALAMAN[pathname]) return pathname;
  const bagian = pathname.split("/");
  return POLA_HALAMAN.find(
    (pola) =>
      pola.bagian.length === bagian.length &&
      pola.bagian.every((b, i) => (b.startsWith("[") ? bagian[i] !== "" : b === bagian[i])),
  )?.kunci;
}

/**
 * Menentukan apakah isi sebuah rute boleh dipasang; dipakai gerbang rute
 * di layout dashboard (keputusan GR1a). Halaman detail menuntut izin baca,
 * dan halaman form menuntut izin baca beserta izin tulisnya (GR5a).
 */
export function bolehBukaRute(pathname: string, dimiliki: string[]): boolean {
  const butuh = syaratRute(pathname);
  if (!butuh) return true;
  if (ditutupBagiBacaKeuangan(kunciRute(pathname), dimiliki)) return false;
  return penuhiSyarat(butuh, dimiliki);
}

/**
 * Syarat rute yang belum dipenuhi, untuk pesan 403 yang menyebut izin yang
 * kurang (pemilik proyek, 23 November 2026). Setiap butir berisi satu izin,
 * atau beberapa izin alternatif yang salah satunya cukup.
 */
export function syaratKurangRute(pathname: string, dimiliki: readonly string[]): (readonly string[])[] {
  const butuh = syaratRute(pathname) ?? [];
  return butuh
    .map((s) => (typeof s === "string" ? [s] : s))
    .filter((pilihan) => !pilihan.some((izin) => dimiliki.includes(izin)));
}

/**
 * Menentukan apakah sebuah grup menu boleh ditampilkan.
 *
 * Grup tidak punya halaman sendiri, sehingga terlihat bila pengguna berhak
 * atas setidaknya satu anaknya.
 */
export function bolehBukaGrup(hrefAnak: string[], dimiliki: string[]): boolean {
  return hrefAnak.some((h) => bolehBukaHalaman(h, dimiliki));
}