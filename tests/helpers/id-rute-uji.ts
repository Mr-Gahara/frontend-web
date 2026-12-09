import type { Page } from "@playwright/test";
import { api, type Auth } from "./transfer-uji";

/**
 * Sumber id nyata per rute ber-[id], dibaca sebagai Owner sebelum berpindah
 * pengguna, agar bagian halaman yang baru dipasang sesudah detail termuat
 * (misalnya form ubah) ikut tertelusuri. Tanpa data, id uji yang tidak ada.
 */
export const ID_UJI = "6a0000000000000000000000";
export const SUMBER_ID: Record<string, string> = {
  "/dashboard/outlet/penjualan/[id]": "/penjualan?page=1&limit=1",
  "/dashboard/outlet/penjualan/[id]/pembayaran": "/penjualan?page=1&limit=1&statusPenjualan=UNPAID",
  "/dashboard/outlet/keuangan/akunkas/[id]/ubah": "/akunkas",
  "/dashboard/outlet/keuangan/mesinKasir/[id]": "/sesikasir?page=1&limit=1&status=TUTUP",
  "/dashboard/outlet/keuangan/laporanTutupKasir/[id]": "/sesikasir/periode?page=1&limit=1&status=TUTUP",
  "/dashboard/outlet/reservasi/aset/[id]/edit": "/aset",
  "/dashboard/outlet/reservasi/tarif/[id]/edit": "/tarif",
  "/dashboard/outlet/reservasi/tipeAset/[id]/edit": "/tipeaset",
  "/dashboard/outlet/pengaturan/metodePembayaran/[id]": "/metodepembayaran",
  "/dashboard/outlet/pengaturan/roles/[id]/edit": "/role",
  "/dashboard/outlet/inventaris/produk/[id]/edit": "/produk?page=1&limit=1",
  "/dashboard/outlet/inventaris/bahanBaku/[id]/edit": "/bahanbaku",
  "/dashboard/outlet/inventaris/stockOpname/[id]": "/stockopname?page=1&limit=1&tipeLokasi=Outlet",
  "/dashboard/outlet/inventaris/stockAdjustment/[id]": "/stockopname/adjustments?page=1&limit=1&tipeLokasi=Outlet",
  "/dashboard/outlet/inventaris/pengajuanStok/[id]": "/pengajuanstok?page=1&limit=1",
  "/dashboard/outlet/inventaris/pengajuanStok/[id]/edit": "/pengajuanstok?page=1&limit=1&status=DRAFT",
  "/dashboard/outlet/inventaris/penerimaanBarang/[id]": "/transferstok?page=1&limit=1",
  "/dashboard/outlet/inventaris/pengirimanBarang/[id]": "/transferstok?page=1&limit=1",
  "/dashboard/outlet/inventaris/pengirimanBarang/[id]/edit": "/transferstok?page=1&limit=1&status=PENDING",
  "/dashboard/outlet/inventaris/pembelianStok/[id]": "/pembelianstok?page=1&limit=1",
  "/dashboard/gudang/stockOpname/[id]": "/stockopname?page=1&limit=1&tipeLokasi=Gudang",
  "/dashboard/gudang/stockAdjustment/[id]": "/stockopname/adjustments?page=1&limit=1&tipeLokasi=Gudang",
  "/dashboard/gudang/pengajuanStok/[id]": "/pengajuanstok?page=1&limit=1",
  "/dashboard/gudang/transferStok/[id]": "/transferstok?page=1&limit=1",
  "/dashboard/gudang/transferStok/[id]/edit": "/transferstok?page=1&limit=1&status=PENDING",
  "/dashboard/gudang/pembelianStok/[id]": "/pembelianstok?page=1&limit=1",
  "/dashboard/gudang/penerimaanStok/[id]": "/transferstok?page=1&limit=1",
};

/**
 * Sumber yang tidak dapat disaring tipe lokasi: dibatasi ke lokasi pertama
 * bertipe ruang rutenya (lokasi kerja pengguna uji, tests/helpers/terkunci-uji.ts),
 * agar staf berlokasi kerja membuka dokumen lokasinya sendiri. Backend menolak
 * detail lokasi lain dengan 403 (P65); tanpa ini pembelian terbaru tenant uji,
 * yang dapat berlokasi gudang, dibuka di rute outlet (PW75).
 */
const LOKASI_SUMBER: Record<string, "Outlet" | "Gudang"> = {
  "/dashboard/outlet/inventaris/pembelianStok/[id]": "Outlet",
  "/dashboard/gudang/pembelianStok/[id]": "Gudang",
};

type BerId = { _id?: string; id?: string; namaRole?: string; tipe?: string };
const idDari = (x: BerId) => x._id ?? x.id ?? "";

/**
 * Id nyata setiap rute ber-[id] menurut SUMBER_ID, dibaca dengan token Owner.
 * Baris pertama yang bukan role Owner dipakai; rute tanpa data tidak ada di
 * peta, sehingga pemanggil memakai ID_UJI.
 */
export async function ambilIdNyata(page: Page, owner: Auth): Promise<Map<string, string>> {
  const idNyata = new Map<string, string>();
  const lokasi = (await api<BerId[]>(page, owner, "GET", "/location")).data ?? [];
  for (const [pola, sumberDasar] of Object.entries(SUMBER_ID)) {
    const tipe = LOKASI_SUMBER[pola];
    const idLokasi = tipe ? idDari(lokasi.find((l) => l.tipe === tipe) ?? {}) : "";
    const sumber = idLokasi ? `${sumberDasar}&locationID=${idLokasi}` : sumberDasar;
    const r = await api<BerId[]>(page, owner, "GET", sumber);
    const pertama = (r.data ?? []).find((x) => !/^owner$/i.test(x.namaRole ?? ""));
    if (r.status === 200 && pertama) idNyata.set(pola, idDari(pertama));
  }
  return idNyata;
}
