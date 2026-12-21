import { KerangkaPublik } from "@/components/kerangka-publik";
import { Bagian, Daftar, Email, JudulLaman, P, Tabel } from "./teks-legal";

/**
 * Hapus Akun dan Data di /hapus-akun (PW87, frontend-web#14). Teks kata per
 * kata dari Ridho (frontend-web#13, 20 Desember 2026) beserta koreksi di
 * komentar frontend-web#14 tanggal yang sama: pemberitahuan 3 x 24 jam,
 * bagian Penghapusan otomatis, dan sebutan gaji dihapus.
 */
export function HalamanHapusAkun() {
  return (
    <KerangkaPublik lebarBaca>
      <JudulLaman judul="Hapus Akun dan Data Tachyon POS">
        <P>
          Halaman ini berlaku untuk Tachyon POS yang dikelola <strong>C.V. TACHYON TECH LABS</strong>.
        </P>
      </JudulLaman>

      <Bagian judul="Menghapus akun toko sendiri">
        <P>Hanya Owner yang dapat melakukannya:</P>
        <Daftar bernomor>
          <li>
            Masuk ke <strong>app.tachyonpos.com</strong> sebagai Owner.
          </li>
          <li>
            Buka <strong>Pengaturan &gt; Akun Toko</strong>.
          </li>
          <li>
            Pada bagian <strong>Hapus akun dan toko</strong>, pilih <strong>Hapus akun</strong>.
          </li>
          <li>
            Ketik nama toko, lalu pilih <strong>Kirim kode dan lanjut</strong>.
          </li>
          <li>Masukkan kode dari email akun, PIN Owner, dan password akun.</li>
          <li>
            Pilih <strong>Hapus permanen</strong>.
          </li>
        </Daftar>
        <P>
          <strong>Penghapusan tidak dapat dibatalkan.</strong> Simpan laporan yang masih Anda perlukan sebelum
          melanjutkan.
        </P>
      </Bagian>

      <Bagian judul="Meminta lewat email">
        <P>
          Bila tidak dapat masuk, kirim email ke <Email /> dengan subjek &quot;Hapus akun&quot; dari email yang
          terdaftar. Sebutkan nama toko dan permintaan Anda. Jangan kirim password, PIN, atau kode verifikasi. Kami akan
          memverifikasi kepemilikan akun sebelum memprosesnya dan memberi tahu Anda paling lambat 3 x 24 jam sesudah
          penghapusan selesai.
        </P>
      </Bagian>

      <Bagian judul="Pegawai dan pelanggan toko">
        <P>
          Hubungi toko terkait lebih dahulu karena toko mengelola data Anda. Anda juga dapat menulis ke email di atas
          dengan menyebut nama toko dan data yang dimaksud. Sebagian data mungkin perlu disimpan untuk riwayat
          transaksi, absensi, atau kewajiban hukum. Bila demikian, kami akan menjelaskan alasannya.
        </P>
      </Bagian>

      <Bagian judul="Yang dihapus bersama akun toko">
        <Daftar>
          <li>Akun, profil toko, dan logo.</li>
          <li>Data pegawai, peran, perangkat, jadwal, izin cuti, dan absensi beserta fotonya.</li>
          <li>Data pelanggan dan keanggotaan.</li>
          <li>Penjualan, pembayaran, booking, stok, kas, dan catatan keuangan lainnya.</li>
        </Daftar>
      </Bagian>

      <Bagian judul="Penghapusan otomatis">
        <P>
          Akun yang dibekukan karena langganan atau masa percobaannya berakhir dihapus otomatis sesudah 6 bulan, beserta
          seluruh data tokonya. Perpanjang langganan sebelum tanggal itu bila Anda ingin mempertahankan data.
        </P>
      </Bagian>

      <Bagian judul="Yang tertinggal sementara atau terbatas">
        <Tabel
          kepala={["Data", "Lama penyimpanan"]}
          baris={[
            ["Cadangan di server", "Sekitar 3 hari"],
            ["Cadangan terenkripsi di luar server", "Paling lama sekitar 120 hari"],
            ["Salinan sementara (cache)", "Paling lama 1 jam"],
            [
              "Riwayat langganan: ID akun, jenis layanan, dan catatan admin, tanpa kolom nama atau email",
              "Tanpa batas waktu, untuk audit",
            ],
            ["Email verifikasi dan laporan diagnostik di penyedia layanan", "Mengikuti ketentuan penyedia"],
          ]}
        />
      </Bagian>
    </KerangkaPublik>
  );
}
