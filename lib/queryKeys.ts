/**
 * Kunci cache React Query.
 *
 * Sebelumnya kunci ditulis campur: 61 tempat memakai array literal dan 151
 * memakai factory, dengan penamaan yang tidak seragam. Akibatnya beberapa
 * cache terpisah walau datanya sama, sehingga invalidasi meleset:
 *   - ["lokasi", "outlet-only"], ["lokasi-current-active-tenant"], dan
 *     queryKeys.lokasi adalah tiga cache berbeda untuk data lokasi yang sama
 *   - invalidasi ["inventory"] tidak membatalkan ["inventory", { locationID }]
 *
 * Struktur di bawah memakai pola hierarkis: setiap domain punya akar `semua`,
 * dan varian berada di bawahnya. React Query mencocokkan kunci secara prefix,
 * sehingga invalidateQueries pada akar membatalkan seluruh turunannya.
 */

/**
 * Filter query. Sengaja bertipe object, bukan Record<string, unknown>,
 * agar interface bernama (misalnya FilterInventory) dapat dipakai langsung;
 * TypeScript tidak memberi index signature implisit pada interface.
 */
type Filter = object | undefined;
type Workspace = "outlet" | "gudang" | "keduanya" | string;

const kunci = <T extends readonly unknown[]>(k: T) => k;

