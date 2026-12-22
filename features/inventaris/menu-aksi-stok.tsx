"use client";

import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/lib/auth/useSession";
import { IZIN } from "@/lib/auth/permissions";

interface Props {
  onUbahMinimum: () => void;
  onSesuaikanStok: () => void;
  /** Hanya diisi untuk baris yang boleh dihapus: barang gudang berstok 0 (PW78). */
  onHapus?: () => void;
}

/**
 * Aksi baris tabel stok di menu titik tiga (TB7a), dipakai stok outlet dan
 * inventaris gudang dengan label yang sama (TB16a). Setiap aksi mengikuti
 * izin endpoint-nya (keputusan rancangan butir 14, PW60): batas minimum
 * update-inventory-minimum, sesuaikan stok opname-inventory, hapus dari
 * gudang delete-inventory; tanpa satu pun menu tidak dipasang.
 */
export default function MenuAksiStok({ onUbahMinimum, onSesuaikanStok, onHapus }: Props) {
  const { permissions } = useSession();
  const ubahMinimum = permissions.includes(IZIN.ubahStokMinimum);
  const sesuaikan = permissions.includes(IZIN.opnameInventory);
  const hapus = Boolean(onHapus) && permissions.includes(IZIN.hapusInventory);
  if (!ubahMinimum && !sesuaikan && !hapus) return null;
  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 cursor-pointer text-navy/70 hover:text-navy hover:bg-navy/5"
          >
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">Buka menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="bg-gading border-navy/10">
          {ubahMinimum && (
            <DropdownMenuItem className="cursor-pointer font-bold text-navy/80" onClick={onUbahMinimum}>
              Ubah batas minimum
            </DropdownMenuItem>
          )}
          {sesuaikan && (
            <DropdownMenuItem className="cursor-pointer font-bold text-navy/80" onClick={onSesuaikanStok}>
              Sesuaikan stok
            </DropdownMenuItem>
          )}
          {hapus && (
            <DropdownMenuItem className="cursor-pointer font-bold text-rose-600 focus:text-rose-600" onClick={onHapus}>
              Hapus dari gudang
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}