"use client";

import { KotakKesiapan } from "@/features/notifikasi/kotak-kesiapan";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { pesanError } from "@/lib/api/error";
import { useDaftarBahanBaku } from "@/features/bahan-baku/hooks";
import { useDaftarKategori } from "@/features/kategori/hooks";
import { useLokasiAktif } from "@/features/inventaris/hooks";
import { useSession } from "@/lib/auth/useSession";
import { IZIN } from "@/lib/auth/permissions";
import { useSimpanProduk } from "./hooks";
import { susunPayloadProduk } from "./payload";
import { BagianResepProduk } from "./bagian-resep-produk";
import {
  keAngka,
  buatSkemaProduk,
  type NilaiFormProduk,
} from "./schema";
import type { Produk } from "@/types/produk";

// --- Form & Validation ---
import { useForm, Controller, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

// --- Components ---
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ArrowLeft,
  Check,
  ChevronsUpDown,
  PackagePlus,
  Info,
} from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type ModeFormProduk = "buat" | "edit";

const URL_DAFTAR_PRODUK = "/dashboard/outlet/inventaris/produk";

/** Teks yang berbeda antara mode buat dan edit; isinya mengikuti teks halaman sebelumnya. */
const TEKS = {
  buat: {
    judul: "Tambah Produk",
    deskripsi:
      "Masukkan informasi detail, harga, dan resep bahan baku (jika ada) untuk produk baru.",
    judulStok: "Stok Awal",
    petunjukStok:
      "Masukkan stok awal. Anda dapat membiarkannya 0 dan melakukan Stok Opname nanti.",
    petunjukStokResep:
      "Input stok dinonaktifkan karena Anda menggunakan Resep. Stok dihitung otomatis dari bahan baku.",
    deskripsiResep:
      "Tambahkan bahan baku jika produk ini diproduksi/diracik (Bill of Materials).",
    resepKosong: "Produk ini akan dianggap sebagai barang jadi.",
    tombolSimpan: "Simpan Produk Baru",
    tombolMenyimpan: "Menyimpan Data...",
    berhasil: "Produk baru berhasil ditambahkan.",
    gagal: "Gagal menambahkan produk baru.",
  },
  edit: {
    judul: "Edit Produk",
    deskripsi: "Perbarui informasi produk.",
    judulStok: "Stok Sistem",
    petunjukStok:
      "Edit stok produk. Disarankan merubah stok melalui jurnal Penyesuaian / Stok Opname agar riwayat tercatat.",
    petunjukStokResep:
      "Input stok dinonaktifkan karena produk menggunakan resep. Stok terhitung otomatis dari bahan baku.",
    deskripsiResep: "Ubah resep jika ada penyesuaian penggunaan komposisi.",
    resepKosong: "Produk ini saat ini berstatus sebagai barang jadi.",
    tombolSimpan: "Simpan Perubahan",
    tombolMenyimpan: "Menyimpan Perubahan...",
    berhasil: "Perubahan produk berhasil disimpan.",
    gagal: "Gagal memperbarui produk.",
  },
} as const;

function nilaiAwalDari(produk?: Produk): NilaiFormProduk {
  if (!produk) {
    return {
      namaProduk: "",
      kategoriID: "",
      gambarProduk: "",
      keterangan: "",
      hargaDasar: 0,
      hargaJual: 0,
      stok: 0,
      stokMinimum: 0,
      isUnlimitedStok: false,
      resep: [],
    };
  }
  return {
    namaProduk: produk.namaProduk,
    kategoriID: produk.kategoriID,
    gambarProduk: produk.gambarProduk ?? "",
    keterangan: produk.keterangan ?? "",
    hargaDasar: produk.hargaDasar,
    hargaJual: produk.hargaJual,
    stok: produk.stok,
    stokMinimum: produk.stokMinimum ?? 0,
    isUnlimitedStok: produk.isUnlimitedStok ?? false,
    resep: produk.resep.map((r) => ({
      bahanBakuID: r.bahanBakuID,
      jumlah: r.jumlah,
      satuan: r.satuan,
    })),
  };
}

interface PropsFormProduk {
  mode: ModeFormProduk;
  /** Produk yang diubah; wajib pada mode edit. */
  produk?: Produk;
}

/**
 * Form produk untuk mode buat dan edit.
 *
 * Pada mode edit, komponen ini dipasang setelah detail produk termuat, sehingga
 * nilai awal cukup diberikan lewat defaultValues tanpa effect pengisi ulang.
 */
