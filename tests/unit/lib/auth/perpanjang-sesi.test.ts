import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/*
 * PW134: perpanjangan sesi yang gagal karena gangguan (5xx, jaringan putus)
 * tidak mengakhiri sesi; hanya 401 dan 403 yang mengakhirinya. Diuji lewat
 * apiClient dan pemulihan saat halaman dimuat, dengan penyimpan sesi asli.
 */

const lokasi = { href: "http://localhost:3000/dashboard/outlet" };

function jwtPalsu(payload: Record<string, unknown>): string {
  const encode = (s: string) => Buffer.from(s).toString("base64url");
  return `${encode(JSON.stringify({ alg: "HS256" }))}.${encode(JSON.stringify(payload))}.palsu`;
}
const TOKEN_AKUN = jwtPalsu({ id: "a1", role: "client", tenantID: "t1" });
const TOKEN_ADMIN = jwtPalsu({ id: "a9", role: "admin" });
const TOKEN_PENGGUNA = jwtPalsu({ id: "u1", tenantID: "t1", role: "Owner", permissions: [] });

const jawab = (status: number, isi: unknown = { message: "uji" }) =>
  new Response(JSON.stringify(isi), { status, headers: { "Content-Type": "application/json" } });
const akunBaru = () => jawab(200, { accessToken: TOKEN_AKUN });
const penggunaBaru = () => jawab(200, { data: { accessToken: TOKEN_PENGGUNA } });

type Penjawab = () => Response | Promise<Response>;
/** Menjawab fetch menurut potongan URL; jawaban terakhir tiap URL dipakai terus. */
function pasangFetch(peta: Record<string, Penjawab[]>) {
  const dipanggil: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      dipanggil.push(url);
      const kunci = Object.keys(peta).find((k) => url.includes(k));
      if (!kunci) throw new Error(`fetch tak terduga: ${url}`);
      const daftar = peta[kunci];
      return (daftar.length > 1 ? daftar.shift()! : daftar[0])();
    }),
  );
  return dipanggil;
}
const putus = () => Promise.reject(new TypeError("Failed to fetch"));

async function muat() {
  vi.resetModules();
  // Satu tab: koordinasi antar tab dilewati.
  vi.stubGlobal("BroadcastChannel", undefined);
  delete (window as { BroadcastChannel?: unknown }).BroadcastChannel;
  const sesi = await import("@/lib/auth/session");
  const { apiClient } = await import("@/lib/apiClient");
  const pemulihan = await import("@/lib/auth/pemulihan-sesi");
  const penanda = await import("@/lib/auth/penanda-ditolak");
  return { ...sesi, ...pemulihan, ...penanda, apiClient };
}

