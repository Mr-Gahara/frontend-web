"use client";

import { CatatanSyarat } from "@/components/catatan-syarat";
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { PenggunaRequest, PenggunaItem } from "@/types/pengguna";
import { Role } from "@/types/role";
import type { Lokasi } from "@/types/location";
import {
  PERINGATAN_LOKASI_KERJA_GUDANG,
  PERINGATAN_LOKASI_KERJA_STOK,
  TANPA_LOKASI_KERJA,
  peringatanLokasiKerjaGudang,
  peringatanLokasiKerjaStok,
} from "@/features/pengguna/lokasi-kerja";
import { X, UserPlus, UserCog, Smartphone, Monitor, MonitorSmartphone } from "lucide-react";

interface PenggunaFormDialogProps {
  showDialog: boolean;
  setShowDialog: (open: boolean) => void;
  editTarget: PenggunaItem | null;
  form: PenggunaRequest;
  setForm: React.Dispatch<React.SetStateAction<PenggunaRequest>>;
  formError: string;
  handleSubmit: (e: React.FormEvent) => void;
  isPending: boolean;
  isSelf: boolean;
  isOwner: boolean;
  roleList: Role[];
  currentUserLevel: number;
  /** Isian lokasi kerja (B269); tampil hanya bila read-location dan bukan Owner. */
  lokasiKerja: { tampil: boolean; pilihan: Lokasi[]; memuat: boolean };
}

