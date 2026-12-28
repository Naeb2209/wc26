import { DRAND, drandUrl } from "./dc42";

// Lấy số ngẫu nhiên của drand, dùng chung cho server (app/api/draw) và trình duyệt (TeamDraw).

/* Có host chỉ trả chữ ký, không kèm randomness. Theo chuẩn drand thì randomness chính là
   sha256(signature), nên tự tính ra được đúng số đó. */
async function randomnessOf(data) {
  if (data?.randomness) return data.randomness;
  if (!data?.signature || !globalThis.crypto?.subtle) return null;
  const bytes = Uint8Array.from(data.signature.match(/../g), (h) => parseInt(h, 16));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Hỏi mỗi host một lượt. Beacon chưa ra hoặc không gọi được host nào thì trả null. */
export async function fetchBeacon(round) {
  for (const host of DRAND.hosts) {
    try {
      const res = await fetch(drandUrl(round, host), { cache: "no-store", signal: AbortSignal.timeout(3000) });
      if (!res.ok) continue;
      const data = await res.json();
      const randomness = data?.round === round ? await randomnessOf(data) : null;
      if (randomness) return randomness;
    } catch {
      /* mạng chặn hoặc host treo -> thử host khác */
    }
  }
  return null;
}
