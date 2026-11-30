// Sub menu của rail (panel kính xổ ra khi hover, dựng theo menu "Programs" của EWC).
//
// Dựng ở server (app/layout.js) rồi truyền xuống SideRail, để client không phải kéo cả
// data/dc42.json về chỉ để biết có những môn / sự kiện nào. Khoá là href của mục rail.

import { events, fmtDate, mediaYears, posts, sports } from "@/lib/dc42";
import { eventTheme } from "@/lib/eventThemes";

// Theme rút gọn của từng sự kiện, để rail "mặc đồ" theo dịp khi đang ở /su-kien/<slug>.
// Chỉ gửi vài trường cần cho rail, không gửi cả bảng màu hero.
export function railEventThemes() {
  const out = {};
  for (const e of events()) {
    const t = eventTheme(e);
    if (t.key === "default") continue;
    out[e.slug] = { key: t.key, decor: t.decor, icon: t.icon, accent: t.accent };
  }
  return out;
}

const NEWS_ICON = { "Thông báo": "campaign", Recap: "sports_score", "Điều lệ": "gavel" };

// Sub menu Sự kiện: các dịp lớn cố định theo thứ tự này (mỗi dịp có trang thiết kế riêng).
const FESTIVALS = [
  { key: "noel", label: "Giáng sinh" },
  { key: "tet", label: "Tết" },
  { key: "trung-thu", label: "Trung thu" },
];

// Sự kiện đại diện cho một dịp: lần sắp diễn ra gần nhất; chưa có thì lần gần đây nhất.
function festivalEvent(key) {
  const list = events().filter((e) => eventTheme(e).key === key);
  const byDate = (a, b) => String(a.date).localeCompare(String(b.date));
  const next = list.filter((e) => e.status === "upcoming").sort(byDate)[0];
  return next || list.sort(byDate).at(-1) || null;
}

export function railMenus() {
  const festivals = FESTIVALS.map((f) => ({ ...f, event: festivalEvent(f.key) })).filter((f) => f.event);

  const newsKinds = [...new Set(posts().map((p) => p.kind))];

  return {
    "/the-thao": [
      ...sports().map((s) => ({
        href: `/the-thao/${s.slug}`,
        label: s.name,
        icon: s.icon,
        hint: "Giao lưu · giải đấu",
      })),
      { href: "/the-thao", label: "Tất cả các môn", icon: "apps" },
    ],

    "/su-kien": [
      ...festivals.map(({ label, event: e }) => ({
        href: `/su-kien/${e.slug}`,
        label,
        icon: eventTheme(e).icon,
        hint: `${fmtDate(e.date)} · ${e.status === "upcoming" ? "Sắp diễn ra" : "Đã diễn ra"}`,
      })),
      { href: "/su-kien", label: "Tất cả sự kiện", icon: "calendar_month", hint: "Dòng thời gian và album" },
    ],

    "/xep-hang": [
      { href: "/xep-hang#chuyen-can", label: "Vua chuyên cần", icon: "how_to_reg" },
      { href: "/xep-hang#vua-pha-luoi", label: "Vua phá lưới", icon: "sports_soccer" },
      { href: "/xep-hang#danh-hieu", label: "Phòng danh hiệu", icon: "emoji_events" },
      { href: "/xep-hang#fantasy", label: "Fantasy", icon: "stadium" },
    ],

    "/moments": [
      ...mediaYears()
        .slice(0, 3)
        .map((y) => ({ href: `/moments?nam=${y}#album`, label: `Album ${y}`, icon: "photo_library" })),
      { href: "/moments#gop-anh", label: "Góp ảnh", icon: "add_a_photo" },
    ],

    "/bang-tin": newsKinds.map((k) => ({
      href: `/bang-tin?loai=${encodeURIComponent(k)}`,
      label: k,
      icon: NEWS_ICON[k] || "article",
    })),
  };
}
