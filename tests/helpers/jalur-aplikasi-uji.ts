import { expect, type Page } from "@playwright/test";
import { sesiPeran } from "./api-peran-uji";
import { aksesAplikasi, HP_KASIR_BARU, idPengguna, loginAplikasiMentah } from "./lintas-peran-uji";
import { masukUlang } from "./masuk-uji";
import { setelStokOutlet, siapkanFixture, stokOutlet, type Fixture } from "./penjualan-uji";
import { peranTemplate, type IdTemplate, type PeranTemplate, type Rekaman } from "./peran-uji";
import { unik } from "./reservasi-uji";
import { api, bukaDenganAuth, type Auth } from "./transfer-uji";

/*
 * 2xx jalur aplikasi (PW77, daftar pasti dari dialog PW77): endpoint tulis
 * yang tidak dipanggil web, dijalankan sampai sukses bagi template pemegang
 * izinnya, lalu dibersihkan Owner sehingga run dapat diulang tanpa sisa data:
 *
 * 1. POST /inventory/process-sale: Kasir, Supervisor, Manajer, GM.
 * 2. PATCH /jurnalstok/wms/kirim lalu terima, kirim lalu rollback, dan
 *    wms/opname: Supervisor, Manajer, GM; stok net nol.
 * 3. PUT /jurnalstok/:id (keterangan): Manajer, GM.
 * 4. DELETE /inventory/:id atas baris uji stok 0 buatan Owner: Manajer, GM.
 * 5. POST, PUT, DELETE /kontrakkompensasi pada pengguna uji: GM.
 * 6. PUT /pembayaran/:id ubah catatan lalu dikembalikan: Supervisor, Manajer, GM.
 * 7. POST /device/revoke atas HP kedua Kasir sesudah disetujui: GM.
 */

const AWALAN = "E2E Peran PW77";
const NAMA_STOK = `${AWALAN} Stok`;
const NAMA_HAPUS = `${AWALAN} Hapus`;
const STOK = 10;

type Mentah = { id?: string; _id?: string };
const idDari = (x: Mentah | null | undefined) => String(x?.id ?? x?._id ?? "");

interface Konteks {
  page: Page;
  rekaman: Rekaman;
  salah: string[];
  owner: Auth;
}

function catat(k: Konteks, peran: string, rute: string, harapan: string, hasil: string, cocok: boolean) {
  k.rekaman.tambah({ jenis: "api", rute, alamat: peran, harapan, hasil, cocok, catatan: "", foto: "" });
  if (!cocok) k.salah.push(`${peran} ${rute}: harapan ${harapan}; hasil ${hasil}`);
}

const sukses = (s: number) => s >= 200 && s < 300;

// --- Data Owner ---

interface Lokasi {
  outlet: string;
  gudang: string;
}

async function bacaInv(page: Page, owner: Auth, lokasi: string, nama: string) {
  const r = await api<(Mentah & { item?: { nama?: string }; stok: number })[]>(page, owner, "GET", `/inventory?page=1&limit=20&locationID=${lokasi}&cari=${encodeURIComponent(nama)}`);
  const x = (r.data ?? []).find((i) => i.item?.nama === nama);
  return x ? { id: idDari(x), stok: x.stok } : null;
}

async function bahan(page: Page, owner: Auth, nama: string, lokasi: Lokasi, stok: number) {
  const cari = async () => idDari(((await api<(Mentah & { namaBahan: string })[]>(page, owner, "GET", "/bahanbaku")).data ?? []).find((b) => b.namaBahan === nama));
  let id = await cari();
  if (!id) {
    const r = await api(page, owner, "POST", "/bahanbaku", { namaBahan: nama, satuan: "pcs", stok, stokMinimum: 0, locationID: lokasi.outlet });
    expect(r.status, `buat bahan ${nama}: ${r.pesan}`).toBe(201);
    id = await cari();
  }
  return id;
}

