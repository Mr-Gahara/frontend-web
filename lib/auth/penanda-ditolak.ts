/**
 * Penanda bahwa sesi diakhiri karena akun, toko, atau pengguna dinonaktifkan
 * (403 di lib/apiClient.ts). Cookie refresh-nya bisa masih diterima backend,
 * sehingga tanpa penanda ini /login mengalihkan ke dashboard, dashboard
 * ditolak 403, lalu kembali ke /login tanpa henti (PW134). Disimpan di
 * sessionStorage karena pengalihannya memuat ulang halaman; isinya bukan
 * token. Dihapus saat login akun berhasil.
 */
const KUNCI = "tachyon.sesi-ditolak";

export function tandaiSesiDitolak() {
  try {
    sessionStorage.setItem(KUNCI, "1");
  } catch {
    // Penyimpanan ditolak browser: sesiDitolak() di bawah ikut menjawab true.
  }
}

export function hapusSesiDitolak() {
  try {
    sessionStorage.removeItem(KUNCI);
  } catch {
    // Tidak ada yang tersimpan.
  }
}

/** Bila penyimpanan tidak dapat dibaca, dianggap ditolak: formulir login tampil, tanpa risiko berputar. */
export function sesiDitolak(): boolean {
  try {
    return sessionStorage.getItem(KUNCI) !== null;
  } catch {
    return true;
  }
}
