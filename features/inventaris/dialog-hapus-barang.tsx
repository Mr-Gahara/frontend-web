"use client";

import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ApiError, pesanError } from "@/lib/api/error";
import type { Inventory } from "@/types/inventory";
import { useHapusInventory } from "./hooks";

interface Props {
  /** Baris stok yang akan dihapus; pasang dengan key id barisnya. */
  barang: Inventory;
  onTutup: () => void;
  onTerhapus?: () => void;
}

/** Penolakan tetap: barang berstok atau berriwayat (409), atau barisnya sudah tidak ada (404). */
const ditolakTetap = (err: Error | null) => err instanceof ApiError && (err.status === 409 || err.status === 404);

/**
 * Konfirmasi hapus barang gudang yang salah dimasukkan (PW78, keputusan Nizar
 * di frontend-web#3). Backend hanya menghapus baris stok 0 tanpa riwayat di
 * lokasinya (P95, butir 203); alasannya tampil di dialog dan tombol hapus
 * hilang, karena mencoba lagi tidak akan berhasil. Galat lain dapat diulang.
 */
export function DialogHapusBarang({ barang, onTutup, onTerhapus }: Props) {
  const nama = barang.item?.nama || "Barang ini";
  const hapus = useHapusInventory({
    onSuccess: () => {
      toast.success("Barang Dihapus dari Gudang", { description: `${nama} tidak lagi tercatat di gudang ini.` });
      onTerhapus?.();
      onTutup();
    },
  });
  const ditolak = ditolakTetap(hapus.error);
  return (
    <AlertDialog open onOpenChange={(buka) => !buka && !hapus.isPending && onTutup()}>
      <AlertDialogContent className="bg-gading border-navy/10">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-rose-600 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" /> Hapus dari Gudang?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-navy/70 font-medium">
            {nama} dihapus dari daftar barang gudang ini. Data master bahan bakunya dan stok di lokasi lain tidak
            berubah.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {hapus.error && (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-isi font-medium text-rose-700">
            {pesanError(hapus.error, "Barang gagal dihapus dari gudang.")}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={hapus.isPending}
            className="border-navy/20 text-navy hover:bg-navy/5 font-bold cursor-pointer"
          >
            {ditolak ? "Tutup" : "Batal"}
          </AlertDialogCancel>
          {!ditolak && (
            <AlertDialogAction
              onClick={(e) => {
                // Ditahan: dialog baru ditutup sesudah hapus berhasil.
                e.preventDefault();
                hapus.mutate(barang.id);
              }}
              disabled={hapus.isPending}
              className="bg-rose-600 text-gading hover:bg-rose-700 font-bold cursor-pointer border-none shadow-sm"
            >
              {hapus.isPending ? "Menghapus..." : "Ya, Hapus"}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
