export interface RoleTemplate {
  id: string;
  namaRole: string;
  deskripsi: string;
  level: number;
  permissions: string[];
}

export const ROLE_TEMPLATES: RoleTemplate[] = [
  // GUEST — Level 5
  // Akses baca keuangan saja. Untuk auditor/pajak.
  {
    id: "guest",
    namaRole: "Guest",
    deskripsi:
      "Akses terbatas hanya untuk membaca laporan dan data keuangan. Cocok untuk auditor eksternal atau petugas pajak.",
    level: 5,
    permissions: [
      "read-akun",
      "read-tenant",
      // Keuangan
      "read-akunkas",
      "read-pembayaran",
      "read-penjualan",
      "read-laporan",
    ],
  },

  // STAFF — Level 10
  // Akses baca dasar operasional dan pengelolaan stok outlet. Untuk karyawan
  // baru atau magang.
  {
    id: "staff",
    namaRole: "Staff",
    deskripsi:
      "Akses baca dasar untuk operasional harian, ditambah menghitung dan mengoreksi stok outlet. Cocok untuk karyawan baru atau magang. Isi lokasi kerja Outlet agar hanya mengelola stok outlet.",
    level: 10,
    permissions: [
      "read-akun",
      "read-tenant",
      // Produk
      "read-kategori",
      "read-produk",
      "read-bahan",
      // Penjualan
      "read-penjualan",
      // Stok outlet (PW60): lihat, hitung opname, dan koreksi langsung;
      // batas outlet lewat lokasi kerja Outlet (backend P61), dan opname
      // serta jurnal stok mencatat pelakunya.
      "read-inventory-outlet",
      "read-jurnal-stok",
      "read-stock-adjustment-outlet",
      "read-stock-opname",
      "create-stock-opname",
      "submit-stock-opname",
      "opname-inventory",
      "update-inventory-minimum",
      // Dashboard
      "read-dashboard-outlet",
    ],
  },

  // KASIR — Level 20
  // Operasional POS penuh dan pengelolaan stok outlet. Untuk staf kasir.
  {
    id: "kasir",
    namaRole: "Kasir",
    deskripsi:
      "Akses operasional POS — transaksi penjualan, pelanggan, pembayaran, sesi booking, dan membership — ditambah melihat, menghitung, dan mengoreksi stok outlet. Cocok untuk staf kasir front-line. Isi lokasi kerja Outlet agar hanya mengelola stok outlet.",
    level: 20,
    permissions: [
      "read-akun",
      "read-tenant",
      // Produk
      "read-kategori",
      "read-produk",
      "read-bahan",
      // POS & Transaksi
      "akses-pos",
      "create-penjualan",
      "read-penjualan",
      // Finalisasi invoice di detail (TR7a, pemilik proyek 6 Desember
      // 2026, PW66): web membuat penjualan sebagai Draft (FS1a), dan
      // finalisasinya lewat PUT /penjualan/:id. Izin yang sama memberi Void
      // penjualan Draft dan Belum Bayar tanpa bayar, serta ubah Draft.
      "update-penjualan",
      // Pelanggan
      "read-pelanggan",
      "create-pelanggan",
      "update-pelanggan",
      // Pembayaran
      "read-pembayaran",
      "create-pembayaran",
      // Stok outlet (PW60): lihat, hitung opname, dan koreksi langsung;
      // batas outlet lewat lokasi kerja Outlet (backend P61), dan opname
      // serta jurnal stok mencatat pelakunya.
      "read-inventory-outlet",
      "read-jurnal-stok",
      "read-stock-adjustment-outlet",
      "read-stock-opname",
      "create-stock-opname",
      "submit-stock-opname",
      "opname-inventory",
      "update-inventory-minimum",
      // Dashboard (masuk ruang outlet web)
      "read-dashboard-outlet",
      // Dashboard outlet lengkap kecuali status staf (GR12a, pemilik
      // proyek 6 Desember 2026): kartu omzet, laba, HPP, dan grafik. Laman
      // Laporan tetap ditutup bagi peran kasir (lib/auth/permissions.ts).
      "read-laporan",
      // Sesi kasir (TR8a, pemilik proyek 6 Desember 2026, PW67): Kasir
      // wajib membuka kasir di aplikasi sebelum bertransaksi (kasirBuka.js
      // backend), sehingga penjualannya masuk laporan tutup kasir.
      "buka-tutup-kasir",
      // Sesi booking dan reservasi penuh (GR12a): baca, buat, dan ubah
      // termasuk batal. Backend tidak punya DELETE sesi booking dan
      // mencabut delete-booking dari seed (permissionDibuang).
      "read-booking",
      "create-booking",
      "update-booking",
      // Master reservasi (aset, tarif, tipe aset) tanpa hapus; bacanya
      // cukup login di backend (GR6a).
      "create-aset",
      "update-aset",
      "create-tarif",
      "update-tarif",
      "create-tipe-aset",
      "update-tipe-aset",
      // Membership: anggota CRUD penuh, paket tanpa hapus (GR12a).
      "read-membership",
      "create-membership",
      "update-membership",
      "delete-membership",
      "read-paket-membership",
      "create-paket-membership",
      "update-paket-membership",
    ],
  },

  // SUPERVISOR — Level 40
  // Kasir + manajemen stok & laporan. Untuk pengawas shift.
  {
    id: "supervisor",
    namaRole: "Supervisor",
    deskripsi:
      "Akses operasional penuh termasuk manajemen stok, jurnal, dan laporan. Cocok untuk pengawas shift atau kepala kasir.",
    level: 40,
    permissions: [
      "read-akun",
      "read-tenant",
      // Produk
      "read-kategori",
      "read-produk",
      "read-bahan",
      // POS & Transaksi
      "akses-pos",
      "create-penjualan",
      "read-penjualan",
      "update-penjualan",
      // Pelanggan
      "read-pelanggan",
      "create-pelanggan",
      "update-pelanggan",
      // Pembayaran
      "read-pembayaran",
      "create-pembayaran",
      "update-pembayaran",
      // Inventory
      "read-inventory",
      "read-inventory-outlet",
      "read-inventory-gudang",
      "create-inventory",
      "opname-inventory",
      "update-inventory-minimum",
      // Stock Opname & Stock Adjustment
      "create-stock-opname",
      "read-stock-opname",
      "submit-stock-opname",
      "read-stock-adjustment-outlet",
      "read-stock-adjustment-gudang",
      // Lokasi
      "read-location",
      // Jurnal Stok
      // Pembelian stok: Supervisor memantau stok masuk di kedua ruang (RH6a),
      // lewat izin per ruang seperti stock adjustment (B116).
      "read-pembelian-stok-outlet",
      "read-pembelian-stok-gudang",
      "read-jurnal-stok",
      "create-jurnal-stok",
      // Pengajuan Stok
      "read-pengajuan-stok",
      "create-pengajuan-stok",
      "update-pengajuan-stok",
      // SDM
      "read-absensi",
      "read-shift",
      "read-pola-roster",
      "read-jadwal-shift",
      // Jadwal menampilkan staf: GET /pengguna menuntut read-pengguna.
      "read-pengguna",
      // Laporan & Dashboard
      "read-laporan",
      // Mesin Kasir dan Laporan Tutup Kasir untuk dibaca (TR8a, pemilik
      // proyek 6 Desember 2026, PW67). Tanpa buka-tutup-kasir: bertransaksi
      // memakai sesi yang terbuka di perangkat (K-09 backend).
      "read-sesi-kasir",
      "read-dashboard-outlet",
      "read-dashboard-gudang",
      // Membership pelanggan CRUD penuh: anggota dan paket (pemilik proyek,
      // 6 Desember 2026, GR12a).
      "read-membership",
      "create-membership",
      "update-membership",
      "delete-membership",
      "read-paket-membership",
      "create-paket-membership",
      "update-paket-membership",
      "delete-paket-membership",
    ],
  },

  // MANAJER — Level 60
  // Operasional + CRUD produk/stok/aset. Untuk kepala toko.
  {
    id: "manajer",
    namaRole: "Manajer",
    deskripsi:
      "Akses manajerial penuh — CRUD produk, kategori, diskon, stok, booking aset, dan supervisi SDM dasar. Cocok untuk kepala toko atau store manager.",
    level: 60,
    permissions: [
      "read-akun",
      "read-tenant",
      // Produk & Kategori
      "read-kategori",
      "create-kategori",
      "update-kategori",
      "delete-kategori",
      "read-produk",
      "create-produk",
      "update-produk",
      "delete-produk",
      "read-bahan",
      "create-bahan",
      "update-bahan",
      "delete-bahan",
      // POS & Transaksi
      "akses-pos",
      "create-penjualan",
      "read-penjualan",
      "update-penjualan",
      "delete-penjualan",
      // Pelanggan
      "read-pelanggan",
      "create-pelanggan",
      "update-pelanggan",
      "delete-pelanggan",
      // Pembayaran
      "read-pembayaran",
      "create-pembayaran",
      "update-pembayaran",
      // Pengaturan Toko
      "read-akunkas",
      "create-akunkas",
      "update-akunkas",
      "read-jurnal-transfer",
      "create-jurnal-transfer",
      "update-jurnal-transfer",
      "read-beban-operasional",
      "create-beban-operasional",
      "update-beban-operasional",
      "read-kategori-beban",
      "create-kategori-beban",
      "update-kategori-beban",
      "delete-kategori-beban",
      "create-metode-pembayaran",
      "update-metode-pembayaran",
      "read-diskon",
      "create-diskon",
      "update-diskon",
      "read-pajak",
      "create-pajak",
      "update-pajak",
      "delete-pajak",
      // Inventory & Stok
      "read-inventory",
      "read-inventory-outlet",
      "read-inventory-gudang",
      "create-inventory",
      "delete-inventory",
      "opname-inventory",
      "update-inventory-minimum",
      "create-stock-opname",
      "read-stock-opname",
      "submit-stock-opname",
      "review-stock-opname",
      "read-stock-adjustment-outlet",
      "read-stock-adjustment-gudang",
      "read-location",
      "create-location",
      "update-location",
      // Pembelian stok, setara beban operasional (RH6a), per ruang (B116).
      "read-pembelian-stok-outlet",
      "read-pembelian-stok-gudang",
      "create-pembelian-stok-outlet",
      "create-pembelian-stok-gudang",
      "update-pembelian-stok-outlet",
      "update-pembelian-stok-gudang",
      "delete-pembelian-stok-outlet",
      "delete-pembelian-stok-gudang",
      "read-jurnal-stok",
      "create-jurnal-stok",
      "update-jurnal-stok",
      "read-pengajuan-stok",
      "create-pengajuan-stok",
      "update-pengajuan-stok",
      "approve-pengajuan-stok",
      "reject-pengajuan-stok",
      "read-transfer-stok",
      "create-transfer-stok",
      "approve-transfer-stok",
      "receive-transfer-stok",
      // Aset & Booking
      "create-tipe-aset",
      "update-tipe-aset",
      "create-aset",
      "update-aset",
      "create-tarif",
      "update-tarif",
      "read-booking",
      "create-booking",
      "update-booking",
      // Pengguna & Role (view only)
      "read-pengguna",
      "read-role",
      // SDM
      "read-kontrak-kompensasi",
      "read-izin-cuti",
      "create-izin-cuti",
      "update-izin-cuti",
      "read-absensi",
      "create-absensi",
      "update-absensi",
      "read-shift",
      "create-shift",
      "update-shift",
      "delete-shift",
      "read-pola-roster",
      "create-pola-roster",
      "update-pola-roster",
      "delete-pola-roster",
      "read-jadwal-shift",
      "create-jadwal-shift",
      "update-jadwal-shift",
      "delete-jadwal-shift",
      // Laporan & Dashboard
      "read-laporan",
      // Mesin Kasir dan Laporan Tutup Kasir (TR8a, pemilik proyek
      // 6 Desember 2026, PW67): baca, kelola mesin kasir, dan Tutup kasir
      // dari web. Tanpa buka-tutup-kasir: bertransaksi memakai sesi yang
      // terbuka di perangkat (K-09 backend).
      "read-sesi-kasir",
      "kelola-perangkat-kasir",
      "read-dashboard-outlet",
      "read-dashboard-gudang",
      // Membership pelanggan CRUD penuh: anggota dan paket (pemilik proyek,
      // 6 Desember 2026, GR12a).
      "read-membership",
      "create-membership",
      "update-membership",
      "delete-membership",
      "read-paket-membership",
      "create-paket-membership",
      "update-paket-membership",
      "delete-paket-membership",
    ],
  },

  // GENERAL MANAJER — Level 80
  // Hampir penuh. Untuk GM atau Direktur Operasional.
  {
    id: "general-manajer",
    namaRole: "General Manajer",
    deskripsi:
      "Akses hampir penuh termasuk manajemen pengguna, role, kontrak kerja, dan seluruh operasional logistik. Cocok untuk General Manager atau Direktur Operasional.",
    level: 80,
    permissions: [
      "read-akun",
      "read-tenant",
      "update-tenant",
      // Produk & Kategori
      "read-kategori",
      "create-kategori",
      "update-kategori",
      "delete-kategori",
      "read-produk",
      "create-produk",
      "update-produk",
      "delete-produk",
      "read-bahan",
      "create-bahan",
      "update-bahan",
      "delete-bahan",
      // POS & Transaksi
      "akses-pos",
      "create-penjualan",
      "read-penjualan",
      "update-penjualan",
      "delete-penjualan",
      // Pelanggan
      "read-pelanggan",
      "create-pelanggan",
      "update-pelanggan",
      "delete-pelanggan",
      // Pembayaran
      "read-pembayaran",
      "create-pembayaran",
      "update-pembayaran",
      // Pengaturan Toko
      "read-akunkas",
      "create-akunkas",
      "update-akunkas",
      "read-jurnal-transfer",
      "create-jurnal-transfer",
      "update-jurnal-transfer",
      "read-beban-operasional",
      "create-beban-operasional",
      "update-beban-operasional",
      "read-kategori-beban",
      "create-kategori-beban",
      "update-kategori-beban",
      "delete-kategori-beban",
      "create-metode-pembayaran",
      "update-metode-pembayaran",
      "read-diskon",
      "create-diskon",
      "update-diskon",
      "read-pajak",
      "create-pajak",
      "update-pajak",
      "delete-pajak",
      // Inventory & Stok
      "read-inventory",
      "read-inventory-outlet",
      "read-inventory-gudang",
      "create-inventory",
      "delete-inventory",
      "opname-inventory",
      "update-inventory-minimum",
      "create-stock-opname",
      "read-stock-opname",
      "submit-stock-opname",
      "review-stock-opname",
      "read-stock-adjustment-outlet",
      "read-stock-adjustment-gudang",
      "read-location",
      "create-location",
      "update-location",
      "delete-location",
      // Lintas outlet hanya General Manajer (B142, pemilik proyek 31 Oktober 2026).
      "akses-lintas-outlet",
      // Pembelian stok, setara beban operasional (RH6a), per ruang (B116).
      "read-pembelian-stok-outlet",
      "read-pembelian-stok-gudang",
      "create-pembelian-stok-outlet",
      "create-pembelian-stok-gudang",
      "update-pembelian-stok-outlet",
      "update-pembelian-stok-gudang",
      "delete-pembelian-stok-outlet",
      "delete-pembelian-stok-gudang",
      "read-jurnal-stok",
      "create-jurnal-stok",
      "update-jurnal-stok",
      "read-pengajuan-stok",
      "create-pengajuan-stok",
      "update-pengajuan-stok",
      "approve-pengajuan-stok",
      "reject-pengajuan-stok",
      "read-transfer-stok",
      "create-transfer-stok",
      "approve-transfer-stok",
      "receive-transfer-stok",
      "cancel-transfer-stok",
      // Aset & Booking
      "create-tipe-aset",
      "update-tipe-aset",
      "delete-tipe-aset",
      "create-aset",
      "update-aset",
      "delete-aset",
      "create-tarif",
      "update-tarif",
      "delete-tarif",
      "read-booking",
      "create-booking",
      "update-booking",
      // Pengguna & Role (full CRUD)
      "read-pengguna",
      "create-pengguna",
      "update-pengguna",
      "delete-pengguna",
      "read-role",
      "create-role",
      "update-role",
      "delete-role",
      "read-permission",
      // SDM (full)
      "read-kontrak-kompensasi",
      "create-kontrak-kompensasi",
      "update-kontrak-kompensasi",
      "delete-kontrak-kompensasi",
      "read-izin-cuti",
      "create-izin-cuti",
      "update-izin-cuti",
      "read-absensi",
      "create-absensi",
      "update-absensi",
      "read-shift",
      "create-shift",
      "update-shift",
      "delete-shift",
      "read-pola-roster",
      "create-pola-roster",
      "update-pola-roster",
      "delete-pola-roster",
      "read-jadwal-shift",
      "create-jadwal-shift",
      "update-jadwal-shift",
      "delete-jadwal-shift",
      // Laporan & Dashboard
      "read-laporan",
      // Mesin Kasir dan Laporan Tutup Kasir (TR8a, pemilik proyek
      // 6 Desember 2026, PW67): baca, kelola mesin kasir, dan Tutup kasir
      // dari web. Tanpa buka-tutup-kasir: bertransaksi memakai sesi yang
      // terbuka di perangkat (K-09 backend).
      "read-sesi-kasir",
      "kelola-perangkat-kasir",
      "read-dashboard-outlet",
      "read-dashboard-gudang",
      // Membership pelanggan CRUD penuh: anggota dan paket (pemilik proyek,
      // 6 Desember 2026, GR12a).
      "read-membership",
      "create-membership",
      "update-membership",
      "delete-membership",
      "read-paket-membership",
      "create-paket-membership",
      "update-paket-membership",
      "delete-paket-membership",
    ],
  },
];