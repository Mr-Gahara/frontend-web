"use client";

import { KotakKesiapan } from "@/features/notifikasi/kotak-kesiapan";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  useDaftarPermission,
  useDaftarRole,
  useHapusRole,
  useLevelPenggunaAktif,
} from "@/features/role/hooks";
import { Permission, Role } from "@/types/role";
import { pesanError } from "@/lib/api/error";
import { IZIN_TERLARANG } from "@/features/role/constants";
import { toast } from "sonner";
import { Loader2, Plus, Shield, ShieldHalf, ArrowLeft } from "lucide-react"; // Ditambahkan ArrowLeft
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
import { Button } from "@/components/ui/button";
import { useSudahHidrasi } from "@/hooks/use-sudah-hidrasi";
import { useSession } from "@/lib/auth/useSession";
import { aksiRole } from "@/features/role/izin";

export default function RolesPage() {
  const router = useRouter();

  const mounted = useSudahHidrasi();
  // Tombol aksi mengikuti izin endpoint-nya (keputusan rancangan butir 14, PW73).
  const { permissions: izinSaya } = useSession();
  const aksi = aksiRole(izinSaya);
  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => {
    setExpandedRoles((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const { data: permissionsMaster = [], isLoading: permissionsLoading } =
    useDaftarPermission();

  const {
    data: roles = [],
    isLoading: rolesLoading,
    error: rolesError,
  } = useDaftarRole();

  const currentUserLevel = useLevelPenggunaAktif(roles);

  const allowedPermissionsMaster = permissionsMaster.filter(
    (p) => !IZIN_TERLARANG.includes(p.nama),
  );

  const groupMap = allowedPermissionsMaster.reduce(
    (acc, curr) => {
      if (!acc[curr.grup]) acc[curr.grup] = 0;
      acc[curr.grup]++;
      return acc;
    },
    {} as Record<string, number>,
  );

  useEffect(() => {
    if (rolesError) {
      toast.error("Gagal", {
        description:
          rolesError instanceof Error
            ? rolesError.message
            : "Gagal memuat peran.",
      });
    }
  }, [rolesError]);

  const deleteMutation = useHapusRole();

  const hapusRole = (id: string) =>
    deleteMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Berhasil", { description: "Role berhasil dihapus." });
        setDeleteTarget(null);
      },
      onError: (err) => {
        toast.error("Gagal", {
          description: pesanError(err, "Gagal menghapus role."),
        });
      },
    });

  const handleDelete = () => {
    if (!deleteTarget) return;
    hapusRole(deleteTarget.id);
  };

  if (!mounted) return null;

  const isLoading = rolesLoading || permissionsLoading;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 sm:px-4 sm:py-8">
      
      {/* HEADER DENGAN TOMBOL BACK */}
      <div className="flex flex-col gap-4 mb-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-fit cursor-pointer px-0 text-navy/60 hover:bg-transparent hover:text-navy font-semibold"
          onClick={() => router.push("/dashboard/outlet/pengaturan")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Kembali ke Laman Pengaturan
        </Button>

        {/* PERBAIKAN RESPONSIVE HEADER: flex-col di mobile, flex-row di desktop */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div className="space-y-1">
            <h1 className="text-judul font-bold tracking-tight text-navy">
              Posisi & Hak Akses
            </h1>
            <p className="text-isi font-medium text-navy/60">
              Kelola jabatan karyawan dan batasan wewenang mereka di sistem.
            </p>
          </div>
          {aksi.tambah && (
            <Button
              onClick={() => router.push("/dashboard/outlet/pengaturan/roles/buatRole")}
              size="aksi"
              className="cursor-pointer bg-navy text-gading hover:bg-navy/90 shadow-sm w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Tambah Posisi
            </Button>
          )}
        </div>
      </div>

      {/* Langkah kesiapan toko (PW18, KS13a). */}
      <KotakKesiapan langkah={["posisi"]} />

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-navy/60 mb-4" />
          <p className="text-isi font-bold text-navy/60">Memuat data posisi...</p>
        </div>
      )}

      {!isLoading && roles.length === 0 && (
        <div className="text-center py-12 border border-navy/10 rounded-2xl bg-krem shadow-sm">
          <p className="text-isi font-bold text-navy/60">
            Belum ada posisi karyawan yang dibuat.
          </p>
        </div>
      )}

      {roles.length > 0 && permissionsMaster.length > 0 && (
        <div className="flex flex-col gap-5">
          {roles.map((role, index) => {
            const roleIdentifier = role.id || `fallback-role-${index}`;
            const isExpanded = expandedRoles.has(roleIdentifier);

            const safeRolePerms = (role.permissions || []).filter((p: string | Permission) => {
              const permName = typeof p === "object" ? p.nama : p;
              return !IZIN_TERLARANG.includes(permName);
            });

            const canManage = role.level < currentUserLevel;

            const roleGroupCounts = safeRolePerms.reduce(
              (acc, p: string | Permission) => {
                const permName = typeof p === "object" ? p.nama : p;
                const masterData = allowedPermissionsMaster.find(
                  (m) => m.nama === permName,
                );
                if (masterData) {
                  if (!acc[masterData.grup]) acc[masterData.grup] = 0;
                  acc[masterData.grup]++;
                }
                return acc;
              },
              {} as Record<string, number>,
            );

            const summaries = Object.entries(roleGroupCounts).map(
              ([grup, count]) => {
                const totalInGroup = groupMap[grup] || 0;
                const isFullAccess = count === totalInGroup;
                return { grup, isFullAccess, count, totalInGroup };
              },
            );

            return (
              <div
                key={roleIdentifier}
                // Dibalut dengan warna Cream Gelap
                className="border border-navy/10 rounded-2xl p-5 md:p-6 bg-krem shadow-sm transition-all hover:shadow-md hover:border-navy/30"
              >
                {/* PERBAIKAN RESPONSIVE CARD HEADER */}
                {/* flex-col di mobile, flex-row di layar lebih besar (sm) */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                  
                  {/* Bagian Judul dan Deskripsi */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-subjudul text-navy capitalize">
                        {role.namaRole}
                      </p>
                      {role.level !== undefined && (
                        // Menggunakan warna Mustard untuk Badge Level
                        <span className="px-2.5 py-0.5 rounded-full bg-karamel text-white text-kecil font-bold shadow-sm">
                          Level {role.level}
                        </span>
                      )}
                    </div>
                    {role.deskripsi ? (
                      <p className="text-isi text-navy/70 font-medium leading-relaxed">
                        {role.deskripsi}
                      </p>
                    ) : (
                      <p className="text-isi text-navy/50 italic font-medium">
                        Tidak ada deskripsi pekerjaan.
                      </p>
                    )}
                  </div>

                  {/* Bagian Aksi (Jumlah Akses, Edit, Hapus) */}
                  {/* flex-wrap membiarkan elemen turun ke bawah jika layar sempit */}
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <span className="text-kecil text-navy bg-gading border border-navy/10 px-3 py-1.5 rounded-lg font-bold shadow-sm">
                      {safeRolePerms.length} / {allowedPermissionsMaster.length}{" "}
                      Akses
                    </span>
                    {aksi.ubah && (
                      <button
                        onClick={() =>
                          router.push(
                            `/dashboard/outlet/pengaturan/roles/${roleIdentifier}/edit`,
                          )
                        }
                        disabled={!canManage}
                        className="text-isi font-bold text-navy hover:underline cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:no-underline"
                      >
                        Edit
                      </button>
                    )}
                    {aksi.hapus && (
                      <button
                        onClick={() => setDeleteTarget(role)}
                        disabled={!canManage}
                        className="text-isi font-bold text-red-600/60 hover:underline cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:no-underline"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>

                {/* Garis Besar Wewenang (Area Khusus) */}
                <div className="mt-5 p-4 bg-gading rounded-xl border border-navy/5 shadow-inner">
                  <p className="text-kecil font-bold text-navy/50 mb-3 uppercase tracking-wider">
                    Garis Besar Wewenang
                  </p>
                  {summaries.length === 0 ? (
                    <p className="text-isi text-navy/50 italic font-medium">
                      Tidak memiliki hak akses apa pun.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {summaries.map((s, idx) => (
                        <span
                          key={s.grup || idx}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-kecil font-bold shadow-sm ${
                            s.isFullAccess
                              // Sage Green untuk Akses Penuh
                              ? "bg-sage text-gading"
                              // Mustard untuk Akses Sebagian
                              : "bg-karamel text-navy"
                          }`}
                        >
                          {s.isFullAccess ? (
                            <Shield className="h-3.5 w-3.5" />
                          ) : (
                            <ShieldHalf className="h-3.5 w-3.5" />
                          )}
                          {s.isFullAccess
                            ? `Akses Penuh ${s.grup}`
                            : `Akses Sebagian ${s.grup}`}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Detail Wewenang (Accordion) */}
                {safeRolePerms.length > 0 && (
                  <div className="mt-4">
                    <button
                      onClick={() => toggleExpand(roleIdentifier)}
                      className="text-kecil font-bold text-navy/60 hover:text-navy hover:underline cursor-pointer transition-colors"
                    >
                      {isExpanded
                        ? "Sembunyikan Detail Wewenang"
                        : "Lihat Rincian Spesifik Wewenang"}
                    </button>

                    {isExpanded && (
                      <div className="flex flex-wrap gap-2 mt-3 p-4 bg-navy/5 rounded-xl border border-navy/10">
                        {safeRolePerms.map((p: string | Permission, pIndex: number) => {
                          const permName = typeof p === "object" ? p.nama : p;
                          const permKey =
                            typeof p === "object" ? p.id || p.id || p.nama : p;
                          const masterData = allowedPermissionsMaster.find(
                            (m) => m.nama === permName,
                          );
                          return (
                            <span
                              key={permKey || `fallback-perm-${pIndex}`}
                              className="text-kecil px-2.5 py-1.5 rounded-lg bg-gading border border-navy/10 text-navy font-semibold shadow-sm"
                            >
                              {masterData?.deskripsi || permName}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* DIALOG HAPUS */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="bg-gading border-navy/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-navy">
              Hapus posisi {deleteTarget?.namaRole}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-navy/70 font-medium">
              Karyawan yang terikat dengan posisi ini akan kehilangan seluruh
              aksesnya ke sistem. Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer border-navy/20 text-navy hover:bg-navy/5 bg-transparent font-bold">
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              className="cursor-pointer bg-red-600 hover:bg-red-700 text-white font-bold"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Menghapus..." : "Hapus Posisi"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}