export default function PenggunaFormDialog({
  showDialog,
  setShowDialog,
  editTarget,
  form,
  setForm,
  formError,
  handleSubmit,
  isPending,
  isSelf,
  isOwner,
  roleList,
  currentUserLevel,
  lokasiKerja,
}: PenggunaFormDialogProps) {

  // Logic untuk menentukan kartu akses mana yang sedang aktif
  const isAppOnly = form.aksesType?.length === 1 && form.aksesType.includes("app");
  const isWebOnly = form.aksesType?.length === 1 && form.aksesType.includes("web");
  const isBoth = form.aksesType?.length === 2;

  const handleAksesSelect = (type: "app" | "web" | "both") => {
    if (isSelf) return; // Disable perubahan jika mengedit diri sendiri

    if (type === "app") {
      setForm((prev) => ({ ...prev, aksesType: ["app"] }));
    } else if (type === "web") {
      setForm((prev) => ({ ...prev, aksesType: ["web"] }));
    } else if (type === "both") {
      setForm((prev) => ({ ...prev, aksesType: ["app", "web"] }));
    }
  };

  return (
    <Dialog open={showDialog} onOpenChange={setShowDialog}>
      {/* 
        TWEAK: sm:max-w-[540px] untuk memperlebar pop up 
        p-6 sm:p-8 untuk memberikan ruang lega (breathing room)
      */}
      <DialogContent className="sm:max-w-135 border-navy/10 bg-krem p-6 sm:p-8 [&>button]:hidden rounded-[1.5rem] shadow-xl">
        
        {/* CUSTOM HEADER */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-navy/15 bg-gading text-navy">
              {editTarget ? <UserCog className="h-6 w-6" /> : <UserPlus className="h-6 w-6" />}
            </div>
            <div>
              <DialogTitle className="text-judul font-bold text-navy">
                {editTarget ? "Edit Pengguna" : "Tambah Pengguna"}
              </DialogTitle>
              <DialogDescription className="text-isi font-semibold text-navy/60 mt-0.5">
                {editTarget
                  ? "Perbarui data informasi akun pengguna."
                  : "Isi form berikut untuk menambahkan akun baru."}
              </DialogDescription>
            </div>
          </div>
          {/* TWEAK: Tombol X dibikin clean tanpa border bundar, cursor pointer */}
          <button 
            type="button"
            aria-label="Tutup"
            onClick={() => setShowDialog(false)}
            className="flex items-center justify-center p-2 rounded-md text-navy hover:bg-navy/10 transition-colors cursor-pointer"
          >
            <X className="h-6 w-6 stroke-[2.5px]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          
          {/* HAK AKSES PLATFORM - CARD SELECTION */}
          {/* Grup radio agar dapat dipilih lewat keyboard dan terbaca
              pembaca layar; kartu tetap terkunci saat mengedit diri sendiri (PW40). */}
          <div className="space-y-2.5">
            <label id="label-hak-akses" className="text-isi font-bold text-navy">Hak Akses Platform</label>
            <div role="radiogroup" aria-labelledby="label-hak-akses" className="grid grid-cols-3 gap-3">
              {(
                [
                  { tipe: "app", label: "App Kasir", Ikon: Smartphone, terpilih: isAppOnly },
                  { tipe: "web", label: "Web Backoffice", Ikon: Monitor, terpilih: isWebOnly },
                  { tipe: "both", label: "Keduanya", Ikon: MonitorSmartphone, terpilih: isBoth },
                ] as const
              ).map(({ tipe, label, Ikon, terpilih }) => (
                <button
                  key={tipe}
                  type="button"
                  role="radio"
                  aria-checked={terpilih}
                  disabled={isSelf}
                  onClick={() => handleAksesSelect(tipe)}
                  className={`flex flex-col items-center justify-center py-4 px-2 rounded-xl border transition-all cursor-pointer ${
                    terpilih
                      ? "bg-navy border-navy text-gading shadow-md"
                      : "bg-gading border-navy/15 text-navy hover:border-navy/40"
                  } ${isSelf ? "opacity-60 cursor-not-allowed" : ""}`}
                >
                  <Ikon className={`h-7 w-7 mb-2.5 ${terpilih ? "stroke-[2.5px]" : "stroke-[2px]"}`} />
                  <span className="text-isi font-bold">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-isi font-bold text-navy" htmlFor="nama">Nama Lengkap</label>
            <Input
              id="nama"
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              placeholder="Masukkan nama pengguna"
              className="bg-gading text-navy text-isi border-navy/15 focus-visible:ring-navy/50 font-medium h-12 rounded-xl px-4"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-isi font-bold text-navy" htmlFor="nomorHp">
                Nomor HP <span className="text-navy/50 font-semibold">(opsional)</span>
              </label>
              <Input
                id="nomorHp"
                value={form.nomorHp ?? ""}
                onChange={(e) => setForm({ ...form, nomorHp: e.target.value })}
                placeholder="081234..."
                className="bg-gading text-navy text-isi border-navy/15 focus-visible:ring-navy/50 font-medium h-12 rounded-xl px-4"
              />
            </div>

            {(!isSelf || isOwner) ? (
              <div className="space-y-2">
                <label className="text-isi font-bold text-navy" htmlFor="pin">PIN Keamanan</label>
                <Input
                  id="pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={form.pin ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      pin: e.target.value.replace(/\D/g, "").slice(0, 6),
                    })
                  }
                  placeholder={editTarget ? "Kosongkan jika tetap" : "Masukkan PIN"}
                  className="bg-gading text-navy text-isi border-navy/15 focus-visible:ring-navy/50 font-medium h-12 rounded-xl px-4"
                  required={!editTarget}
                />
              </div>
            ) : (
              <div className="space-y-2 flex flex-col justify-end">
                <span className="text-isi font-semibold text-navy/50 italic pb-3">PIN hanya dapat diubah oleh Owner</span>
              </div>
            )}
          </div>

          {/* Daftar role termuat (Owner selalu ada) tetapi tidak ada posisi
              di bawah level pengguna ini (KS12a): staf belum dapat dibuat. */}
          {!isSelf && roleList.length > 0 && roleList.every((role) => role.level >= currentUserLevel) && (
            <CatatanSyarat
              isi="Belum ada posisi yang dapat diberikan ke karyawan. Buat posisi dulu di Posisi & Hak Akses, lalu pilih di sini."
              tautan={{ href: "/dashboard/outlet/pengaturan/roles", label: "Buat posisi" }}
            />
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="peran-pengguna" className="text-isi font-bold text-navy">Peran / Role</label>
              <Select
                value={form.roleID}
                onValueChange={(value) => setForm({ ...form, roleID: value })}
                disabled={isSelf}
              >
                <SelectTrigger id="peran-pengguna" className="w-full bg-gading text-navy text-isi border-navy/15 focus:ring-navy/50 font-medium h-12 rounded-xl px-4">
                  <SelectValue placeholder="Pilih role" />
                </SelectTrigger>
                <SelectContent className="bg-krem border-navy/10 text-navy font-medium">
                  {roleList
                    .filter((role: Role) => role.level < currentUserLevel)
                    .map((role: Role) => {
                      const roleIdValue = role.id;
                      return (
                        <SelectItem key={roleIdValue} value={String(roleIdValue)} className="cursor-pointer text-isi">
                          {role.namaRole}
                        </SelectItem>
                      );
                    })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="status-pengguna" className="text-isi font-bold text-navy">Status</label>
              <Select
                value={form.status}
                onValueChange={(value) => setForm({ ...form, status: value as "aktif" | "non-aktif" })}
                disabled={isSelf}
              >
                <SelectTrigger id="status-pengguna" className="w-full bg-gading text-navy text-isi border-navy/15 focus:ring-navy/50 font-medium h-12 rounded-xl px-4">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-krem border-navy/10 text-navy font-medium">
                  <SelectItem value="aktif" className="cursor-pointer text-isi">Aktif</SelectItem>
                  <SelectItem value="non-aktif" className="cursor-pointer text-red-600 focus:text-red-700 text-isi">Non-Aktif</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {lokasiKerja.tampil && (
            <div className="space-y-2">
              <label className="text-isi font-bold text-navy" htmlFor="lokasi-kerja">Lokasi Kerja</label>
              <Select
                value={form.locationID ?? TANPA_LOKASI_KERJA}
                onValueChange={(value) =>
                  setForm({ ...form, locationID: value === TANPA_LOKASI_KERJA ? null : value })
                }
                disabled={isSelf || lokasiKerja.memuat}
              >
                <SelectTrigger
                  id="lokasi-kerja"
                  className="w-full bg-gading text-navy text-isi border-navy/15 focus:ring-navy/50 font-medium h-12 rounded-xl px-4"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-krem border-navy/10 text-navy font-medium">
                  <SelectItem value={TANPA_LOKASI_KERJA} className="cursor-pointer text-isi">
                    Tidak dibatasi
                  </SelectItem>
                  {lokasiKerja.pilihan.map((lokasi) => (
                    <SelectItem key={lokasi.id} value={lokasi.id} className="cursor-pointer text-isi">
                      {lokasi.nama} ({lokasi.tipe})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-kecil font-medium text-navy/60">
                Staf hanya dapat mengelola stok di lokasi ini. Pilih Tidak dibatasi untuk semua lokasi toko.
              </p>
              {peringatanLokasiKerjaStok(
                roleList.find((r) => r.id === form.roleID),
                form.locationID ?? null,
              ) && (
                <p role="status" className="text-kecil font-bold text-karamel-tua">
                  {PERINGATAN_LOKASI_KERJA_STOK}
                </p>
              )}
              {peringatanLokasiKerjaGudang(
                roleList.find((r) => r.id === form.roleID),
                lokasiKerja.pilihan.find((l) => l.id === form.locationID),
              ) && (
                <p role="status" className="text-kecil font-bold text-karamel-tua">
                  {PERINGATAN_LOKASI_KERJA_GUDANG}
                </p>
              )}
            </div>
          )}

          {formError && (
            <p className="text-isi text-red-600 font-bold bg-red-500/10 px-4 py-3 rounded-xl border border-red-500/20 mt-1">
              {formError}
            </p>
          )}

          {/* ACTION BUTTON FULL WIDTH */}
          <Button
            type="submit"
            disabled={isPending}
            className="w-full h-14 mt-4 rounded-xl cursor-pointer bg-navy text-gading hover:bg-navy/90 text-besar font-bold shadow-md transition-all active:scale-[0.98]"
          >
            {isPending ? "Menyimpan Data..." : "Simpan Pengguna"}
          </Button>

        </form>
      </DialogContent>
    </Dialog>
  );
}