/** Bahan PW77 bersatuan pcs, stok 10 di outlet dan gudang. */
async function pastikanStok(page: Page, owner: Auth, lokasi: Lokasi) {
  const id = await bahan(page, owner, NAMA_STOK, lokasi, STOK);
  if (!(await bacaInv(page, owner, lokasi.gudang, NAMA_STOK))) {
    const r = await api(page, owner, "POST", "/inventory", { bahanBakuID: id, locationID: lokasi.gudang, stok: STOK, stokMinimum: 0 });
    expect(r.status, "masukkan bahan PW77 ke gudang: " + r.pesan).toBe(201);
  }
  for (const l of [lokasi.outlet, lokasi.gudang]) {
    const inv = await bacaInv(page, owner, l, NAMA_STOK);
    expect(inv, "inventory bahan PW77").toBeTruthy();
    if (inv && inv.stok !== STOK) {
      const r = await api(page, owner, "POST", `/inventory/${inv.id}/opname`, { fisikAktual: STOK, catatan: `${AWALAN} pemulihan` });
      expect.soft(r.status, "pulihkan stok PW77: " + r.pesan).toBe(200);
    }
  }
  return id;
}

/** Baris gudang stok 0 untuk dihapus template; bahannya tetap sebagai fixture. */
async function barisHapus(page: Page, owner: Auth, lokasi: Lokasi) {
  const id = await bahan(page, owner, NAMA_HAPUS, lokasi, 0);
  let inv = await bacaInv(page, owner, lokasi.gudang, NAMA_HAPUS);
  if (!inv) {
    const r = await api(page, owner, "POST", "/inventory", { bahanBakuID: id, locationID: lokasi.gudang, stok: 0, stokMinimum: 0 });
    expect(r.status, "buat baris gudang uji hapus: " + r.pesan).toBe(201);
    inv = await bacaInv(page, owner, lokasi.gudang, NAMA_HAPUS);
  }
  return inv?.id ?? "";
}

/** Kontrak kompensasi pengguna uji Guest yang tersisa dari run sebelumnya. */
async function bersihKontrak(page: Page, owner: Auth) {
  const guest = await idPengguna(page, owner, "E2E Peran Guest");
  const sisa = ((await api<(Mentah & { penggunaID?: unknown })[]>(page, owner, "GET", "/kontrakkompensasi")).data ?? []).filter(
    (x) => idDari(x.penggunaID as Mentah) === guest || x.penggunaID === guest,
  );
  for (const x of sisa) {
    const r = await api(page, owner, "DELETE", `/kontrakkompensasi/${idDari(x)}`);
    expect.soft(r.status, "hapus kontrak sisa: " + r.pesan).toBe(200);
  }
}

// --- Kelompok per template ---

async function prosesJual(k: Konteks, peran: PeranTemplate, auth: Auth, fx: Fixture) {
  const awal = await stokOutlet(k.page, k.owner, fx);
  const r = await api(k.page, auth, "POST", "/inventory/process-sale", { produkID: fx.produkId, qtyJual: 1, locationID: fx.outletId });
  const akhir = await stokOutlet(k.page, k.owner, fx);
  catat(k, peran.nama, "POST /inventory/process-sale", "2xx, stok bahan resep outlet berkurang", `${r.status} ${r.pesan}; stok ${awal} menjadi ${akhir}`, sukses(r.status) && akhir < awal);
}

