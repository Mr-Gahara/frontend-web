/**
 * Path kanonik endpoint backend, relatif terhadap /api.
 *
 * Mount path backend dibentuk dari nama file route: akhiran Route.js
 * atau Routes.js dibuang lalu di-lowercase (routes/index.js). Express
 * tidak membedakan huruf besar kecil, tetapi frontend memakai satu
 * bentuk kanonik agar tidak ada lagi variasi penulisan yang tersebar.
 *
 * Sumber: docs/kontrak/endpoint.md bagian 3.
 */

export const EP = {
  akun: {
    login: "/akun/auth/login",
    /** GET bertoken akun: sebentuk data login akun, termasuk daftarTenant (B240). */
    me: "/akun/me",
    register: "/akun/auth/register",
    verifikasiEmail: "/akun/auth/verifikasi-email",
    kirimVerifikasiEmail: "/akun/auth/verifikasi-email/kirim",
    lupaPassword: "/akun/auth/lupa-password",
    resetPassword: "/akun/auth/reset-password",
    /** Aksi Owner atas akun sendiri, bertoken pengguna (B179 sampai B181). */
    profil: "/akun/profil",
    profilOtp: "/akun/profil/otp",
    profilUbah: (id: string) => `/akun/profil/update/${id}`,
    /** Persetujuan syarat layanan, bertoken pengguna dan hanya Owner (AR117). */
    syarat: "/akun/syarat",
    syaratPengingat: "/akun/syarat/pengingat",
    syaratSetujui: "/akun/syarat/setujui",
    langganan: "/akun/langganan",
    langgananRiwayat: "/akun/langganan/riwayat",
    logout: "/akun/auth/logout",
    refresh: "/akun/auth/refreshtoken",
    adminDaftar: "/akun/admin/all",
    adminAkun: "/akun/admin/users",
    adminAkunDetail: (id: string) => `/akun/admin/users/${id}`,
    adminBekukan: (id: string) => `/akun/admin/users/${id}/freeze`,
    adminAktifkan: (id: string) => `/akun/admin/users/${id}/unfreeze`,
    adminLangganan: (id: string) => `/akun/admin/users/${id}/langganan`,
    adminPlan: (id: string) => `/akun/admin/users/${id}/plan`,
  },
  pengguna: {
    list: "/pengguna",
    detail: (id: string) => `/pengguna/${id}`,
    pinLogin: "/pengguna/pin-login",
    pinLogout: "/pengguna/pin-logout",
    pinRefresh: "/pengguna/pin-refresh",
    register: "/pengguna/register-pengguna",
    /** Owner dari web tanpa installationId (B219), bertoken akun. */
    registerOwner: "/pengguna/register-owner",
    /** Reset PIN Owner dua langkah, bertoken akun (B178). */
    resetPinOwnerOtp: "/pengguna/reset-pin-owner/otp",
    resetPinOwner: "/pengguna/reset-pin-owner",
  },
  role: {
    list: "/role",
    detail: (id: string) => `/role/${id}`,
  },
  permission: {
    list: "/permission",
  },

  produk: {
    list: "/produk",
    detail: (id: string) => `/produk/${id}`,
  },
  kategori: {
    list: "/kategori",
    detail: (id: string) => `/kategori/${id}`,
  },
  bahanBaku: {
    list: "/bahanbaku",
    detail: (id: string) => `/bahanbaku/${id}`,
  },
  produkPajak: {
    list: "/produkpajak",
    byTarget: (targetId: string) => `/produkpajak/${targetId}`,
    detail: (id: string) => `/produkpajak/${id}`,
  },
  pajak: {
    list: "/pajak",
    detail: (id: string) => `/pajak/${id}`,
  },
  diskon: {
    list: "/diskon",
    detail: (id: string) => `/diskon/${id}`,
  },

  penjualan: {
    list: "/penjualan",
    detail: (id: string) => `/penjualan/${id}`,
  },
  pembayaran: "/pembayaran",
  metodePembayaran: {
    list: "/metodepembayaran",
    detail: (id: string) => `/metodepembayaran/${id}`,
  },
  akunKas: "/akunkas",
  akunKasById: (id: string) => `/akunkas/${id}`,
  akunKasMutasi: "/akunkas/mutasi",
  akunKasRingkasan: (id: string) => `/akunkas/${id}/ringkasan`,
  akunKasRingkasanGabungan: "/akunkas/ringkasan",
  /** Sesi kasir dan Mesin Kasir (sesiKasirRoute.js, B225 sampai B228). */
  sesiKasir: {
    list: "/sesikasir",
    detail: (id: string) => `/sesikasir/${id}`,
    tutup: (id: string) => `/sesikasir/${id}/tutup`,
    perangkat: "/sesikasir/perangkat",
    perangkatById: (id: string) => `/sesikasir/perangkat/${id}`,
    /** Perangkat trusted se-toko (B334, kelola-perangkat-kasir). */
    perangkatToko: "/sesikasir/perangkat-toko",
    /** Periode struk laporan tutup kasir (B375, B376). */
    periode: "/sesikasir/periode",
    periodeById: (id: string) => `/sesikasir/periode/${id}`,
  },
  /** Perangkat menunggu persetujuan se-toko (B381, update-pengguna). */
  perangkatMenunggu: "/device",
  jurnalTransfer: "/jurnaltransfer",
  jurnalTransferById: (id: string) => `/jurnaltransfer/${id}`,
  bebanOperasional: {
    list: "/bebanoperasional",
    detail: (id: string) => `/bebanoperasional/${id}`,
  },
  kategoriBeban: {
    list: "/kategoribeban",
    detail: (id: string) => `/kategoribeban/${id}`,
  },
  pembelianStok: {
    list: "/pembelianstok",
    detail: (id: string) => `/pembelianstok/${id}`,
  },
  pelanggan: {
    list: "/pelanggan",
    detail: (id: string) => `/pelanggan/${id}`,
  },
  membership: {
    list: "/membership",
    detail: (id: string) => `/membership/${id}`,
  },
  paketMembership: {
    list: "/paketmembership",
    detail: (id: string) => `/paketmembership/${id}`,
  },

  aset: {
    list: "/aset",
    detail: (id: string) => `/aset/${id}`,
  },
  tipeAset: {
    list: "/tipeaset",
    detail: (id: string) => `/tipeaset/${id}`,
  },
  tarif: {
    list: "/tarif",
    detail: (id: string) => `/tarif/${id}`,
  },
  sesiBooking: {
    list: "/sesibooking",
    detail: (id: string) => `/sesibooking/${id}`,
  },

  tenant: {
    /** POST: buat toko untuk akun pemanggil (token akun). */
    list: "/tenant",
    detail: (id: string) => `/tenant/${id}`,
    /** PUT multipart (field logo) dan DELETE, izin update-tenant (B203). */
    logo: (id: string) => `/tenant/${id}/logo`,
  },
  setup: {
    /** GET bertoken akun: status setup per plan (B220). */
    status: "/setup/status",
  },
  location: {
    list: "/location",
    current: "/location/current",
    detail: (id: string) => `/location/${id}`,
  },
  inventory: {
    list: "/inventory",
    detail: (id: string) => `/inventory/${id}`,
    minimumStok: (id: string) => `/inventory/${id}/minimum-stok`,
    opname: (id: string) => `/inventory/${id}/opname`,
  },
  jurnalStok: "/jurnalstok",
  stockOpname: {
    list: "/stockopname",
    detail: (id: string) => `/stockopname/${id}`,
    adjustments: "/stockopname/adjustments",
    adjustmentDetail: (id: string) => `/stockopname/adjustments/${id}`,
    items: (id: string) => `/stockopname/${id}/items`,
    submit: (id: string) => `/stockopname/${id}/submit`,
    approve: (id: string) => `/stockopname/${id}/approve`,
    reject: (id: string) => `/stockopname/${id}/reject`,
    cancel: (id: string) => `/stockopname/${id}/cancel`,
  },
  pengajuanStok: {
    list: "/pengajuanstok",
    detail: (id: string) => `/pengajuanstok/${id}`,
    submit: (id: string) => `/pengajuanstok/${id}/submit`,
    approve: (id: string) => `/pengajuanstok/${id}/approve`,
    reject: (id: string) => `/pengajuanstok/${id}/reject`,
  },
  transferStok: {
    list: "/transferstok",
    detail: (id: string) => `/transferstok/${id}`,
    kirim: (id: string) => `/transferstok/${id}/kirim`,
    terima: (id: string) => `/transferstok/${id}/terima`,
    batal: (id: string) => `/transferstok/${id}/batal`,
  },
  /** Ringkasan dashboard gudang (dashboardRoute.js, read-dashboard-gudang). */
  dashboardGudang: "/dashboard/gudang",
  /** Ringkasan dashboard outlet (dashboardRoute.js, read-dashboard-outlet); dibaca lonceng (LN7a). */
  dashboardOutlet: "/dashboard/outlet",

  shift: {
    list: "/shift",
    detail: (id: string) => `/shift/${id}`,
  },
  polaRoster: {
    list: "/polaroster",
    detail: (id: string) => `/polaroster/${id}`,
  },
  jadwalShift: {
    list: "/jadwalshift",
    detail: (id: string) => `/jadwalshift/${id}`,
    bulk: "/jadwalshift/bulk",
  },
  absensi: {
    monitoring: "/absensi/monitoring",
    rekap: "/absensi/rekap",
    daftar: "/absensi",
    detail: (id: string) => `/absensi/${id}`,
    koreksi: (id: string) => `/absensi/${id}/koreksi`,
    foto: (id: string, jenis: "masuk" | "selesai") => `/absensi/${id}/foto/${jenis}`,
    manual: "/absensi/manual",
  },

  izinCuti: {
    list: "/izincuti",
  },

  laporan: {
    labaRugi: "/laporan/laba-rugi",
    arusKas: "/laporan/arus-kas",
    pembayaranPerMetode: "/laporan/pembayaran-per-metode",
  },
} as const;