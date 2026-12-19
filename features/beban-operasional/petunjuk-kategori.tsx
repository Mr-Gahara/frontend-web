import Link from "next/link";

export const URL_BELANJA_STOK = "/dashboard/outlet/keuangan/belanjaStok";
export const ID_PETUNJUK_KATEGORI = "kategori-beban-petunjuk";

/**
 * Petunjuk Pengeluaran vs Belanja Stok di bawah pilihan kategori Catat Beban
 * (BO8a, PW92, keputusan Ridho 9 Desember 2026). Belanja Stok menjadi tautan
 * hanya bagi yang boleh membuka rutenya; selain itu teks biasa.
 */
export function PetunjukKategoriBeban({ bolehBelanjaStok }: { bolehBelanjaStok: boolean }) {
  return (
    <p id={ID_PETUNJUK_KATEGORI} className="text-kecil font-medium text-navy/60">
      Untuk biaya dan barang yang tidak dijual dan tidak dihitung stoknya (tagihan, gaji, bohlam,
      tisu, peralatan). Bahan untuk dijual atau dipakai resep dicatat di{" "}
      {bolehBelanjaStok ? (
        <Link href={URL_BELANJA_STOK} className="font-bold text-navy underline underline-offset-2">
          Belanja Stok
        </Link>
      ) : (
        "Belanja Stok"
      )}
      .
    </p>
  );
}