beforeEach(() => {
  lokasi.href = "http://localhost:3000/dashboard/outlet";
  vi.stubGlobal("location", lokasi);
  sessionStorage.clear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("apiClient: perpanjangan sesi di tengah pemakaian", () => {
  const JENIS = [
    { jenis: "akun" as const, refresh: "refreshtoken", login: "/login" },
    { jenis: "pengguna" as const, refresh: "pin-refresh", login: "/login/pengguna" },
  ];

  for (const { jenis, refresh, login } of JENIS) {
    it.each([
      ["500", () => jawab(500)],
      ["502 tanpa JSON", () => new Response("<html>", { status: 502 })],
      ["429", () => jawab(429)],
      ["jaringan putus", putus],
    ])(`${jenis}: %s tidak mengakhiri sesi, lalu permintaan berikutnya berhasil`, async (_nama, gagal) => {
      const m = await muat();
      m.setTokenAkun(TOKEN_AKUN);
      m.setTokenPengguna(TOKEN_PENGGUNA);
      pasangFetch({
        [refresh]: [gagal, jenis === "akun" ? akunBaru : penggunaBaru],
        "/data": [() => jawab(401), () => jawab(401), () => jawab(200, { ok: true })],
      });

      await expect(m.apiClient.get("/data", undefined, jenis)).rejects.toMatchObject({
        status: 503,
        message: "Server sedang terganggu. Coba lagi beberapa saat lagi.",
      });
      expect(m.bacaSesi()).toMatchObject({ status: "masuk", tokenAkun: TOKEN_AKUN, tokenPengguna: TOKEN_PENGGUNA });
      expect(lokasi.href).toBe("http://localhost:3000/dashboard/outlet");

      await expect(m.apiClient.get("/data", undefined, jenis)).resolves.toEqual({ ok: true });
    });

    it.each([401, 403])(`${jenis}: %i mengakhiri sesi dan membuka ${login}`, async (status) => {
      const m = await muat();
      m.setTokenAkun(TOKEN_AKUN);
      m.setTokenPengguna(TOKEN_PENGGUNA);
      pasangFetch({ [refresh]: [() => jawab(status)], "/data": [() => jawab(401)] });

      await expect(m.apiClient.get("/data", undefined, jenis)).rejects.toMatchObject({ status: 401 });
      expect(m.bacaSesi()).toMatchObject({ status: "keluar", tokenPengguna: null });
      expect(m.bacaSesi().tokenAkun).toBe(jenis === "akun" ? null : TOKEN_AKUN);
      expect(lokasi.href).toBe(login);
    });
  }

  it("permintaan bersamaan memperpanjang sesi sekali saja", async () => {
    const m = await muat();
    m.setTokenAkun(TOKEN_AKUN);
    const dipanggil = pasangFetch({
      refreshtoken: [akunBaru],
      "/data": [() => jawab(401), () => jawab(401), () => jawab(200, { ok: true })],
    });
    await Promise.all([m.apiClient.get("/data", undefined, "akun"), m.apiClient.get("/data", undefined, "akun")]);
    expect(dipanggil.filter((u) => u.includes("refreshtoken"))).toHaveLength(1);
  });

  it("403 toko dibekukan memasang penanda agar /login tidak mengalihkan kembali", async () => {
    const m = await muat();
    m.setTokenAkun(TOKEN_AKUN);
    pasangFetch({ "/data": [() => jawab(403, { message: "Akses ditolak. Toko/Tenant terkait sedang dibekukan." })] });
    expect(m.sesiDitolak()).toBe(false);
    await expect(m.apiClient.get("/data", undefined, "akun")).rejects.toMatchObject({ status: 403 });
    expect(lokasi.href).toBe("/login");
    expect(m.sesiDitolak()).toBe(true);
    m.hapusSesiDitolak();
    expect(m.sesiDitolak()).toBe(false);
  });
});

describe("pemulihan sesi saat halaman dimuat", () => {
  it.each([
    ["refresh akun 500", { refreshtoken: [() => jawab(500), akunBaru], "pin-refresh": [penggunaBaru] }],
    ["refresh pengguna 500", { refreshtoken: [akunBaru], "pin-refresh": [() => jawab(500), penggunaBaru] }],
    ["jaringan putus", { refreshtoken: [putus, akunBaru], "pin-refresh": [penggunaBaru] }],
  ])("%s: terganggu, lalu pulih sendiri sesudah jeda pertama", async (_nama, peta) => {
    vi.useFakeTimers();
    const m = await muat();
    pasangFetch(peta);
    const berhenti = m.mulaiPemulihan();
    await vi.advanceTimersByTimeAsync(0);
    expect(m.bacaSesi().status).toBe("terganggu");
    await vi.advanceTimersByTimeAsync(m.JEDA_COBA_MS[0]);
    expect(m.bacaSesi()).toMatchObject({ status: "masuk", tokenAkun: TOKEN_AKUN, tokenPengguna: TOKEN_PENGGUNA });
    berhenti();
  });

  it("jeda percobaan memanjang sampai batas, dan berhenti sesudah pulih", async () => {
    vi.useFakeTimers();
    const m = await muat();
    const gagal = Array.from({ length: 6 }, () => () => jawab(503));
    const dipanggil = pasangFetch({ refreshtoken: [...gagal, akunBaru], "pin-refresh": [penggunaBaru] });
    const jumlah = () => dipanggil.filter((u) => u.includes("refreshtoken")).length;
    const berhenti = m.mulaiPemulihan();
    await vi.advanceTimersByTimeAsync(0);
    for (const [i, jeda] of [5_000, 10_000, 20_000, 30_000, 30_000, 30_000].entries()) {
      await vi.advanceTimersByTimeAsync(jeda - 1);
      expect(jumlah()).toBe(i + 1);
      await vi.advanceTimersByTimeAsync(1);
      expect(jumlah()).toBe(i + 2);
    }
    expect(m.bacaSesi().status).toBe("masuk");
    await vi.advanceTimersByTimeAsync(300_000);
    expect(jumlah()).toBe(7);
    berhenti();
  });

  it("jaringan perangkat tersambung lagi: dicoba saat itu juga", async () => {
    vi.useFakeTimers();
    const m = await muat();
    pasangFetch({ refreshtoken: [putus, akunBaru], "pin-refresh": [penggunaBaru] });
    const berhenti = m.mulaiPemulihan();
    await vi.advanceTimersByTimeAsync(0);
    window.dispatchEvent(new Event("online"));
    await vi.advanceTimersByTimeAsync(0);
    expect(m.bacaSesi().status).toBe("masuk");
    berhenti();
  });

  it.each([401, 403])("keduanya ditolak %i: keluar, tanpa percobaan ulang", async (status) => {
    vi.useFakeTimers();
    const m = await muat();
    const dipanggil = pasangFetch({ refreshtoken: [() => jawab(status)], "pin-refresh": [() => jawab(status)] });
    const berhenti = m.mulaiPemulihan();
    await vi.advanceTimersByTimeAsync(120_000);
    expect(m.bacaSesi()).toMatchObject({ status: "keluar", tokenAkun: null });
    expect(dipanggil).toHaveLength(2);
    berhenti();
  });

  it("akun admin: pin-refresh dilewati", async () => {
    const m = await muat();
    const dipanggil = pasangFetch({ refreshtoken: [() => jawab(200, { accessToken: TOKEN_ADMIN })] });
    await m.pulihkanSesi();
    expect(m.bacaSesi()).toMatchObject({ status: "keluar", akun: { role: "admin" } });
    expect(dipanggil).toHaveLength(1);
  });

  it("login lewat formulir selagi pemulihan berjalan tidak dibatalkan pin-refresh yang ditolak", async () => {
    const m = await muat();
    pasangFetch({
      refreshtoken: [akunBaru],
      "pin-refresh": [
        () => {
          m.setTokenPengguna(TOKEN_PENGGUNA);
          return jawab(401);
        },
      ],
    });
    await m.pulihkanSesi();
    expect(m.bacaSesi().status).toBe("masuk");
  });
});
