import Link from "next/link";
import type { ReactNode } from "react";
import { URL_HAPUS_AKUN, URL_KEBIJAKAN_PRIVASI } from "@/components/kerangka-publik";
import { Bagian, Daftar, Email, P, Tabel } from "./teks-legal";

const TAUTAN = "font-bold underline underline-offset-2";

/**
 * Isi Syarat Layanan versi 1.0, kata per kata dari Ridho (frontend-web#57,
 * 24 Desember 2026). Setiap perubahan isi mengganti VERSI_SYARAT dan
 * NOMOR_VERSI_SYARAT di berlaku.ts dalam PR yang sama.
 */
export const TEKS_SYARAT_LAYANAN: ReactNode | null = (
  <>
    <Bagian judul="1. Para pihak dan persetujuan">
      <P>
        Syarat ini adalah perjanjian antara <strong>C.V. TACHYON TECH LABS</strong>, Jalan Pancasila, Gg. Pancasila II,
        No. 32B, Kelurahan Sungaibangkong, Kecamatan Pontianak Kota, Kota Pontianak, Kalimantan Barat 78113
        (&quot;<strong>Tachyon</strong>&quot;), dan pemilik usaha yang memakai Tachyon POS (&quot;<strong>Toko</strong>
        &quot;).
      </P>
      <P>
        Toko menyetujui syarat ini dengan mencentang persetujuan saat mendaftar atau menyetujuinya saat masuk ke web.
        Orang yang menyetujui menyatakan berwenang mewakili Toko. Kami mencatat versi yang disetujui, akun yang
        menyetujui, dan waktunya.
      </P>
      <P>
        Owner toko yang sudah terdaftar sebelum syarat ini berlaku diingatkan selama 14 hari sejak pengingat pertama.
        Sesudah itu Owner perlu menyetujui syarat ini untuk melanjutkan pemakaian web. Kasir dan aplikasi Android tetap
        dapat dipakai.
      </P>
    </Bagian>

    <Bagian judul="2. Layanan">
      <P>
        Tachyon POS adalah aplikasi kasir dan pengelolaan toko lewat web dan Android. Fitur yang tersedia mengikuti
        paket langganan Toko. Kami dapat memperbaiki atau mengubah fitur. Perubahan yang mengurangi fitur utama
        diberitahukan lewat email paling lambat 30 hari sebelumnya.
      </P>
    </Bagian>

    <Bagian judul="3. Akun dan keamanan">
      <P>Toko bertanggung jawab untuk:</P>
      <Daftar>
        <li>memberikan data pendaftaran yang benar dan menjaga email akun tetap aktif;</li>
        <li>menjaga kerahasiaan password, PIN, dan kode verifikasi;</li>
        <li>mengatur hak akses pegawai dan mencabut perangkat yang hilang; dan</li>
        <li>segera memberi tahu kami bila menduga akunnya dipakai tanpa izin.</li>
      </Daftar>
    </Bagian>

    <Bagian judul="4. Masa percobaan, langganan, dan pembayaran">
      <Daftar>
        <li>
          Pendaftar baru mendapat masa percobaan gratis 14 hari pada paket dasar. Masa percobaan tidak otomatis menjadi
          langganan berbayar.
        </li>
        <li>
          Harga, paket, dan durasi disepakati sebelum pembayaran. Perubahan harga tidak berlaku untuk masa yang sudah
          dibayar.
        </li>
        <li>Langganan tidak diperpanjang atau ditagih otomatis.</li>
        <li>
          Sesudah masa langganan atau percobaan berakhir, ada masa tenggang 7 hari. Bila tidak diperpanjang, akun
          dibekukan dan tidak dapat dipakai.
        </li>
      </Daftar>
    </Bagian>

    <Bagian judul="5. Pengembalian dana">
      <P>
        Biaya tidak dikembalikan bila Toko berhenti sebelum masa langganan berakhir. Kami mengembalikan biaya untuk sisa
        masa yang belum terpakai, dihitung secara proporsional, bila:
      </P>
      <Daftar>
        <li>kami menghentikan layanan bukan karena pelanggaran Toko; atau</li>
        <li>
          kami gagal menyediakan layanan secara berarti dan tidak memperbaikinya dalam <strong>7 hari</strong> sejak
          diberi tahu.
        </li>
      </Daftar>
      <P>Hak Toko menurut hukum tetap berlaku.</P>
    </Bagian>

    <Bagian judul="6. Penggunaan yang dilarang">
      <P>
        Toko tidak boleh memakai layanan untuk kegiatan yang melanggar hukum, mengakses data toko lain, mengganggu atau
        mencoba menembus keamanan layanan, atau menjual kembali layanan tanpa izin tertulis.
      </P>
      <P>
        Kami dapat membekukan akun yang melanggar. Kecuali keadaan mendesak, kami memberi tahu Toko lebih dahulu dan
        memberi kesempatan memperbaiki.
      </P>
    </Bagian>

    <Bagian judul="7. Tanggung jawab atas isi data dan pajak">
      <P>
        Toko bertanggung jawab atas kebenaran data, harga, pajak, dan laporan yang dibuatnya. Laporan Tachyon POS
        membantu pencatatan dan tidak menggantikan nasihat akuntansi atau pajak.
      </P>
    </Bagian>

    <Bagian judul="8. Kepemilikan">
      <P>
        Data Toko tetap milik Toko. Aplikasi, merek, dan kodenya tetap milik Tachyon. Kami hanya memakai data Toko untuk
        menyediakan, mengamankan, dan memperbaiki layanan.
      </P>
    </Bagian>

    <Bagian judul="9. Ketersediaan">
      <P>
        Kami berupaya menjaga layanan tetap tersedia dan membuat cadangan basis data setiap hari. Layanan dapat terhenti
        sementara karena pemeliharaan, gangguan, atau keadaan di luar kendali yang wajar. Cadangan foto absensi dan
        logo mengikuti{" "}
        <Link href={URL_KEBIJAKAN_PRIVASI} className={TAUTAN}>
          Kebijakan Privasi
        </Link>
        .
      </P>
    </Bagian>

    <Bagian judul="10. Batas tanggung jawab">
      <P>
        Total ganti rugi kami kepada Toko paling banyak sebesar biaya langganan yang dibayar Toko untuk{" "}
        <strong>3 bulan</strong> layanan terakhir sebelum kejadian.
      </P>
      <P>
        Batas ini <strong>tidak berlaku</strong> untuk kesengajaan, kelalaian berat, pengembalian dana di bagian 5,
        kewajiban pelindungan data pribadi, serta tanggung jawab lain yang menurut hukum tidak dapat dibatasi.
      </P>
    </Bagian>

    <Bagian judul="11. Pelindungan data pribadi">
      <P>
        Bagian ini adalah perjanjian pemrosesan data antara Toko sebagai pengendali data dan Tachyon sebagai prosesor.
        Untuk data akun Toko sendiri, Tachyon adalah pengendali data sesuai{" "}
        <Link href={URL_KEBIJAKAN_PRIVASI} className={TAUTAN}>
          Kebijakan Privasi
        </Link>
        .
      </P>
      <Tabel
        kepala={["Hal", "Ketentuan"]}
        baris={[
          [
            "Cakupan dan tujuan",
            "Menyediakan kasir, stok, laporan, pelanggan, booking, absensi, dan jadwal atas perintah Toko",
          ],
          [
            "Cara",
            "Pengumpulan, penyimpanan, penampilan, pengiriman, pencadangan, dan penghapusan secara elektronik",
          ],
          [
            "Jenis data",
            "Pegawai: nama, nomor HP bila diisi, PIN, peran, jadwal, izin cuti, waktu, lokasi, dan foto absensi, serta data perangkat. Pelanggan: nama, kontak, alamat, dan riwayat transaksi",
          ],
          ["Subjek data", "Pegawai, pengguna, dan pelanggan Toko"],
          ["Jangka waktu", "Selama akun ada, lalu sesuai bagian 12"],
        ]}
      />
      <P>
        <strong>Kewajiban Toko:</strong> memiliki dasar yang sah untuk memasukkan data, memberi tahu pegawai dan
        pelanggannya, serta menanggapi permintaan mereka.
      </P>
      <P>
        <strong>Kewajiban Tachyon:</strong>
      </P>
      <Daftar>
        <li>
          memproses data hanya atas perintah Toko, yang diberikan lewat syarat ini dan pemakaian layanan, atau bila
          diwajibkan hukum;
        </li>
        <li>menjaga kerahasiaan dan menerapkan pengamanan yang wajar;</li>
        <li>
          membantu Toko memenuhi permintaan akses, perbaikan, pembatasan, dan penghapusan, dengan meneruskan permintaan
          yang kami terima tanpa menunda;
        </li>
        <li>
          memberi tahu Toko tanpa menunda, paling lambat 2 x 24 jam sesudah kami mengetahui kegagalan pelindungan data
          yang menyangkut datanya; dan
        </li>
        <li>mencatat kegiatan pemrosesan.</li>
      </Daftar>
      <P>
        <strong>Penyedia lain.</strong> Dengan menyetujui syarat ini, Toko memberi persetujuan tertulis kepada Tachyon
        untuk melibatkan:
      </P>
      <Tabel
        kepala={["Penyedia", "Kegunaan", "Lokasi"]}
        baris={[
          ["VPSMurah", "Server, basis data, foto, dan logo", "Jakarta, Indonesia"],
          ["Backblaze", "Cadangan data terenkripsi", "Amerika Serikat"],
          ["Brevo", "Email kode verifikasi dan pemberitahuan", "Uni Eropa dan negara subprosesornya"],
          ["Google Firebase", "Notifikasi, laporan crash, dan performa aplikasi", "Negara tempat Google beroperasi"],
        ]}
      />
      <P>
        Penyedia baru atau pengganti diberitahukan lewat email paling lambat 14 hari sebelumnya. Toko dapat menyatakan
        keberatan dalam masa itu. Bila tidak ada jalan keluar yang wajar, Toko dapat berhenti dan menerima pengembalian
        sisa masa langganan secara proporsional.
      </P>
      <P>
        <strong>Transfer ke luar Indonesia.</strong> Toko memerintahkan transfer kepada penyedia di atas untuk tujuan
        yang tercantum. Pelindungan dan risikonya dijelaskan di Kebijakan Privasi.
      </P>
      <P>
        <strong>Pengawasan.</strong> Paling banyak sekali setahun, atau sesudah kegagalan pelindungan data, Toko dapat
        meminta informasi tertulis yang wajar untuk memeriksa pemenuhan bagian ini. Pemeriksaan lain, termasuk inspeksi,
        disepakati bersama tanpa membuka data toko lain.
      </P>
      <P>
        <strong>Narahubung:</strong> pihak Toko adalah Owner lewat email akun. Pihak Tachyon adalah <Email />.
      </P>
    </Bagian>

    <Bagian judul="12. Berhenti dan penghapusan data">
      <Daftar>
        <li>
          Owner dapat menghapus akun kapan saja lewat halaman{" "}
          <Link href={URL_HAPUS_AKUN} className={TAUTAN}>
            Hapus Akun dan Data
          </Link>
          .
        </li>
        <li>
          <strong>
            Akun yang dibekukan karena langganan atau masa percobaannya berakhir dihapus otomatis beserta seluruh datanya
            sesudah 6 bulan
          </strong>
          , dihitung sejak tanggal pembekuan. Toko yang langganannya masih berlaku tidak dihapus walaupun jarang
          dipakai.
        </li>
        <li>
          Kami mengirim email ke akun Toko sebelum dan sesudah penghapusan. Penghapusan dibatalkan bila langganan
          diperpanjang sebelum tanggalnya.
        </li>
        <li>Sebelum dihapus, Toko dapat meminta salinan datanya lewat email dukungan.</li>
        <li>
          Salinan di cadangan terhapus paling lama sekitar 120 hari kemudian. Data yang wajib disimpan menurut hukum
          dikecualikan.
        </li>
      </Daftar>
    </Bagian>

    <Bagian judul="13. Perubahan syarat">
      <P>
        Perubahan penting diberitahukan lewat email paling lambat 30 hari sebelum berlaku. Bila perubahan memerlukan
        persetujuan, Owner diminta menyetujuinya lagi di web.
      </P>
    </Bagian>

    <Bagian judul="14. Hukum dan sengketa">
      <P>
        Syarat ini tunduk pada hukum Republik Indonesia. Sengketa diselesaikan dengan musyawarah paling lama 30 hari.
        Bila tidak selesai, para pihak memilih <strong>Pengadilan Negeri Pontianak</strong>, tanpa mengurangi hak Toko
        menurut peraturan yang tidak dapat dikesampingkan.
      </P>
    </Bagian>

    <Bagian judul="15. Kontak">
      <P>
        <Email />
      </P>
    </Bagian>
  </>
);
