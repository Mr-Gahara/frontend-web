"use client";

import { useMemo, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { isNotFound, pesanError } from "@/lib/api/error";
import { useDaftarMetodePembayaran } from "@/features/metode-pembayaran/hooks";
import { metodeAktif } from "@/features/metode-pembayaran/filter";
import { useBuatPembayaran } from "@/features/pembayaran/hooks";
import {
  KETERANGAN_METODE_LACI,
  kembalianPembayaran,
  metodeLaciMesinKasir,
  nominalDariTeks,
  uangDiterimaDikirim,
  teksAkunTujuan,
  susunPayloadPembayaran,
  validasiPembayaran,
} from "@/features/pembayaran/payload";
import { usePenjualan } from "./hooks";
import { useDaftarMesinKasir } from "@/features/sesi-kasir/hooks";
import { IZIN } from "@/lib/auth/permissions";
import { useSession } from "@/lib/auth/useSession";
import { toast } from "sonner";
import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  ArrowLeft,
  Wallet,
  Banknote,
  ReceiptText,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";

interface PropsHalamanPembayaranPenjualan {
  id: string;
}

export default function HalamanPembayaranPenjualan({ id: penjualanID }: PropsHalamanPembayaranPenjualan) {
  const router = useRouter();

  // --- STATE FORM ---
  const [jumlahBayarStr, setJumlahBayarStr] = useState("");
  const [metodePembayaranID, setMetodePembayaranID] = useState("");
  const [catatan, setCatatan] = useState("");
  // Uang tunai dari pelanggan: opsional, hanya metode tunai (UT1a).
  const [uangDiterimaStr, setUangDiterimaStr] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [formError, setFormError] = useState("");

  const {
    data: penjualan,
    isLoading: loadingPenjualan,
    error: errorPenjualan,
  } = usePenjualan(penjualanID);

  const daftarMetode = useDaftarMetodePembayaran();
  const metodeList = useMemo(() => metodeAktif(daftarMetode.data ?? []), [daftarMetode.data]);
  const metodeTerpilih = metodeList.find((m) => m.id === metodePembayaranID);
  const tunai = metodeTerpilih?.kategori === "tunai";
  // PB15a: metode tunai berlaci mesin kasir dinonaktifkan bagi yang dapat
  // membaca daftar mesin kasir; yang lain menerima 409 lewat toast (B325).
  const { permissions } = useSession();
  const mesinKasir = useDaftarMesinKasir(permissions.includes(IZIN.kelolaPerangkatKasir));
  const mesinList = mesinKasir.data ?? [];

  // Dialog konfirmasi hanya tertutup saat berhasil; saat gagal tetap terbuka
  // beserta pesannya (keputusan Fase 0). Kedua tombolnya nonaktif selama
  // permintaan berjalan, dan permintaan membawa kunci idempotensi (keputusan
  // RH1a): satu kunci per pengisian form, dibuat saat form pertama kali lolos
  // validasi dan dipakai ulang bila permintaan diulang, sehingga kiriman ulang
  // tidak mencatat pembayaran kedua (backend nizar 3c9c19f).
  const kunciIdempotensi = useRef<string | null>(null);
  const createPembayaranMutation = useBuatPembayaran({
    onSuccess: () => {
      toast.success("Berhasil", { description: "Pembayaran sukses dicatat." });
      router.push(`/dashboard/outlet/penjualan/${penjualanID}`);
    },
    onError: (err) => {
      toast.error("Gagal", {
        description: pesanError(err, "Transaksi pembayaran ditolak sistem."),
      });
    },
  });

  const handleValidation = (e: React.FormEvent) => {
    e.preventDefault();
    const pesan = validasiPembayaran(
      { metodePembayaranID, jumlahBayarStr, uangDiterimaStr, tunai },
      penjualan ? penjualan.sisaTagihan : null,
      formatRupiah,
    );
    setFormError(pesan ?? "");
    if (pesan) return;
    kunciIdempotensi.current ??= crypto.randomUUID();
    setShowConfirm(true);
  };

  const executePayment = () => {
    createPembayaranMutation.mutate({
      payload: susunPayloadPembayaran(
        { penjualanID, metodePembayaranID, jumlahBayarStr, catatan, uangDiterimaStr, tunai },
        new Date(),
      ),
      kunci: kunciIdempotensi.current ?? crypto.randomUUID(),
    });
  };

  // Kalkulasi Otomatis (Kembalian, dll)
  const nominalInput = nominalDariTeks(jumlahBayarStr) ?? 0;
  const sisaTagihan = penjualan?.sisaTagihan || 0;
  const sisaSetelahBayar = Math.max(0, sisaTagihan - nominalInput);
  const uangDiterima = uangDiterimaDikirim({ uangDiterimaStr, tunai });
  const kembalian = kembalianPembayaran(uangDiterima, nominalInput);

  if (loadingPenjualan)
    return (
      <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-4">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-navy border-t-transparent"></div>
        <p className="text-isi font-bold text-navy/60">
          Memuat data tagihan...
        </p>
      </div>
    );
  if (!penjualan) {
    // Tidak ditemukan dibedakan dari gagal memuat, tanpa pengalihan otomatis
    // (sejalan dengan detail penjualan).
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 sm:px-4 py-16 text-center">
        <p role="alert" className="text-isi font-bold text-navy/70">
          {!errorPenjualan || isNotFound(errorPenjualan)
            ? "Penjualan tidak ditemukan."
            : pesanError(errorPenjualan, "Gagal memuat data tagihan.")}
        </p>
        <Button variant="outline" onClick={() => router.push("/dashboard/outlet/penjualan")}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Kembali ke Daftar
        </Button>
      </div>
    );
  }

  if (penjualan.statusPenjualan === "DRAFT" || penjualan.statusPenjualan === "VOID") {
    // DRAFT belum dapat dibayar dan VOID tidak dapat dibayar lagi (backend 465b438).
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 sm:px-4 py-16 text-center">
        <p role="alert" className="text-isi font-bold text-navy/70">
          {penjualan.statusPenjualan === "DRAFT"
            ? "Penjualan masih Draft. Simpan penjualan lewat Finalisasi Invoice di halaman detail sebelum menerima pembayaran."
            : "Penjualan sudah dibatalkan dan tidak dapat dibayar."}
        </p>
        <Button variant="outline" onClick={() => router.push(`/dashboard/outlet/penjualan/${penjualanID}`)}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Ke Detail Penjualan
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 sm:px-4 sm:py-8">
      {/* HEADER */}
      <div className="flex flex-col gap-4">
        <Button
          variant="ghost"
          size="sm"
          className="w-fit cursor-pointer px-0 text-navy/60 hover:bg-transparent hover:text-navy font-semibold transition-colors"
          onClick={() => router.push(`/dashboard/outlet/penjualan/${penjualanID}`)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Kembali
        </Button>
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <h1 className="text-judul font-bold tracking-tight text-navy">
              Terima Pembayaran
            </h1>
            <p className="text-isi font-medium text-navy/60">
              Catat penerimaan pembayaran untuk No. Referensi:{" "}
              <span className="font-bold font-mono text-navy">
                {penjualan.noReferensi}
              </span>
            </p>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-kecil font-bold text-navy/60">Tanggal Transaksi</p>
            <p className="font-bold text-isi text-navy">
              {format(new Date(penjualan.tanggalTransaksi), "dd MMM yyyy", {
                locale: localeID,
              })}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* PANEL KIRI: FORM INPUT PEMBAYARAN */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <form
            onSubmit={handleValidation}
            className="rounded-2xl border border-navy/10 bg-krem p-6 sm:p-8 shadow-sm space-y-6"
          >
            <div className="flex items-center gap-2 border-b border-navy/10 pb-3 mb-2">
              <Wallet className="h-5 w-5 text-karamel" />
              <h2 className="text-subjudul font-bold text-navy">
                Detail Penerimaan Pembayaran
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Pilihan Metode Pembayaran */}
              <div className="space-y-2">
                <label htmlFor="metode-pembayaran" className="text-isi font-bold text-navy">
                  Metode Pembayaran <span className="text-red-500">*</span>
                </label>
                <Select
                  value={metodePembayaranID}
                  onValueChange={(id) => {
                    setMetodePembayaranID(id);
                    // Metode non-tunai mengosongkan uang diterima (UT1a).
                    if (metodeList.find((m) => m.id === id)?.kategori !== "tunai") setUangDiterimaStr("");
                  }}
                >
                  <SelectTrigger id="metode-pembayaran" className="w-full cursor-pointer bg-gading border-navy/20 text-navy font-medium">
                    <SelectValue placeholder="Pilih metode..." />
                  </SelectTrigger>
                  <SelectContent className="bg-gading border-navy/10 text-navy">
                    {metodeList.map((metode) => {
                      const validId = metode.id;
                      const laci = metodeLaciMesinKasir(metode, mesinList);
                      return (
                        <SelectItem
                          key={validId}
                          value={validId}
                          disabled={laci}
                          className="cursor-pointer hover:bg-navy/5 font-medium"
                        >
                          <span className="flex flex-col items-start">
                            {metode.namaPembayaran}
                            {laci && (
                              <span className="text-kecil font-normal text-navy/60">{KETERANGAN_METODE_LACI}</span>
                            )}
                          </span>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* Akun kas tujuan ditentukan backend dari metode (backend 465b438) */}
              <div className="space-y-2">
                <p className="text-isi font-bold text-navy">Akun Kas Tujuan</p>
                <p
                  aria-label="Akun Kas Tujuan"
                  className="flex h-9 items-center rounded-md border border-navy/10 bg-gading/60 px-3 text-isi font-medium text-navy"
                >
                  {teksAkunTujuan(metodeTerpilih)}
                </p>
                <p className="text-kecil font-medium text-navy/50">
                  Mengikuti akun kas metode pembayaran yang dipilih.
                </p>
              </div>
            </div>

            <div className="h-px w-full bg-navy/10" />

            {/* Input Nominal */}
            <div className="space-y-2 pt-2">
              <label className="text-isi font-bold text-navy" htmlFor="jumlahBayar">
                Jumlah Bayar (Rp) <span className="text-red-500">*</span>
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  id="jumlahBayar"
                  type="text"
                  inputMode="numeric"
                  className="text-subjudul font-bold h-12 bg-gading border-navy/20 text-navy"
                  placeholder="0"
                  value={jumlahBayarStr}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/\D/g, "");
                    setJumlahBayarStr(
                      raw ? new Intl.NumberFormat("id-ID").format(parseInt(raw, 10)) : "",
                    );
                  }}
                />
                <Button
                  type="button"
                  className="h-12 px-6 cursor-pointer bg-sage/10 text-sage hover:bg-sage/20 font-bold border-none shadow-none shrink-0"
                  onClick={() =>
                    setJumlahBayarStr(
                      new Intl.NumberFormat("id-ID").format(sisaTagihan),
                    )
                  }
                >
                  Bayar Uang Pas
                </Button>
              </div>
              <p className="text-kecil font-medium text-navy/50 mt-1">
                Masukkan nominal angka. Maksimal setara dengan total sisa
                tagihan.
              </p>
            </div>

            {/* Uang diterima: opsional, hanya metode tunai (UT1a) */}
            {tunai && (
              <div className="space-y-2 pt-2">
                <label className="text-isi font-bold text-navy" htmlFor="uangDiterima">
                  Uang Diterima (Rp) <span className="text-navy/50 font-medium">(Opsional)</span>
                </label>
                <Input
                  id="uangDiterima"
                  type="text"
                  inputMode="numeric"
                  className="text-subjudul font-bold h-12 bg-gading border-navy/20 text-navy"
                  placeholder="0"
                  value={uangDiterimaStr}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/\D/g, "");
                    setUangDiterimaStr(
                      raw ? new Intl.NumberFormat("id-ID").format(parseInt(raw, 10)) : "",
                    );
                  }}
                />
                <p className="text-kecil font-medium text-navy/50 mt-1">
                  Uang tunai dari pelanggan, untuk menghitung kembalian. Kas
                  bertambah sebesar jumlah bayar.
                </p>
              </div>
            )}

            {/* Catatan */}
            <div className="space-y-2 pt-2 border-t border-navy/10 mt-2">
              <label className="text-isi font-bold text-navy" htmlFor="catatanBayar">
                Catatan Pembayaran <span className="text-navy/50 font-medium">(Opsional)</span>
              </label>
              <Input
                id="catatanBayar"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Misal: Pembayaran DP 50% via Transfer"
                className="bg-gading border-navy/20 text-navy placeholder:text-navy/30 font-medium"
              />
            </div>

            {formError && (
              <p className="text-isi font-bold text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">
                {formError}
              </p>
            )}

            <div className="pt-6 border-t border-navy/10">
              <Button
                type="submit"
                className="w-full h-14 text-besar cursor-pointer bg-sage text-gading hover:bg-sage/90 font-bold shadow-sm"
                disabled={penjualan.sisaTagihan <= 0}
              >
                {penjualan.sisaTagihan <= 0
                  ? "Tagihan Sudah Lunas"
                  : "Proses Pembayaran"}
              </Button>
            </div>
          </form>
        </div>

        {/* PANEL KANAN: RINGKASAN TAGIHAN (Sticky) */}
        <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-6">
          <div className="rounded-2xl border border-navy/10 bg-navy text-gading p-6 sm:p-8 shadow-md space-y-5">
            <div className="flex items-center gap-2 border-b border-gading/20 pb-3 uppercase tracking-widest text-karamel">
              <ReceiptText className="h-4 w-4" />
              <h2 className="font-bold text-subjudul">
                Ringkasan Tagihan
              </h2>
            </div>

            <div className="space-y-3 text-isi">
              <div className="flex justify-between text-gading/80 font-medium">
                <span>Total Tagihan Awal</span>
                <span className="font-mono text-gading">
                  {formatRupiah(penjualan.totalTagihan)}
                </span>
              </div>
              <div className="flex justify-between text-sage font-bold">
                <span>Telah Dibayar</span>
                <span className="font-mono">{formatRupiah(penjualan.totalDibayar)}</span>
              </div>

              <div className="border-t border-gading/20 pt-4 flex justify-between items-center">
                <span className="text-besar font-bold text-rose-300">
                  Sisa Tagihan
                </span>
                <span className="text-subjudul font-black text-rose-300 font-mono">
                  {formatRupiah(penjualan.sisaTagihan)}
                </span>
              </div>
            </div>

            {/* Simulasi Setelah Pembayaran Ini */}
            {nominalInput > 0 && (
              <div className="bg-gading/10 p-5 rounded-xl space-y-3 mt-6 border border-gading/5">
                <p className="text-mikro font-bold text-gading/50 uppercase tracking-widest mb-2">
                  Simulasi Setelah Pembayaran
                </p>
                <div className="flex justify-between text-isi font-medium text-gading/80">
                  <span>Akan Dibayar</span>
                  <span className="font-mono text-gading">
                    {formatRupiah(nominalInput)}
                  </span>
                </div>
                <div className="flex justify-between text-isi font-bold border-t border-gading/20 pt-3">
                  <span>Sisa Hutang Baru</span>
                  <span
                    className={`font-mono text-subjudul ${
                      sisaSetelahBayar === 0
                        ? "text-sage" // Sage Green
                        : "text-rose-300"
                    }`}
                  >
                    {formatRupiah(sisaSetelahBayar)}
                  </span>
                </div>
                {uangDiterima !== null && (
                  <>
                    <div className="flex justify-between text-isi font-medium text-gading/80 border-t border-gading/20 pt-3">
                      <span>Uang Diterima</span>
                      <span className="font-mono text-gading">{formatRupiah(uangDiterima)}</span>
                    </div>
                    <div className="flex justify-between text-isi font-bold">
                      <span>Kembalian</span>
                      <span className="font-mono text-subjudul text-karamel">
                        {kembalian === null ? "-" : formatRupiah(kembalian)}
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-karamel/30 bg-gading p-5 shadow-sm flex items-start gap-4">
            <div className="p-2 bg-karamel/10 rounded-lg shrink-0">
              <Banknote className="h-5 w-5 text-karamel" />
            </div>
            <div className="text-isi text-navy/70">
              <p className="font-bold text-navy mb-1">Peringatan Audit Kasir</p>
              <p className="font-medium leading-relaxed">
                Pastikan nominal yang diketik sesuai dengan uang fisik atau
                saldo mutasi bank yang Anda terima. Aksi ini akan mempengaruhi
                laporan neraca tutup kas Anda.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* DIALOG KONFIRMASI */}
      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent className="bg-gading border-navy/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-navy">Konfirmasi Pembayaran</AlertDialogTitle>
            <AlertDialogDescription className="text-navy/70 font-medium">
              Anda akan mencatat pembayaran sebesar{" "}
              <strong className="text-navy font-mono text-besar">
                {formatRupiah(nominalInput)}
              </strong>{" "}
              ke dalam sistem.
              {uangDiterima !== null && kembalian !== null && (
                <>
                  {" "}
                  Uang diterima {formatRupiah(uangDiterima)}, kembalian{" "}
                  {formatRupiah(kembalian)}.
                </>
              )}{" "}
              Lanjutkan?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={createPembayaranMutation.isPending}
              className="cursor-pointer border-navy/20 text-navy hover:bg-navy/5 font-bold"
            >
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                executePayment();
              }}
              disabled={createPembayaranMutation.isPending}
              className="cursor-pointer bg-sage hover:bg-sage/90 text-gading font-bold"
            >
              {createPembayaranMutation.isPending
                ? "Memproses..."
                : "Ya, Catat Pembayaran"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}