async function wms(k: Konteks, peran: PeranTemplate, auth: Auth, bahanId: string, lokasi: Lokasi) {
  const { page, owner } = k;
  const stok = async () => ({ o: (await bacaInv(page, owner, lokasi.outlet, NAMA_STOK))?.stok, g: (await bacaInv(page, owner, lokasi.gudang, NAMA_STOK))?.stok });
  const nA = `${AWALAN} ${peran.id} A ${unik()}`;
  const nB = `${AWALAN} ${peran.id} B ${unik()}`;
  const langkah: [string, object, string][] = [
    ["kirim", { bahanBakuID: bahanId, dariLocationID: lokasi.gudang, qtyKirim: 1, noDokumen: nA }, "gudang berkurang 1"],
    ["terima", { bahanBakuID: bahanId, keLocationID: lokasi.outlet, qtyTerima: 1, noDokumen: nA }, "outlet bertambah 1"],
    ["kirim", { bahanBakuID: bahanId, dariLocationID: lokasi.gudang, qtyKirim: 1, noDokumen: nB }, "gudang berkurang 1"],
    ["rollback", { bahanBakuID: bahanId, dariLocationID: lokasi.gudang, qtyKirim: 1, noDokumen: nB }, "gudang kembali bertambah 1"],
  ];
  for (const [aksi, badan, efek] of langkah) {
    const a = await stok();
    const r = await api(page, auth, "PATCH", `/jurnalstok/wms/${aksi}`, badan);
    const b = await stok();
    const beda = { kirim: [0, -1], terima: [1, 0], rollback: [0, 1] }[aksi] as [number, number];
    const cocok = sukses(r.status) && b.o === (a.o ?? 0) + beda[0] && b.g === (a.g ?? 0) + beda[1];
    catat(k, peran.nama, `PATCH /jurnalstok/wms/${aksi}`, `2xx, ${efek}`, `${r.status} ${r.pesan}; outlet ${a.o} menjadi ${b.o}, gudang ${a.g} menjadi ${b.g}`, cocok);
  }
  for (const [l, nama] of [[lokasi.outlet, "outlet"], [lokasi.gudang, "gudang"]] as const) {
    const inv = await bacaInv(page, owner, l, NAMA_STOK);
    const r = await api(page, auth, "PATCH", "/jurnalstok/wms/opname", { inventoryID: inv?.id, fisikAktual: STOK, catatan: `${AWALAN} ${peran.id}` });
    const akhir = (await bacaInv(page, owner, l, NAMA_STOK))?.stok;
    catat(k, peran.nama, "PATCH /jurnalstok/wms/opname", `2xx, stok ${nama} menjadi ${STOK}`, `${r.status} ${r.pesan}; stok ${inv?.stok} menjadi ${akhir}`, sukses(r.status) && akhir === STOK);
  }
  return nA;
}

async function ubahJurnal(k: Konteks, peran: PeranTemplate, auth: Auth, noDokumen: string) {
  const r0 = await api<(Mentah & { keterangan?: string })[]>(k.page, k.owner, "GET", `/jurnalstok?page=1&limit=50&cari=${encodeURIComponent(NAMA_STOK)}`);
  const jurnal = (r0.data ?? []).find((j) => j.keterangan?.includes(noDokumen));
  if (!jurnal) {
    catat(k, peran.nama, "PUT /jurnalstok/:id", "jurnal kirim ditemukan", `tidak ada jurnal berketerangan ${noDokumen} (${r0.status})`, false);
    return;
  }
  const baru = `${noDokumen} diubah ${peran.id}`;
  const r = await api(k.page, auth, "PUT", `/jurnalstok/${idDari(jurnal)}`, { keterangan: baru });
  const baca = await api<{ keterangan?: string }>(k.page, k.owner, "GET", `/jurnalstok/${idDari(jurnal)}`);
  catat(k, peran.nama, "PUT /jurnalstok/:id", "2xx, keterangan berubah", `${r.status} ${r.pesan}; keterangan ${baca.data?.keterangan}`, sukses(r.status) && baca.data?.keterangan === baru);
}

async function hapusInventory(k: Konteks, peran: PeranTemplate, auth: Auth, lokasi: Lokasi) {
  const id = await barisHapus(k.page, k.owner, lokasi);
  const r = await api(k.page, auth, "DELETE", `/inventory/${id}`);
  const sisa = await bacaInv(k.page, k.owner, lokasi.gudang, NAMA_HAPUS);
  catat(k, peran.nama, "DELETE /inventory/:id", "2xx, baris gudang stok 0 terhapus", `${r.status} ${r.pesan}; baris ${sisa ? "masih ada" : "terhapus"}`, sukses(r.status) && !sisa);
}