export const queryKeys = {
  // --- Master data produk ---
  produk: {
    semua: kunci(["produk"] as const),
    daftar: (filter?: Filter) => ["produk", "daftar", filter] as const,
    detail: (id: string) => ["produk", "detail", id] as const,
    pajak: (produkId: string) => ["produk", "pajak", produkId] as const,
  },
  kategori: {
    semua: kunci(["kategori"] as const),
    daftar: () => ["kategori", "daftar"] as const,
  },
  bahanBaku: {
    semua: kunci(["bahanBaku"] as const),
    daftar: () => ["bahanBaku", "daftar"] as const,
    detail: (id: string) => ["bahanBaku", "detail", id] as const,
  },

  // --- Panel admin ---
  adminAkun: {
    semua: kunci(["adminAkun"] as const),
    daftar: (params?: Record<string, string>) => ["adminAkun", "daftar", params ?? {}] as const,
    detail: (id: string) => ["adminAkun", "detail", id] as const,
    riwayat: (id: string) => ["adminAkun", "riwayat", id] as const,
  },

  // --- Langganan toko (B229) ---
  setup: {
    semua: kunci(["setup"] as const),
    status: () => ["setup", "status"] as const,
    akun: () => ["setup", "akun"] as const,
  },
  syaratLayanan: {
    semua: kunci(["syaratLayanan"] as const),
    status: () => ["syaratLayanan", "status"] as const,
  },
  langganan: {
    semua: kunci(["langganan"] as const),
    toko: () => ["langganan", "toko"] as const,
    riwayat: () => ["langganan", "riwayat"] as const,
  },

  // --- Tenant ---
  tenant: {
    semua: kunci(["tenant"] as const),
    detail: (id: string) => ["tenant", "detail", id] as const,
    /** Berkas logo per logoUrl; URL berganti setiap logo diganti (B204). */
    logo: (logoUrl: string) => ["tenant", "logo", logoUrl] as const,
  },

  // --- Inventaris dan gudang ---
  lokasi: {
    semua: kunci(["lokasi"] as const),
    daftar: (filter?: Filter) => ["lokasi", "daftar", filter] as const,
    aktif: () => ["lokasi", "aktif"] as const,
  },
  inventory: {
    semua: kunci(["inventory"] as const),
    daftar: (filter?: Filter) => ["inventory", "daftar", filter] as const,
    detail: (id: string) => ["inventory", "detail", id] as const,
  },
  jurnalStok: {
    semua: kunci(["jurnalStok"] as const),
    daftar: (filter?: Filter) => ["jurnalStok", "daftar", filter] as const,
    detail: (id: string) => ["jurnalStok", "detail", id] as const,
  },
  stockOpname: {
    semua: kunci(["stockOpname"] as const),
    daftar: (filter?: Filter) => ["stockOpname", "daftar", filter] as const,
    detail: (id: string) => ["stockOpname", "detail", id] as const,
  },
  stockAdjustment: {
    semua: kunci(["stockAdjustment"] as const),
    daftar: (filter?: Filter) => ["stockAdjustment", "daftar", filter] as const,
    detail: (id: string) => ["stockAdjustment", "detail", id] as const,
  },
  pengajuanStok: {
    semua: kunci(["pengajuanStok"] as const),
    daftar: (filter?: Filter) => ["pengajuanStok", "daftar", filter] as const,
    detail: (id: string) => ["pengajuanStok", "detail", id] as const,
  },
  transferStok: {
    semua: kunci(["transferStok"] as const),
    daftar: (filter?: Filter) => ["transferStok", "daftar", filter] as const,
    detail: (id: string) => ["transferStok", "detail", id] as const,
    /**
     * Ringkasan GET /dashboard/gudang: hitungan surat jalan dan, sejak B101,
     * hitungan pengajuan. Diletakkan di bawah akar transferStok, sehingga
     * invalidasi akar itu setelah buat, kirim, atau batal surat jalan ikut
     * memperbaruinya; aksi pengajuan menginvalidasi kunci ini sendiri.
     */
    ringkasanGudang: () => ["transferStok", "ringkasanGudang"] as const,
  },

  // --- Penjualan dan keuangan ---
  penjualan: {
    semua: kunci(["penjualan"] as const),
    daftar: (filter?: Filter) => ["penjualan", "daftar", filter] as const,
    detail: (id: string) => ["penjualan", "detail", id] as const,
  },
  pembayaran: {
    semua: kunci(["pembayaran"] as const),
    daftar: (filter?: Filter) => ["pembayaran", "daftar", filter] as const,
  },
  metodePembayaran: {
    semua: kunci(["metodePembayaran"] as const),
    daftar: (filter?: Filter) => ["metodePembayaran", "daftar", filter] as const,
    detail: (id: string) => ["metodePembayaran", "detail", id] as const,
  },
  akunKas: {
    semua: kunci(["akunKas"] as const),
    daftar: () => ["akunKas", "daftar"] as const,
    detail: (id: string) => ["akunKas", "detail", id] as const,
    mutasi: (params?: Filter) => ["akunKas", "mutasi", params] as const,
    ringkasan: (id: string, periode?: Filter) => ["akunKas", "ringkasan", id, periode] as const,
  },
  jurnalTransfer: {
    semua: kunci(["jurnalTransfer"] as const),
    daftar: (params?: Filter) => ["jurnalTransfer", "daftar", params] as const,
    detail: (id: string) => ["jurnalTransfer", "detail", id] as const,
  },
  sesiKasir: {
    semua: kunci(["sesiKasir"] as const),
    /** Daftar sesi per filter (status, installationId, dari, sampai, limit). */
    daftar: (params?: Filter) => ["sesiKasir", "daftar", params] as const,
    detail: (id: string) => ["sesiKasir", "detail", id] as const,
    perangkat: () => ["sesiKasir", "perangkat"] as const,
    perangkatToko: () => ["sesiKasir", "perangkatToko"] as const,
    /** Daftar periode laporan tutup kasir; di bawah akar sesiKasir agar ikut segar saat kasir ditutup. */
    periode: (params?: Filter) => ["sesiKasir", "periode", params] as const,
    periodeDetail: (id: string) => ["sesiKasir", "periodeDetail", id] as const,
  },
  bebanOperasional: {
    semua: kunci(["bebanOperasional"] as const),
    daftar: (params?: Filter) => ["bebanOperasional", "daftar", params] as const,
  },
  kategoriBeban: {
    semua: kunci(["kategoriBeban"] as const),
    daftar: () => ["kategoriBeban", "daftar"] as const,
  },
  pembelianStok: {
    semua: kunci(["pembelianStok"] as const),
    daftar: (params?: Filter) => ["pembelianStok", "daftar", params] as const,
    ringkasan: (params?: Filter) => ["pembelianStok", "ringkasan", params] as const,
    detail: (id: string) => ["pembelianStok", "detail", id] as const,
  },
  diskon: {
    semua: kunci(["diskon"] as const),
    daftar: (filter?: Filter) => ["diskon", "daftar", filter] as const,
  },
  pajak: {
    semua: kunci(["pajak"] as const),
    daftar: () => ["pajak", "daftar"] as const,
  },
  laporan: {
    semua: kunci(["laporan"] as const),
    labaRugi: (filter?: Filter) => ["laporan", "labaRugi", filter] as const,
    arusKas: (filter?: Filter) => ["laporan", "arusKas", filter] as const,
    pembayaranPerMetode: (filter?: Filter) => ["laporan", "pembayaranPerMetode", filter] as const,
  },
  pelanggan: {
    semua: kunci(["pelanggan"] as const),
    daftar: (filter?: Filter) => ["pelanggan", "daftar", filter] as const,
  },
  membership: {
    semua: kunci(["membership"] as const),
    daftar: () => ["membership", "daftar"] as const,
    paket: () => ["membership", "paket"] as const,
    penjualan: (pelangganID: string) => ["membership", "penjualan", pelangganID] as const,
  },

  // --- Reservasi ---
  aset: {
    semua: kunci(["aset"] as const),
    daftar: () => ["aset", "daftar"] as const,
    detail: (id: string) => ["aset", "detail", id] as const,
  },
  tipeAset: {
    semua: kunci(["tipeAset"] as const),
    daftar: () => ["tipeAset", "daftar"] as const,
    detail: (id: string) => ["tipeAset", "detail", id] as const,
  },
  tarif: {
    semua: kunci(["tarif"] as const),
    daftar: () => ["tarif", "daftar"] as const,
    detail: (id: string) => ["tarif", "detail", id] as const,
  },
  sesiBooking: {
    semua: kunci(["sesiBooking"] as const),
    daftar: (tanggal?: string) => ["sesiBooking", "daftar", tanggal] as const,
    /** Booking yang tumpang tindih dengan hari itu (tampilan=timeline, B327). */
    timeline: (tanggal: string) => ["sesiBooking", "timeline", tanggal] as const,
    banyakTanggal: (tanggal: string[]) => ["sesiBooking", "banyakTanggal", tanggal] as const,
    detail: (id: string) => ["sesiBooking", "detail", id] as const,
  },

  // --- SDM ---
  shift: {
    semua: kunci(["shift"] as const),
    daftar: (filter?: Filter) => ["shift", "daftar", filter] as const,
    detail: (id: string) => ["shift", "detail", id] as const,
  },
  polaRoster: {
    semua: kunci(["polaRoster"] as const),
    daftar: (filter?: Filter) => ["polaRoster", "daftar", filter] as const,
  },
  jadwalShift: {
    semua: kunci(["jadwalShift"] as const),
    daftar: (filter?: Filter) => ["jadwalShift", "daftar", filter] as const,
  },
  absensi: {
    semua: kunci(["absensi"] as const),
    monitoring: (tanggal: string, lokasiId: string) => ["absensi", "monitoring", tanggal, lokasiId] as const,
    rekap: (bulan: string, lokasiId: string) => ["absensi", "rekap", bulan, lokasiId] as const,
    riwayat: (params: Filter) => ["absensi", "riwayat", params] as const,
    detail: (id: string) => ["absensi", "detail", id] as const,
    foto: (id: string, jenis: string, jalur: string) => ["absensi", "foto", id, jenis, jalur] as const,
  },
  izinCuti: {
    semua: kunci(["izinCuti"] as const),
    daftar: (filter?: object) => ["izinCuti", "daftar", filter ?? {}] as const,
  },

  // --- Laman publik ---
  // versi.json aplikasi Android, disajikan Caddy, bukan backend (PW95).
  unduhAndroid: {
    semua: kunci(["unduhAndroid"] as const),
    versi: () => ["unduhAndroid", "versi"] as const,
  },

  // --- IAM ---
  pengguna: {
    semua: kunci(["pengguna"] as const),
    daftar: (workspace?: Workspace) => ["pengguna", "daftar", workspace] as const,
    detail: (id: string) => ["pengguna", "detail", id] as const,
  },
  roles: {
    semua: kunci(["roles"] as const),
    daftar: () => ["roles", "daftar"] as const,
    detail: (id: string) => ["roles", "detail", id] as const,
  },
  permissions: {
    semua: kunci(["permissions"] as const),
    daftar: () => ["permissions", "daftar"] as const,
  },
  /**
   * Sumber lonceng pemberitahuan (modul/pemberitahuan.md, LN7a). Kunci
   * sendiri, agar lonceng di topbar tidak mengisi cache halaman daftar;
   * produk berada di bawah akar produk, sehingga invalidasi setelah simpan
   * produk ikut memperbarui pemicu LN1a.
   */
  notifikasi: {
    semua: kunci(["notifikasi"] as const),
    ringkasanOutlet: () => ["notifikasi", "ringkasanOutlet"] as const,
    stokKritisGudang: (locationID: string) => ["notifikasi", "stokKritisGudang", locationID] as const,
    opnameMenunggu: (tipeLokasi: string) => ["notifikasi", "opnameMenunggu", tipeLokasi] as const,
    // Di bawah akar domainnya, agar tutup kasir dan aksi booking ikut memperbaruinya.
    sesiKasirBuka: () => ["sesiKasir", "lonceng"] as const,
    booking: (tanggal: string) => ["sesiBooking", "lonceng", tanggal] as const,
    izinCuti: () => ["izinCuti", "lonceng"] as const,
    perangkatMenunggu: () => ["notifikasi", "perangkatMenunggu"] as const,
    // Penahan pengingat absensi (KS8a), di bawah akar domainnya agar tambah
    // pengguna, shift, dan pola roster ikut memperbaruinya.
    pengguna: () => ["pengguna", "lonceng"] as const,
    penggunaRuang: (ruang: string) => ["pengguna", "lonceng", ruang] as const,
    barangGudang: (lokasiId: string) => ["inventory", "lonceng", lokasiId] as const,
    // Posisi staf kartu kesiapan (PW18), di bawah akar roles.
    role: () => ["roles", "lonceng"] as const,
    shift: (lokasiId: string) => ["shift", "lonceng", lokasiId] as const,
    polaRoster: (lokasiId: string) => ["polaRoster", "lonceng", lokasiId] as const,
    monitoring: (tanggal: string, lokasiId: string) => ["absensi", "lonceng", tanggal, lokasiId] as const,
    jadwal: (startDate: string, endDate: string, lokasiId: string) =>
      ["jadwalShift", "lonceng", startDate, endDate, lokasiId] as const,
    pengajuanDiputuskan: () => ["pengajuanStok", "lonceng"] as const,
    penjualan: (statusPenjualan: string) => ["penjualan", "lonceng", statusPenjualan] as const,
    membership: () => ["membership", "lonceng"] as const,
    diskon: () => ["diskon", "lonceng"] as const,
  },
} as const;