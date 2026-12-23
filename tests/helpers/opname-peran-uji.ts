import { expect, type Page } from "@playwright/test";
import { PESAN_PEMBUAT_OPNAME } from "../../features/stock-opname/izin";
import { api, type Auth } from "./transfer-uji";

/*
 * Peninjauan opname sesudah backend P97 (butir 205, PW111): pembuat opname
 * yang bukan Owner tidak dapat menyetujui opnamenya sendiri. Dipakai uji per
 * peran ruang outlet dan gudang.
 */
type Mentah = { id?: string; _id?: string };
type ItemOpname = { itemId?: string; id?: string; _id?: string; qtySystemSnapshot: number };
type DetailOpname = Mentah & { nomorOpname: string; status: string; items: ItemOpname[] };
const idDari = (x: Mentah | null | undefined) => String(x?.id ?? x?._id ?? "");

/** Opname buatan Owner lewat API, hitungan sama dengan stok sistem, berstatus SUBMITTED. */
export async function opnameOwnerDiajukan(page: Page, owner: Auth, locationID: string, catatan: string) {
  const buat = await api<Mentah>(page, owner, "POST", "/stockopname", { locationID, catatan });
  expect(buat.status, "Owner membuat opname: " + buat.pesan).toBe(201);
  const id = idDari(buat.data);
  const detail = await api<DetailOpname>(page, owner, "GET", "/stockopname/" + id);
  const items = detail.data.items.map((x) => ({ itemId: x.itemId ?? idDari(x), qtyPhysical: x.qtySystemSnapshot }));
  const isi = await api(page, owner, "PATCH", `/stockopname/${id}/items`, { items });
  expect(isi.status, "Owner mengisi hitungan: " + isi.pesan).toBe(200);
  const ajukan = await api(page, owner, "PATCH", `/stockopname/${id}/submit`, {});
  expect(ajukan.status, "Owner mengajukan opname: " + ajukan.pesan).toBe(200);
  return id;
}

/**
 * Di detail opname SUBMITTED buatan pengguna halaman ini: keterangan tampil
 * menggantikan Setujui, dan approve lewat API dengan tokennya sendiri dijawab
 * 403 tanpa mengubah dokumen.
 */
export async function pembuatTidakMenyetujui(page: Page, owner: Auth, id: string) {
  await expect(page.getByText(PESAN_PEMBUAT_OPNAME, { exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("button", { name: "Setujui & Sesuaikan Stok" })).toHaveCount(0);
  await expect(page.getByText(/Menyetujui dokumen ini akan merubah stok/)).toHaveCount(0);
  const t = page.waitForRequest((r) => r.url().includes(`/api/stockopname/${id}`) && Boolean(r.headers().authorization));
  await page.reload();
  const token = (await t).headers().authorization;
  const r = await api(page, () => token, "PATCH", `/stockopname/${id}/approve`, {});
  const baca = await api<DetailOpname>(page, owner, "GET", "/stockopname/" + id);
  return { status: r.status, pesan: r.pesan, dokumen: baca.data.status };
}