async function catatanPembayaran(k: Konteks, peran: PeranTemplate, auth: Auth, target: { id: string; asli: string | null }) {
  const baru = `${AWALAN} ${peran.id} ${unik()}`;
  const r = await api(k.page, auth, "PUT", `/pembayaran/${target.id}`, { catatan: baru });
  const baca = await api<{ catatan?: string | null }>(k.page, k.owner, "GET", `/pembayaran/${target.id}`);
  catat(k, peran.nama, "PUT /pembayaran/:id", "2xx, catatan berubah", `${r.status} ${r.pesan}; catatan ${baca.data?.catatan}`, sukses(r.status) && baca.data?.catatan === baru);
}

async function kontrak(k: Konteks, peran: PeranTemplate, auth: Auth, idTarget: string) {
  const tanggal = new Date().toISOString().slice(0, 10);
  const buat = await api<Mentah>(k.page, auth, "POST", "/kontrakkompensasi", { penggunaID: idTarget, jenisKontrak: "Tetap", tipeGaji: "Bulanan", tarifGaji: 0, tanggalMulai: tanggal });
  const id = idDari(buat.data);
  catat(k, peran.nama, "POST /kontrakkompensasi", "201", `${buat.status} ${buat.pesan}`, buat.status === 201 && Boolean(id));
  if (!id) return;
  const ubah = await api(k.page, auth, "PUT", `/kontrakkompensasi/${id}`, { tarifGaji: 1000 });
  const baca = await api<{ tarifGaji?: number }>(k.page, k.owner, "GET", `/kontrakkompensasi/${id}`);
  catat(k, peran.nama, "PUT /kontrakkompensasi/:id", "2xx, tarif 1000", `${ubah.status} ${ubah.pesan}; tarif ${baca.data?.tarifGaji}`, sukses(ubah.status) && baca.data?.tarifGaji === 1000);
  const hapus = await api(k.page, auth, "DELETE", `/kontrakkompensasi/${id}`);
  const lagi = await api(k.page, k.owner, "GET", `/kontrakkompensasi/${id}`);
  catat(k, peran.nama, "DELETE /kontrakkompensasi/:id", "2xx, kontrak tidak ada lagi", `${hapus.status} ${hapus.pesan}; baca ulang ${lagi.status}`, sukses(hapus.status) && lagi.status === 404);
}

async function cabutPerangkat(k: Konteks, peran: PeranTemplate, auth: Auth, idKasir: string) {
  const r = await api(k.page, auth, "POST", "/device/revoke", { installationId: HP_KASIR_BARU.installationId, penggunaID: idKasir });
  const daftar = await api<(Mentah & { installationId: string; status: string })[]>(k.page, k.owner, "GET", `/device/${idKasir}`);
  const status = (daftar.data ?? []).find((d) => d.installationId === HP_KASIR_BARU.installationId)?.status;
  catat(k, peran.nama, "POST /device/revoke", "2xx, HP kedua Kasir revoked", `${r.status} ${r.pesan}; status ${status}`, sukses(r.status) && status === "revoked");
}

