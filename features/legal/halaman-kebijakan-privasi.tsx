import Link from "next/link";
import { KerangkaPublik, URL_HAPUS_AKUN } from "@/components/kerangka-publik";
import { tanggalBerlaku } from "./berlaku";
import { Bagian, Daftar, Email, JudulLaman, P, Tabel } from "./teks-legal";

/**
 * Kebijakan Privasi di /kebijakan-privasi (PW87, frontend-web#14). Teks kata
 * per kata dari Ridho (frontend-web#13, 20 Desember 2026) beserta koreksi di
 * komentar frontend-web#14 tanggal yang sama: sumber data, ID instalasi
 * Firebase, transfer ke luar Indonesia, masa simpan Crashlytics dan
 * penghapusan otomatis, kalimat risiko di bagian 7 dibuang, tenggat 3 x 24 jam
 * di bagian 9, dan sebutan gaji dihapus. Butir penghapusan data di bagian 6
 * memakai teks frontend-web#83 (24 Desember 2026), sesudah AR114 backend.
 * Cadangan foto absensi dan logo di bagian 5 dan 6 dari frontend-web#98.
 */
export function HalamanKebijakanPrivasi() {
  const berlaku = tanggalBerlaku();
  return (
    <KerangkaPublik lebarBaca>
      <JudulLaman judul="Kebijakan Privasi Tachyon POS">
        <p className="text-isi font-semibold text-navy/70">
          {berlaku ? `Berlaku sejak: ${berlaku}` : "Berlaku sejak tanggal rilis"}
        </p>
        <P>
          Kebijakan ini menjelaskan data pribadi yang diproses Tachyon POS, baik lewat web maupun aplikasi Android,
          serta hak Anda atas data tersebut.
        </P>
      </JudulLaman>

      <Bagian judul="1. Siapa kami">
        <P>
          Tachyon POS dikelola oleh <strong>C.V. TACHYON TECH LABS</strong>, Jalan Pancasila, Gg. Pancasila II, No.
          32B, Kelurahan Sungaibangkong, Kecamatan Pontianak Kota, Kota Pontianak, Kalimantan Barat 78113. Kontak:{" "}
          <Email />.
        </P>
        <P>
          Untuk data akun toko, kami adalah pengendali data. Untuk data pegawai dan pelanggan yang dimasukkan toko, toko
          adalah pengendali data dan kami memprosesnya atas nama toko.
        </P>
      </Bagian>

      <Bagian judul="2. Data yang kami proses">
        <Daftar>
          <li>
            <strong>Akun dan toko:</strong> email, username, password, nama toko, alamat, telepon, email bisnis, NPWP,
            dan logo.
          </li>
          <li>
            <strong>Pegawai:</strong> nama, nomor HP bila diisi, PIN, peran, jadwal kerja, dan izin cuti.
          </li>
          <li>
            <strong>Absensi:</strong> waktu, lokasi presisi, dan foto saat absen masuk dan pulang, serta keterangan.
          </li>
          <li>
            <strong>Pelanggan toko:</strong> nama, nomor HP, email, alamat, keanggotaan, dan poin loyalitas.
          </li>
          <li>
            <strong>Transaksi dan keuangan toko:</strong> penjualan, pembayaran, booking, kas, nomor rekening yang
            dicatat toko, beban, dan pembelian.
          </li>
          <li>
            <strong>Perangkat:</strong> ID instalasi, nama perangkat, sistem operasi, versi aplikasi, alamat IP
            terakhir, dan token notifikasi.
          </li>
          <li>
            <strong>Diagnostik aplikasi Android:</strong> laporan crash dan data performa, termasuk ID instalasi
            Firebase, ID toko, peran pengguna, layar yang dibuka, dan alamat permintaan ke server yang dapat memuat ID
            data. Kami tidak menambahkan nama, email, nomor telepon, atau nominal transaksi ke laporan ini.
          </li>
        </Daftar>
        <P>
          Data ini kami peroleh dari pemilik toko, pegawai yang memakai layanan, toko yang mencatat data pegawai dan
          pelanggannya, serta perangkat yang dipakai untuk mengakses layanan.
        </P>
        <P>
          Kami tidak mengumpulkan data kartu pembayaran, daftar kontak, SMS, atau lokasi di latar belakang. Web kami
          tidak memakai analitik atau pelacak iklan.
        </P>
      </Bagian>

      <Bagian judul="3. Tujuan dan dasar pemrosesan">
        <Tabel
          kepala={["Tujuan", "Dasar"]}
          baris={[
            [
              "Menjalankan fitur kasir, stok, laporan, pelanggan, booking, absensi, dan jadwal",
              "Perjanjian layanan dengan toko",
            ],
            [
              "Mengamankan akun: kode verifikasi email, persetujuan perangkat baru, notifikasi permintaan akses, dan pembatasan percobaan login",
              "Perjanjian layanan dan kepentingan yang sah untuk menjaga keamanan",
            ],
            [
              "Memastikan absensi dilakukan di sekitar lokasi toko",
              "Dasar pemrosesan yang ditetapkan toko sebagai pengendali data",
            ],
            [
              "Menemukan dan memperbaiki gangguan aplikasi",
              "Kepentingan yang sah untuk menjaga layanan tetap berfungsi",
            ],
            ["Memenuhi kewajiban hukum", "Peraturan perundang-undangan"],
          ]}
        />
        <P>
          Lokasi dan foto hanya diambil saat pegawai melakukan absensi. Bila suatu pemrosesan memerlukan persetujuan,
          persetujuan itu dapat ditarik kembali. Kami tidak menjual data pribadi atau memakainya untuk iklan.
        </P>
      </Bagian>

      <Bagian judul="4. Izin di aplikasi Android">
        <Daftar>
          <li>
            <strong>Lokasi dan kamera:</strong> untuk absensi.
          </li>
          <li>
            <strong>Notifikasi:</strong> untuk pemberitahuan aplikasi.
          </li>
          <li>
            <strong>Bluetooth:</strong> untuk menghubungkan printer struk, bukan untuk menentukan lokasi.
          </li>
        </Daftar>
        <P>Izin dapat dicabut di pengaturan perangkat. Fitur yang membutuhkannya mungkin tidak dapat dipakai.</P>
      </Bagian>

      <Bagian judul="5. Pihak yang membantu kami">
        <Daftar>
          <li>
            <strong>Penyedia server di Jakarta, Indonesia:</strong> menyimpan basis data, foto, dan logo.
          </li>
          <li>
            <strong>Brevo:</strong> mengirim kode verifikasi ke email akun.
          </li>
          <li>
            <strong>Backblaze B2, Amerika Serikat:</strong> menyimpan cadangan terenkripsi basis data, foto absensi, dan
            logo.
          </li>
          <li>
            <strong>Google Firebase Cloud Messaging:</strong> mengirim notifikasi, dengan memproses token notifikasi dan
            nama perangkat yang meminta akses.
          </li>
          <li>
            <strong>Google Firebase Crashlytics dan Performance Monitoring:</strong> memproses laporan crash dan
            performa.
          </li>
        </Daftar>
        <P>
          <strong>Transfer ke luar Indonesia.</strong> Backblaze menyimpan cadangan di Amerika Serikat. Brevo dan Google
          dapat memproses data di negara lain tempat mereka atau subprosesornya beroperasi.
        </P>
        <Daftar>
          <li>
            <strong>Tujuan:</strong> memulihkan layanan bila terjadi gangguan, mengirim kode verifikasi dan notifikasi,
            serta memperbaiki gangguan aplikasi.
          </li>
          <li>
            <strong>Pelindungan:</strong> data dikirim lewat koneksi terenkripsi, cadangan dienkripsi sebelum dikirim,
            dan data yang dikirim dibatasi sesuai tujuannya. Pemrosesan oleh penyedia mengikuti ketentuan layanan dan
            pemrosesan data masing-masing.
          </li>
          <li>
            <strong>Risiko:</strong> hukum pelindungan data di negara tujuan dapat berbeda dari Indonesia, dan otoritas
            setempat dapat meminta akses sesuai hukumnya. Kami mengurangi risiko ini dengan enkripsi dan pembatasan
            data.
          </li>
          <li>
            <strong>Hak Anda</strong> tetap dapat diajukan kepada kami seperti dijelaskan di bagian 9.
          </li>
        </Daftar>
        <P>Data juga dapat diungkapkan bila diwajibkan oleh hukum.</P>
      </Bagian>

      <Bagian judul="6. Penyimpanan">
        <Daftar>
          <li>Data disimpan selama akun toko ada, kecuali disebutkan lain.</li>
          <li>Foto absensi dihapus otomatis sesudah sekitar 6 bulan.</li>
          <li>
            Cadangan basis data tersimpan paling lama sekitar 120 hari. Cadangan foto absensi dan logo dihapus sekitar 30
            hari sesudah berkas aslinya dihapus.
          </li>
          <li>
            Bila toko menghapus pelanggan, nama, nomor HP, email, dan alamatnya dihapus; transaksinya tetap tersimpan
            tanpa data itu. Data pegawai yang memiliki riwayat absensi dapat tetap tersimpan sampai akun toko dihapus,
            sedangkan data kerja pegawai lain ikut terhapus bersama pegawainya. Data perangkat yang dicabut atau
            kedaluwarsa dikosongkan sesudah 90 hari, kecuali ID dan status pencabutannya.
          </li>
          <li>Laporan crash disimpan Firebase Crashlytics selama 90 hari sebelum proses penghapusannya dimulai.</li>
          <li>
            Bila langganan atau masa percobaan berakhir dan tidak diperpanjang, akun dibekukan.{" "}
            <strong>Akun beserta seluruh data tokonya dihapus otomatis 6 bulan sesudah tanggal pembekuan.</strong> Kami
            mengirim email ke alamat akun sebelum dan sesudah penghapusan. Penghapusan dibatalkan bila langganan
            diperpanjang sebelum tanggal tersebut. Toko yang langganannya masih berlaku tidak dihapus walaupun jarang
            dipakai.
          </li>
        </Daftar>
        <P>
          Penghapusan akun dijelaskan di halaman{" "}
          <Link href={URL_HAPUS_AKUN} className="font-semibold underline underline-offset-2">
            Hapus Akun dan Data
          </Link>
          .
        </P>
      </Bagian>

      <Bagian judul="7. Keamanan">
        <P>
          Koneksi web dan aplikasi ke server memakai HTTPS. Password dan PIN disimpan dalam bentuk hash, akses dibatasi
          menurut peran, perangkat baru memerlukan persetujuan, dan cadangan dienkripsi sebelum dikirim ke luar server.
          Bila terjadi kegagalan pelindungan data pribadi, kami akan memberi tahu pihak terkait secara tertulis paling
          lambat 3 x 24 jam sesuai hukum yang berlaku.
        </P>
      </Bagian>

      <Bagian judul="8. Cookie">
        <P>
          Web memakai cookie dan penyimpanan browser untuk menjaga sesi login dan menyimpan preferensi tampilan, bukan
          untuk iklan.
        </P>
      </Bagian>

      <Bagian judul="9. Hak Anda">
        <P>Sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi, Anda berhak:</P>
        <Daftar>
          <li>mendapat informasi tentang pemrosesan data Anda;</li>
          <li>mengakses dan memperoleh salinannya;</li>
          <li>melengkapi, memperbarui, dan memperbaikinya;</li>
          <li>mengakhiri pemrosesan serta meminta penghapusan atau pemusnahan;</li>
          <li>menarik persetujuan;</li>
          <li>menunda atau membatasi pemrosesan; dan</li>
          <li>mengajukan keberatan atas keputusan yang hanya didasarkan pada pemrosesan otomatis.</li>
        </Daftar>
        <P>
          Pegawai dan pelanggan toko sebaiknya menghubungi toko terkait lebih dahulu. Anda juga dapat menulis ke{" "}
          <Email />. Kami dapat memverifikasi identitas Anda dan meneruskan permintaan kepada toko.
        </P>
        <P>
          Permintaan akses, perbaikan, serta penundaan atau pembatasan pemrosesan ditangani paling lambat 3 x 24 jam
          sejak diterima. Bila Anda menarik persetujuan, pemrosesan yang didasarkan pada persetujuan itu dihentikan
          dalam jangka waktu yang sama. Sesudah data dihapus atas permintaan Anda, kami memberi tahu Anda paling lambat
          3 x 24 jam. Permintaan lain ditangani dalam jangka waktu yang ditentukan hukum. Sebagian hak dapat dibatasi
          oleh peraturan perundang-undangan.
        </P>
      </Bagian>

      <Bagian judul="10. Perubahan">
        <P>
          Versi terbaru kebijakan ini selalu tersedia di halaman ini beserta tanggal berlakunya. Perubahan penting
          diberitahukan lewat email akun toko <strong>sebelum</strong> berlaku.
        </P>
      </Bagian>
    </KerangkaPublik>
  );
}
