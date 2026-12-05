/**
 * Definisi menu sidebar per ruang kerja. Dipisah dari komponen sidebar
 * (keputusan PF4a); kelayakan tiap menu tetap ditentukan izin endpoint
 * halamannya di lib/auth/permissions.ts, bukan di sini.
 */
import type * as React from "react";
import { bolehBukaGrup, bolehBukaHalaman } from "@/lib/auth/permissions";
import { bolehMenurutPlan } from "@/lib/auth/fitur-plan";
import {
  LayoutDashboard,
  CircleDollarSign,
  Package,
  Users,
  UserCircle,
  FileText,
  Settings,
  Ticket,
  ArrowRightLeft,
  Truck,
  PackageCheck,
  BookOpen,
  ClipboardList,
  Scale,
  Archive,
  CalendarDays,
  CalendarCheck2,
  CalendarRange,
  Clock,
  ShoppingCart,
  Crown,
} from "lucide-react";

// --- TIPE DATA ---
export type SubMenuItem = {
  label: string;
  href: string;
};

export type MenuItem = {
  label: string;
  href: string;
  icon: React.ElementType;
  subItems?: SubMenuItem[];
};

export type MenuGroup = {
  grup: string | null;
  items: MenuItem[];
};

/**
 * Href menu yang menyala untuk pathname: yang sama persis, atau menu terdekat
 * dari halaman turunannya (/pembelianStok/catatPembelian menyalakan Pembelian
 * Stok), berlaku sama untuk menu tunggal dan sub-menu. Href yang menjadi
 * awalan href menu lain (dashboard ruang, induk Keuangan) hanya menyala bila
 * sama persis, agar halaman tanpa menu seperti profil tidak menyalakannya.
 */
export function hrefMenuAktif(pathname: string, hrefs: readonly string[]): string | null {
  const induk = (h: string) => hrefs.some((lain) => lain.startsWith(`${h}/`));
  let terpilih: string | null = null;
  for (const h of hrefs) {
    const cocok = pathname === h || (pathname.startsWith(`${h}/`) && !induk(h));
    if (cocok && (terpilih === null || h.length > terpilih.length)) terpilih = h;
  }
  return terpilih;
}

/**
 * Menu tampil di sidebar: menu berinduk bila salah satu anaknya (yang
 * termasuk plan) boleh dibuka, menu tunggal bila halamannya termasuk plan
 * dan boleh dibuka. Dipakai sidebar dan tur dashboard, agar keduanya
 * menyaring menu dengan aturan yang sama.
 */
export function bolehLihatMenu(
  item: MenuItem,
  plan: Parameters<typeof bolehMenurutPlan>[1],
  permissions: string[],
): boolean {
  return item.subItems?.length
    ? bolehBukaGrup(
        item.subItems.map((s) => s.href).filter((h) => bolehMenurutPlan(h, plan)),
        permissions,
      )
    : bolehMenurutPlan(item.href, plan) && bolehBukaHalaman(item.href, permissions);
}

/**
 * Laman ruang outlet pertama, menurut urutan sidebar, yang boleh dibuka
 * pengguna; null bila tidak ada. Tujuan /dashboard bagi pengguna tanpa
 * read-dashboard-outlet (template Guest), agar tidak berakhir di Profil
 * (PW60).
 */
export function halamanOutletPertama(
  plan: Parameters<typeof bolehMenurutPlan>[1],
  permissions: string[],
): string | null {
  for (const grup of outletMenus) {
    for (const item of grup.items) {
      if (!item.subItems?.length) {
        if (bolehLihatMenu(item, plan, permissions)) return item.href;
        continue;
      }
      const sub = item.subItems.find((s) => bolehMenurutPlan(s.href, plan) && bolehBukaHalaman(s.href, permissions));
      if (sub) return sub.href;
    }
  }
  return null;
}