export function FormProduk({ mode, produk }: PropsFormProduk) {
  const router = useRouter();
  const teks = TEKS[mode];
  const resepAwalAda = (produk?.resep.length ?? 0) > 0;
  // Outlet aktif menentukan stok bahan yang dipakai menghitung stok produk
  // beresep (backend yoga). Hanya dimuat bagi pemegang read-location; tanpa
  // itu backend memakai outlet tenant.
  const { permissions } = useSession();
  const { lokasiId } = useLokasiAktif({ aktif: permissions.includes(IZIN.location) });
  // Tanpa read-bahan bagian resep tidak tampil dan bahan tidak diminta, di
  // Buat dan Ubah Produk (pemilik proyek, 25 November 2026, SR3a dan SR5a;
  // trace akses/syarat-rute). Resep yang sudah ada tetap di nilai form,
  // sehingga ubah produk mengirimnya apa adanya (payload.ts).
  const tampilResep = permissions.includes(IZIN.bahan);

  const [openCombobox, setOpenCombobox] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<NilaiFormProduk>({
    // Skema dibentuk saat validasi, agar memakai daftar bahan yang terakhir
    // termuat: satuan resep diperiksa terhadap satuan bahannya (FC4a).
    resolver: (nilai, konteks, opsi) =>
      zodResolver(buatSkemaProduk(bahanBakuList))(nilai, konteks, opsi),
    defaultValues: nilaiAwalDari(produk),
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "resep",
  });

  const isUnlimitedStok = useWatch({ control, name: "isUnlimitedStok" });
  const resepTerisi = useWatch({ control, name: "resep" });
  const hasResep = fields.length > 0;
  // Resep lama dihapus seluruhnya: isian stok, yang selama ada resep dipaksa
  // 0, kini aktif kembali dan nilainya tersimpan apa adanya (backend yoga
  // a66980c), sehingga pengguna diminta mengisinya sebelum menyimpan.
  const resepAkanDihapus = resepAwalAda && !hasResep;

  // Stok produk beresep dihitung backend saat dibaca dari stok bahan (B169).
  // Isian terkunci menampilkannya hanya sebagai keterangan: payload selalu
  // mengirim 0 untuk produk beresep (payload.ts). Produk baru belum punya
  // angka terhitung.
  const stokTerhitung = resepAwalAda ? (produk?.stok ?? 0) : 0;

  // Efek samping: Manajemen Paksa Stok. Hanya berjalan saat resep, Unlimited,
  // atau penghapusan resep berubah, sehingga isian yang diketik tidak ditimpa.
  useEffect(() => {
    if (isUnlimitedStok) {
      setValue("stok", 0);
    } else if (hasResep) {
      setValue("stok", stokTerhitung);
    } else if (resepAkanDihapus) {
      // Resep lama dihapus seluruhnya: stok diisi ulang pengguna (petunjuk di bawah).
      setValue("stok", 0);
    }
    if (hasResep && isUnlimitedStok) {
      setValue("isUnlimitedStok", false);
    }
  }, [hasResep, isUnlimitedStok, resepAkanDihapus, stokTerhitung, setValue]);

  const {
    data: kategoriList = [],
    isSuccess: kategoriTermuat,
    error: kategoriError,
  } = useDaftarKategori();
  const {
    data: bahanBakuList = [],
    isLoading: isLoadingBahanBaku,
    error: bahanBakuError,
  } = useDaftarBahanBaku(tampilResep);
  const simpanMutation = useSimpanProduk();

  useEffect(() => {
    if (kategoriError) {
      toast.error("Gagal Memuat Kategori", {
        description: pesanError(kategoriError, "Gagal memuat daftar kategori."),
      });
    }
  }, [kategoriError]);

  useEffect(() => {
    if (bahanBakuError) {
      toast.error("Gagal Memuat Bahan Baku", {
        description: pesanError(bahanBakuError, "Gagal memuat daftar bahan baku."),
      });
    }
  }, [bahanBakuError]);

  const onSubmit = async (nilai: NilaiFormProduk) => {
    // Validator backend hanya memeriksa format kategoriID, sehingga id kategori
    // yang sudah dihapus tetap diterima dan produk tetap tanpa kategori.
    if (kategoriTermuat && !kategoriList.some((k) => k.id === nilai.kategoriID)) {
      setError("kategoriID", {
        message: "Kategori produk ini sudah dihapus. Pilih kategori baru.",
      });
      return;
    }

    try {
      await simpanMutation.mutateAsync({
        id: produk?.id,
        data: susunPayloadProduk(nilai, { resepAwalAda, locationID: lokasiId || undefined }),
      });
      toast.success("Berhasil", { description: teks.berhasil });
      router.push(URL_DAFTAR_PRODUK);
    } catch (err) {
      toast.error("Gagal Menyimpan", {
        description: pesanError(err, teks.gagal),
      });
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 sm:px-4 sm:py-8">
      {/* Tombol Kembali & Header */}
      <div className="flex flex-col gap-4">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-fit cursor-pointer px-0 text-navy/60 hover:bg-transparent hover:text-navy font-semibold transition-colors"
          onClick={() => router.push("/dashboard/outlet/inventaris/produk")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Kembali ke Daftar Produk
        </Button>

        <div className="space-y-1">
          <h1 className="text-judul font-bold tracking-tight text-navy">
            {teks.judul}
          </h1>
          <p className="text-isi font-medium text-navy/60">
            {produk ? (
              <>Perbarui informasi produk &quot;{produk.namaProduk}&quot;.</>
            ) : (
              teks.deskripsi
            )}
          </p>
        </div>
      </div>

      {/* Langkah kesiapan toko (PW19, KS9a): hanya saat membuat produk. */}
      {!produk && <KotakKesiapan langkah={["produk"]} />}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        {/* GRID UTAMA: Info Produk & Harga */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* KOLOM KIRI: Info Dasar */}
          <div className="rounded-2xl border border-navy/10 bg-krem p-6 sm:p-8 shadow-sm flex flex-col gap-5">
            <div className="flex items-center gap-2 border-b border-navy/10 pb-3">
              <PackagePlus className="h-5 w-5 text-karamel" />
              <h3 className="text-besar font-bold text-navy">
                Informasi Utama
              </h3>
            </div>

            <div className="space-y-2">
              <label
                className="text-isi font-bold text-navy"
                htmlFor="namaProduk"
              >
                Nama Produk <span className="text-red-500">*</span>
              </label>
              <Input
                id="namaProduk"
                {...register("namaProduk")}
                placeholder="Contoh: Kopi Susu Gula Aren"
                className="bg-gading border-navy/20 text-navy placeholder:text-navy/30 focus-visible:ring-1 focus-visible:ring-navy"
              />
              <div className="min-h-4">
                {errors.namaProduk && (
                  <span className="text-kecil font-bold text-rose-500">
                    {errors.namaProduk.message}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2 flex flex-col">
              <label id="label-kategori-produk" className="text-isi font-bold text-navy">
                Kategori <span className="text-red-500">*</span>
              </label>
              <Controller
                name="kategoriID"
                control={control}
                render={({ field }) => (
                  <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openCombobox}
                        aria-labelledby="label-kategori-produk"
                        className="w-full justify-between cursor-pointer bg-gading border-navy/20 text-navy hover:bg-navy/5 focus:ring-1 focus:ring-navy h-[42px]"
                      >
                        <span
                          className={
                            field.value
                              ? "min-w-0 truncate font-bold"
                              : "min-w-0 truncate font-normal text-navy/50"
                          }
                        >
                          {field.value
                            ? kategoriList.find(
                                (kat) => kat.id === field.value,
                              )?.namaKategori ||
                              (kategoriTermuat
                                ? "Kategori tidak ditemukan"
                                : "Memuat kategori...")
                            : "Pilih kategori produk..."}
                        </span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-[--radix-popover-trigger-width] p-0 border-navy/10"
                      align="start"
                    >
                      <Command className="bg-gading">
                        <CommandInput
                          placeholder="Cari kategori..."
                          aria-label="Cari kategori"
                          className="text-navy"
                        />
                        <CommandList>
                          <CommandEmpty className="py-6 text-center text-isi text-navy/60 font-medium">
                            Kategori tidak ditemukan.
                          </CommandEmpty>
                          <CommandGroup>
                            {kategoriList.map((kat) => {
                              const katId = kat.id;
                              return (
                                <CommandItem
                                  key={katId}
                                  value={kat.namaKategori}
                                  onSelect={() => {
                                    field.onChange(katId);
                                    setOpenCombobox(false);
                                  }}
                                  className="cursor-pointer text-navy aria-selected:bg-navy/5 font-medium"
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4 text-sage",
                                      field.value === katId
                                        ? "opacity-100"
                                        : "opacity-0",
                                    )}
                                  />
                                  {kat.namaKategori}
                                </CommandItem>
                              );
                            })}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                )}
              />
              <div className="min-h-4">
                {errors.kategoriID && (
                  <span className="text-kecil font-bold text-rose-500">
                    {errors.kategoriID.message}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label
                className="text-isi font-bold text-navy"
                htmlFor="gambarProduk"
              >
                Link Gambar Produk{" "}
                <span className="text-navy/50 font-medium">
                  (Opsional)
                </span>
              </label>
              <Input
                id="gambarProduk"
                {...register("gambarProduk")}
                placeholder="https://example.com/gambar.jpg"
                className="bg-gading border-navy/20 text-navy placeholder:text-navy/30 focus-visible:ring-1 focus-visible:ring-navy"
              />
            </div>

            <div className="space-y-2">
              <label
                className="text-isi font-bold text-navy"
                htmlFor="keteranganProduk"
              >
                Keterangan{" "}
                <span className="text-navy/50 font-medium">
                  (Opsional)
                </span>
              </label>
              <Input
                id="keteranganProduk"
                {...register("keterangan")}
                placeholder="Catatan singkat mengenai produk ini..."
                className="bg-gading border-navy/20 text-navy placeholder:text-navy/30 focus-visible:ring-1 focus-visible:ring-navy"
              />
            </div>
          </div>

          {/* KOLOM KANAN: Harga & Stok */}
          <div className="flex flex-col gap-6">
            <div className="rounded-2xl border border-navy/10 bg-krem p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-center gap-2 border-b border-navy/10 pb-3">
                <span className="h-5 w-5 rounded-full bg-karamel text-white flex items-center justify-center font-bold text-kecil">
                  $
                </span>
                <h3 className="text-besar font-bold text-navy">
                  Manajemen Harga
                </h3>
              </div>

              <div className="space-y-2">
                <label
                  className="text-isi font-bold text-navy"
                  htmlFor="hargaDasar"
                >
                  Harga Dasar (Rp) <span className="text-red-500">*</span>
                </label>
                <Controller
                  name="hargaDasar"
                  control={control}
                  render={({ field }) => {
                    const numericValue = Number(field.value) || 0;
                    const displayValue =
                      numericValue === 0
                        ? ""
                        : new Intl.NumberFormat("id-ID").format(numericValue);
                    return (
                      <Input
                        id="hargaDasar"
                        placeholder="0"
                        value={displayValue}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/\D/g, "");
                          field.onChange(raw ? Number(raw) : 0);
                        }}
                        className={cn(
                          "bg-gading border-navy/20 text-navy placeholder:text-navy/30 font-mono font-bold focus-visible:ring-1 focus-visible:ring-navy",
                          errors.hargaDasar && "border-rose-500",
                        )}
                        inputMode="numeric"
                      />
                    );
                  }}
                />
                <div className="min-h-4 flex flex-col justify-start">
                  {errors.hargaDasar ? (
                    <span className="text-kecil font-bold text-rose-500">
                      {errors.hargaDasar.message}
                    </span>
                  ) : (
                    <p className="text-kecil font-medium text-navy/50">
                      Modal produksi per item.
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label
                  className="text-isi font-bold text-navy"
                  htmlFor="hargaJual"
                >
                  Harga Jual (Rp) <span className="text-red-500">*</span>
                </label>
                <Controller
                  name="hargaJual"
                  control={control}
                  render={({ field }) => {
                    const numericValue = Number(field.value) || 0;
                    const displayValue =
                      numericValue === 0
                        ? ""
                        : new Intl.NumberFormat("id-ID").format(numericValue);
                    return (
                      <Input
                        id="hargaJual"
                        placeholder="0"
                        value={displayValue}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/\D/g, "");
                          field.onChange(raw ? Number(raw) : 0);
                        }}
                        className={cn(
                          "bg-gading border-navy/20 text-navy placeholder:text-navy/30 font-mono font-bold focus-visible:ring-1 focus-visible:ring-navy",
                          errors.hargaJual && "border-rose-500",
                        )}
                        inputMode="numeric"
                      />
                    );
                  }}
                />
                <div className="min-h-4 flex flex-col justify-start">
                  {errors.hargaJual ? (
                    <span className="text-kecil font-bold text-rose-500">
                      {errors.hargaJual.message}
                    </span>
                  ) : (
                    <p className="text-kecil font-medium text-navy/50">
                      Harga yang ditawarkan ke pelanggan.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-navy/10 bg-krem p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-center justify-between border-b border-navy/10 pb-3">
                <div className="flex items-center gap-2">
                  <PackagePlus className="h-5 w-5 text-karamel" />
                  <h3 id="judulStok" className="text-besar font-bold text-navy">
                    {teks.judulStok}
                  </h3>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2 mb-3 bg-gading p-3 rounded-xl border border-navy/10">
                  <Controller
                    name="isUnlimitedStok"
                    control={control}
                    render={({ field }) => (
                      <Checkbox
                        key={`unlimited-${hasResep}`}
                        id="unlimited"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={hasResep}
                        className="data-[state=checked]:bg-sage data-[state=checked]:text-white border-navy/30"
                      />
                    )}
                  />
                  <div className="space-y-1 leading-none">
                    <label
                      htmlFor="unlimited"
                      className="text-isi font-bold text-navy cursor-pointer"
                    >
                      Produk Tanpa Stok (Unlimited)
                    </label>
                    <p className="text-mikro font-medium text-navy/50">
                      Aktifkan jika produk ini berupa layanan (jasa) atau stok
                      tidak terbatas.
                    </p>
                  </div>
                </div>

                <Input
                  id="stok"
                  aria-labelledby="judulStok"
                  type="number"
                  {...register("stok", { setValueAs: keAngka })}
                  className="bg-gading border-navy/20 text-navy placeholder:text-navy/30 font-mono font-bold focus-visible:ring-1 focus-visible:ring-navy disabled:opacity-50 disabled:cursor-not-allowed [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  placeholder="0"
                  disabled={hasResep || isUnlimitedStok}
                />
                <div className="flex items-start gap-2 mt-2">
                  <Info className="w-4 h-4 text-navy/50 shrink-0 mt-0.5" />
                  <div className="flex flex-col gap-1 min-h-4">
                    {errors.stok ? (
                      <span className="text-kecil font-bold text-rose-500">
                        {errors.stok.message}
                      </span>
                    ) : (
                      <p className="text-kecil font-medium text-navy/60 leading-relaxed">
                        {hasResep
                          ? teks.petunjukStokResep
                          : isUnlimitedStok
                            ? "Stok dinonaktifkan karena produk ini berstatus Unlimited (Tanpa batas)."
                            : resepAkanDihapus
                              ? "Resep dihapus: isi stok produk ini sebelum menyimpan, karena nilai inilah yang tersimpan."
                              : teks.petunjukStok}
                      </p>
                    )}
                  </div>
                </div>

                {/* Stok minimal (B237): 0 berarti tidak dipantau; hanya produk berstok langsung. */}
                <div className="flex flex-col gap-1.5 mt-4">
                  <label htmlFor="stokMinimum" className="text-isi font-bold text-navy">
                    Stok minimal
                  </label>
                  <Input
                    id="stokMinimum"
                    type="number"
                    {...register("stokMinimum", { setValueAs: keAngka })}
                    className="bg-gading border-navy/20 text-navy placeholder:text-navy/30 font-mono font-bold focus-visible:ring-1 focus-visible:ring-navy disabled:opacity-50 disabled:cursor-not-allowed [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="0"
                    disabled={hasResep || isUnlimitedStok}
                  />
                  {errors.stokMinimum ? (
                    <span className="text-kecil font-bold text-rose-500">{errors.stokMinimum.message}</span>
                  ) : (
                    <p className="text-kecil font-medium text-navy/60 leading-relaxed">
                      {hasResep || isUnlimitedStok
                        ? "Hanya untuk produk berstok langsung; produk beresep dipantau lewat stok bahan bakunya."
                        : "Produk ditandai kritis bila stoknya mencapai angka ini. Isi 0 bila tidak perlu dipantau."}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION: RESEP BAHAN BAKU (USE FIELD ARRAY) */}
        {tampilResep && (
          <BagianResepProduk
            teks={teks}
            fields={fields}
            append={append}
            remove={remove}
            control={control}
            register={register}
            setValue={setValue}
            errors={errors}
            bahanBakuList={bahanBakuList}
            isLoadingBahanBaku={isLoadingBahanBaku}
            resepTerisi={resepTerisi}
          />
        )}

        {/* Aksi Tombol */}
        {/* FIX 2: flex-col-reverse untuk responsivitas Mobile */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-6 border-t border-navy/10 mt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard/outlet/inventaris/produk")}
            disabled={simpanMutation.isPending}
            className="w-full sm:w-auto cursor-pointer border-navy/20 text-navy hover:bg-navy/5 font-bold h-12 px-8"
          >
            Batal
          </Button>
          <Button
            type="submit"
            disabled={simpanMutation.isPending}
            className="w-full sm:w-auto cursor-pointer bg-navy text-gading hover:bg-navy/90 shadow-sm font-bold h-12 px-8"
          >
            {simpanMutation.isPending ? teks.tombolMenyimpan : teks.tombolSimpan}
          </Button>
        </div>
      </form>
    </div>
  );
}
