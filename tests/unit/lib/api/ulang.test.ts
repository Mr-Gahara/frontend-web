import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/error";
import { bolehUlangKueri, ulangKecuali4xx } from "@/lib/api/ulang";

describe("bolehUlangKueri (PW37)", () => {
  it("galat 4xx tidak pernah diulang, termasuk 403 setup yang belum selesai dan 429", () => {
    for (const status of [400, 401, 403, 404, 409, 422, 429, 499]) {
      expect(bolehUlangKueri(0, new ApiError(status, "ditolak"), 3), `status ${status}`).toBe(false);
    }
  });

  it("galat 5xx diulang sampai batas", () => {
    const galat = new ApiError(500, "Terjadi kesalahan server.");
    expect(bolehUlangKueri(0, galat, 1)).toBe(true);
    expect(bolehUlangKueri(1, galat, 1)).toBe(false);
    expect(bolehUlangKueri(2, new ApiError(503, "x"), 3)).toBe(true);
    expect(bolehUlangKueri(3, new ApiError(503, "x"), 3)).toBe(false);
  });

  it("galat jaringan (bukan ApiError) diulang sampai batas", () => {
    const jaringan = new TypeError("Failed to fetch");
    expect(bolehUlangKueri(0, jaringan, 1)).toBe(true);
    expect(bolehUlangKueri(1, jaringan, 1)).toBe(false);
  });

  it("ulangKecuali4xx menghasilkan opsi retry dengan batasnya sendiri", () => {
    const retry = ulangKecuali4xx(3);
    expect(retry(2, new ApiError(500, "x"))).toBe(true);
    expect(retry(3, new ApiError(500, "x"))).toBe(false);
    expect(retry(0, new ApiError(404, "x"))).toBe(false);
  });
});