// --- 1. DEFINISI MENU OUTLET (TELAH DIRESTUKTURISASI) ---
export const outletMenus: MenuGroup[] = [
  {
    grup: null,
    items: [
      {
        label: "Dashboard",
        href: "/dashboard/outlet",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    grup: "Operasional",
    items: [
      {
        label: "Sesi Booking & Reservasi",
        href: "/dashboard/outlet/reservasi",
        icon: UserCircle,
      },
      {
        label: "Promo & Diskon",
        href: "/dashboard/outlet/diskon",
        icon: Ticket,
      },
    ],
  },
  {
    grup: "Keuangan & Laporan",
    items: [
      {
        label: "Keuangan",
        href: "/dashboard/outlet/keuangan",
        icon: CircleDollarSign,
        subItems: [
          {
            label: "Penjualan",
            href: "/dashboard/outlet/penjualan",
          },
          {
            label: "Pengeluaran",
            href: "/dashboard/outlet/pengeluaran",
          },
          // Laman yang tadinya tab Keuangan (pemilik proyek, 12 November 2026).
          {
            label: "Akun Kas & Bank",
            href: "/dashboard/outlet/keuangan/akunkas",
          },
          {
            label: "Mutasi Kas",
            href: "/dashboard/outlet/keuangan/mutasiArusKas",
          },
          {
            // Gabungan pembelian stok seluruh outlet dan gudang; ubah dan hapus
            // tetap di ruang asal.
            label: "Belanja Stok",
            href: "/dashboard/outlet/keuangan/belanjaStok",
          },
          {
            // Buka-tutup kasir dan mesin kasir (MK1a, modul/keuangan.md).
            label: "Mesin Kasir",
            href: "/dashboard/outlet/keuangan/mesinKasir",
          },
        ],
      },
      {
        label: "Laporan",
        href: "/dashboard/outlet/laporan", // Href semu untuk parent
        icon: FileText,
        subItems: [
          {
            label: "Ringkasan Laba/Rugi",
            href: "/dashboard/outlet/keuangan/ringkasanLabaRugi",
          },
          {
            // Laporan arus kas (B291, desain D, LR3a).
            label: "Arus Kas",
            href: "/dashboard/outlet/keuangan/arusKas",
          },
          {
            // Uang diterima per metode pembayaran (B329, desain B, OM2a).
            label: "Pembayaran per Metode",
            href: "/dashboard/outlet/keuangan/pembayaranMetode",
          },
          {
            // Struk laporan tutup kasir per periode (PW10, B375).
            label: "Tutup Kasir",
            href: "/dashboard/outlet/keuangan/laporanTutupKasir",
          },
        ],
      },
    ],
  },
  // KELOMPOK BARU: INVENTARIS YANG DIPECAH 3
  {
    grup: "Manajemen Inventaris",
    items: [
      {
        label: "Data Barang",
        href: "/dashboard/outlet/inventaris-data", // Href semu untuk parent
        icon: Archive,
        subItems: [
          {
            label: "Produk Jualan",
            href: "/dashboard/outlet/inventaris/produk",
          },
          { label: "Kategori", href: "/dashboard/outlet/inventaris/kategori" },
          {
            label: "Bahan Baku / Resep",
            href: "/dashboard/outlet/inventaris/bahanBaku",
          },
        ],
      },
      {
        label: "Pantau Stok",
        href: "/dashboard/outlet/inventaris-pantau", // Href semu untuk parent
        icon: ClipboardList,
        subItems: [
          { label: "Stok Saat Ini", href: "/dashboard/outlet/inventaris/stok" },
          {
            label: "Hitung Fisik",
            href: "/dashboard/outlet/inventaris/stockOpname",
          },
          {
            label: "Koreksi Selisih",
            href: "/dashboard/outlet/inventaris/stockAdjustment",
          },
          {
            label: "Riwayat Pergerakan",
            href: "/dashboard/outlet/inventaris/jurnalStok",
          },
        ],
      },
      {
        // Menu tunggal untuk semua plan, di luar Suplai Gudang yang hanya Pro,
        // karena Basic dan Advanced tidak punya gudang (pemilik proyek,
        // 12 November 2026).
        label: "Pembelian Stok",
        href: "/dashboard/outlet/inventaris/pembelianStok",
        icon: ShoppingCart,
      },
      {
        label: "Suplai Gudang",
        href: "/dashboard/outlet/inventaris-suplai", // Href semu untuk parent
        icon: Truck,
        subItems: [
          {
            label: "Pengajuan Barang",
            href: "/dashboard/outlet/inventaris/pengajuanStok",
          },
          {
            label: "Terima Barang",
            href: "/dashboard/outlet/inventaris/penerimaanBarang",
          },
          {
            label: "Kirim Barang",
            href: "/dashboard/outlet/inventaris/pengirimanBarang",
          },
        ],
      },
    ],
  },
  {
    grup: "Manajemen Shift",
    items: [
      {
        label: "Kalender Jadwal",
        href: "/dashboard/outlet/jadwal",
        icon: CalendarDays,
      },
      {
        label: "Pola Roster",
        href: "/dashboard/outlet/pola-roster",
        icon: CalendarRange,
      },
      {
        label: "Master Shift",
        href: "/dashboard/outlet/shift",
        icon: Clock,
      },
      {
        // Rekap bulanan per staf (B358; pemilik proyek, 23 November 2026, desain D).
        label: "Rekap Absensi",
        href: "/dashboard/outlet/rekap-absensi",
        icon: CalendarCheck2,
      },
    ],
  },
  {
    grup: "Manajemen & Relasi",
    items: [
      {
        label: "Pelanggan",
        href: "/dashboard/outlet/pelanggan",
        icon: UserCircle,
      },
      {
        // Paket dan member (MB1a, desain B kanvas "Modul Membership").
        label: "Membership",
        href: "/dashboard/outlet/membership",
        icon: Crown,
      },
      {
        label: "Karyawan & Staff",
        href: "/dashboard/outlet/pengguna",
        icon: Users,
      },
      {
        label: "Pengaturan Outlet",
        href: "/dashboard/outlet/pengaturan",
        icon: Settings,
      },
    ],
  },
];

// --- 2. DEFINISI MENU GUDANG (WMS) ---
export const gudangMenus: MenuGroup[] = [
  {
    grup: null,
    items: [
      {
        label: "Dashboard WMS",
        href: "/dashboard/gudang",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    grup: "Manajemen Inventaris",
    items: [
      {
        label: "Barang Gudang",
        href: "/dashboard/gudang/inventaris",
        icon: Package,
      },
      {
        label: "Jurnal Stok",
        href: "/dashboard/gudang/jurnalStok",
        icon: BookOpen,
      },
      {
        label: "Stock Opname",
        href: "/dashboard/gudang/stockOpname",
        icon: ClipboardList,
      },
      {
        label: "Stock Adjustment",
        href: "/dashboard/gudang/stockAdjustment",
        icon: Scale,
      },
    ],
  },
  {
    grup: "Distribusi & WMS",
    items: [
      {
        label: "Pengajuan Stok",
        href: "/dashboard/gudang/pengajuanStok",
        icon: FileText,
      },
      {
        label: "Transfer Stok",
        href: "/dashboard/gudang/transferStok",
        icon: ArrowRightLeft,
      },
      {
        label: "Pengiriman Stok",
        href: "/dashboard/gudang/pengirimanStok",
        icon: Truck,
      },
      {
        label: "Penerimaan Stok",
        href: "/dashboard/gudang/penerimaanStok",
        icon: PackageCheck,
      },
      {
        label: "Pembelian Stok",
        href: "/dashboard/gudang/pembelianStok",
        icon: ShoppingCart,
      },
    ],
  },
  {
    grup: "Manajemen Shift",
    items: [
      {
        label: "Kalender Jadwal",
        href: "/dashboard/gudang/jadwal",
        icon: CalendarDays,
      },
      {
        label: "Pola Roster",
        href: "/dashboard/gudang/pola-roster",
        icon: CalendarRange,
      },
      {
        label: "Master Shift",
        href: "/dashboard/gudang/shift",
        icon: Clock,
      },
    ],
  },
  {
    grup: "Manajemen",
    items: [
      {
        label: "Petugas Gudang",
        href: "/dashboard/gudang/pengguna",
        icon: Users,
      },
      {
        label: "Pengaturan Gudang",
        href: "/dashboard/gudang/pengaturan",
        icon: Settings,
      },
    ],
  },
];

/**
 * Label menu untuk sebuah rute, dari menu outlet atau gudang (halaman
 * turunan memakai menu terdekatnya); null bila rute tidak punya menu. Dipakai
 * pesan 403 agar menyebut halaman yang ditolak.
 */
export function labelMenuRute(pathname: string): string | null {
  const semua = [...outletMenus, ...gudangMenus].flatMap((g) =>
    g.items.flatMap((i) => (i.subItems?.length ? i.subItems.map((s) => ({ href: s.href, label: s.label })) : [{ href: i.href, label: i.label }])),
  );
  const href = hrefMenuAktif(pathname, semua.map((m) => m.href));
  return href ? (semua.find((m) => m.href === href)?.label ?? null) : null;
}