/** Menjalankan ketujuh kelompok; mengembalikan yang tidak sesuai. */
export async function ujiJalurAplikasi(page: Page, rekaman: Rekaman): Promise<string[]> {
  const salah: string[] = [];
  await masukUlang(page);
  let owner = await bukaDenganAuth(page, "/dashboard");
  const lok = (await api<(Mentah & { tipe: string })[]>(page, owner, "GET", "/location")).data ?? [];
  const lokasi: Lokasi = { outlet: idDari(lok.find((l) => l.tipe === "Outlet")), gudang: idDari(lok.find((l) => l.tipe === "Gudang")) };
  const fx = await siapkanFixture(page, owner, 50);
  const stokJualAwal = await stokOutlet(page, owner, fx);
  const bahanId = await pastikanStok(page, owner, lokasi);
  const kasir = peranTemplate("kasir");
  let idKasir = "";
  let pembayaran: { id: string; asli: string | null } | null = null;

  const k: Konteks = { page, rekaman, salah, owner };
  try {
    await bersihKontrak(page, owner);
    // Pembayaran sasaran: pembayaran PAID terbaru, catatannya dikembalikan di akhir.
    // Daftar tidak menyaring status, dan halaman terbaru bisa seluruhnya VOID sisa uji.
    for (let hal = 1; hal <= 20 && !pembayaran; hal++) {
      const bayar = (await api<(Mentah & { status?: string; catatan?: string | null })[]>(page, owner, "GET", `/pembayaran?page=${hal}&limit=100`)).data ?? [];
      const p = bayar.find((x) => x.status === "PAID");
      if (p) pembayaran = { id: idDari(p), asli: p.catatan ?? null };
      if (bayar.length < 100) break;
    }
    expect(pembayaran, "ada pembayaran aktif sebagai sasaran ubah catatan").toBeTruthy();

    // HP kedua Kasir: menunggu izin, lalu disetujui Owner agar GM dapat mencabutnya.
    idKasir = await idPengguna(page, owner, kasir.nama);
    expect(idKasir, "pengguna uji Kasir ada (PW64)").toBeTruthy();
    await aksesAplikasi(page, owner, idKasir, true);
    const masuk = await loginAplikasiMentah(kasir, HP_KASIR_BARU);
    expect([200], `login HP kedua Kasir: ${masuk.code || masuk.pesan}`).toContain(masuk.status);
    const setuju = await api(page, owner, "POST", "/device/approve", { installationId: HP_KASIR_BARU.installationId, penggunaID: idKasir });
    expect(setuju.status, "Owner menyetujui HP kedua Kasir: " + setuju.pesan).toBe(200);

    const urutan: IdTemplate[] = ["kasir", "supervisor", "manajer", "general-manajer"];
    for (const id of urutan) {
      const peran = peranTemplate(id);
      const sesi = await sesiPeran(page, peran);
      k.owner = sesi.owner;
      await prosesJual(k, peran, sesi.auth, fx);
      if (id === "kasir") continue;
      const noDok = await wms(k, peran, sesi.auth, bahanId, lokasi);
      if (pembayaran) await catatanPembayaran(k, peran, sesi.auth, pembayaran);
      if (id === "supervisor") continue;
      await ubahJurnal(k, peran, sesi.auth, noDok);
      await hapusInventory(k, peran, sesi.auth, lokasi);
      if (id === "manajer") continue;
      await kontrak(k, peran, sesi.auth, await idPengguna(page, sesi.owner, "E2E Peran Guest"));
      await cabutPerangkat(k, peran, sesi.auth, idKasir);
    }
  } finally {
    await masukUlang(page);
    owner = await bukaDenganAuth(page, "/dashboard");
    await setelStokOutlet(page, owner, fx, stokJualAwal);
    await pastikanStok(page, owner, lokasi);
    if (pembayaran) {
      const r = await api(page, owner, "PUT", `/pembayaran/${pembayaran.id}`, { catatan: pembayaran.asli });
      expect.soft(r.status, "kembalikan catatan pembayaran: " + r.pesan).toBe(200);
    }
    if (idKasir) {
      const r = await api(page, owner, "POST", "/device/revoke", { installationId: HP_KASIR_BARU.installationId, penggunaID: idKasir });
      expect.soft([200, 400, 404], "cabut HP kedua Kasir: " + r.pesan).toContain(r.status);
      await aksesAplikasi(page, owner, idKasir, false);
    }
    await bersihKontrak(page, owner);
  }
  return salah;
}
