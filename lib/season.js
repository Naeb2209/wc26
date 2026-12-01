// Chủ đề theo mùa cho cả web: tới mùa Noel / Tết thì rail, hero mọi trang và trang chủ
// tự "mặc đồ" theo dịp, hết mùa tự gỡ — không cần sửa code mỗi năm.
//
// Mùa tính theo giờ Việt Nam:
//   - Noel: 25/11 -> 26/12 (trang trí sớm như phố xá, kịp cả tháng 12).
//   - Tết:  21 ngày trước mùng 1 -> hết mùng 10 (ngày dương tính bằng lịch âm).
// Ghi đè bằng tay trong data/dc42.json: org.season = "noel" | "tet" (bật ngay) hoặc "off" (tắt hẳn).

import { events, fmtDate, getHub, relativeDay, todayVn } from "@/lib/dc42";
import { eventTheme, THEMES } from "@/lib/eventThemes";
import { lunarToSolar } from "@/lib/amLich";

const DAY = 86400000;
const utc = (y, m, d) => new Date(Date.UTC(y, m - 1, d));

function tetDay(lunarYear) {
  const [d, m, y] = lunarToSolar(1, 1, lunarYear);
  return utc(y, m, d);
}

function seasonByDate(today) {
  const y = today.getUTCFullYear();
  if (today >= utc(y, 11, 25) && today <= utc(y, 12, 26)) return "noel";
  // Tết rơi vào cuối tháng 1 – giữa tháng 2 năm dương y, nên chỉ cần xét Tết của năm y.
  const tet = tetDay(y);
  if (today >= new Date(tet - 21 * DAY) && today <= new Date(+tet + 9 * DAY)) return "tet";
  return null;
}

// Sự kiện đại diện cho một dịp: lần sắp diễn ra gần nhất; chưa có thì lần gần đây nhất.
export function festivalEvent(key) {
  const list = events().filter((e) => eventTheme(e).key === key);
  const byDate = (a, b) => String(a.date).localeCompare(String(b.date));
  const next = list.filter((e) => e.status === "upcoming" || e.status === "running").sort(byDate)[0];
  return next || list.sort(byDate).at(-1) || null;
}

/** Mùa đang chạy: { key, label, theme, event } hoặc null. */
export function currentSeason() {
  const forced = getHub().org?.season;
  if (forced === "off") return null;
  const key = forced && THEMES[forced] ? forced : seasonByDate(todayVn());
  if (!key) return null;
  const event = festivalEvent(key);
  // Theme lấy theo sự kiện của mùa (để Tết có đúng linh vật năm đó); chưa có sự kiện thì theme gốc.
  const theme = event ? eventTheme(event) : THEMES[key];
  return { key, label: theme.label, theme, event };
}

/** Bản rút gọn gửi xuống rail (client) — cùng dạng với railEventThemes(). */
export function railSeason() {
  const s = currentSeason();
  if (!s) return null;
  const t = s.theme;
  return { key: t.key, decor: t.decor, icon: t.icon, accent: t.accent };
}

/** Dữ liệu cho sticker góc màn hình (components/SeasonSticker) — chỉ khi mùa có minh hoạ. */
export function stickerSeason() {
  const s = currentSeason();
  const art = s?.theme.art?.empty;
  if (!s || !art) return null;
  const e = s.event;
  const name = e ? String(e.name).replace(/\s*\d{4}$/, "") : s.label;
  let message = `Chúc anh em mùa ${s.label} vui vẻ!`;
  if (e?.status === "running") message = `${name} đang diễn ra!`;
  else if (e?.status === "upcoming") {
    const rd = relativeDay(e.date);
    if (rd.startsWith("Còn")) message = `${rd} tới ${name}!`;
    else if (rd === "Hôm nay") message = `Hôm nay là ${name}!`;
    else if (rd === "Ngày mai") message = `Mai là ${name} rồi!`;
    else message = `${name}: ${fmtDate(e.date)}`;
  }
  return {
    key: s.key,
    label: s.label,
    year: todayVn().getUTCFullYear(),
    art,
    lottie: s.theme.art?.sticker || null,
    message,
    event: e ? { slug: e.slug } : null,
    // Trang sự kiện cùng dịp (vd mọi trang Noel) vẫn hiện sticker; trang dịp khác (Tết, Trung thu…) thì không.
    slugs: events().filter((x) => eventTheme(x).key === s.key).map((x) => x.slug),
  };
}
