import { tetYearOf, chiOf } from "./amLich";
// Trang trí riêng cho từng sự kiện.
//
// Mỗi sự kiện trong data/dc42.json được map sang một "theme": bảng màu + một lớp
// hoạ tiết nền (decor) vẽ bằng SVG. Trang /su-kien/[slug] đọc theme này để đổi
// màu hero, chip, đường viền — nên thêm sự kiện mới chỉ cần thêm một mục ở đây.
//
// Ưu tiên khớp: theme khai báo thẳng trong data (event.theme) -> theo slug -> theo
// type -> theme mặc định.
//
// Slug tự nhận theme (đuôi năm tuỳ ý): tet-, tan-nien → Tết; tat-nien, year-end → Tất
// niên; valentine, 14-2; quoc-khanh, 2-9; 20-10; halloween; noel, giang-sinh;
// trung-thu; 8-3; sinh-nhat... Hoặc ghi thẳng "theme": "<key>" trong data.
//
// Theme có thể kèm `art` (ảnh trong public/events/<dịp>/): hero = minh hoạ lớn bên phải
// hero (frame: đặt trong khung tròn; heroShape "tall": hình đứng), lanterns = đèn lồng ảnh
// thay đèn SVG, strip = dải minh hoạ trước Album, empty = hình cho album trống,
// credit/creditHref = ghi nguồn. Thiếu ảnh nào thì trang tự lui về phần vẽ SVG như cũ.

const THEMES = {
  "trung-thu": {
    key: "trung-thu",
    label: "Trung thu",
    decor: "lantern",
    icon: "brightness_2",
    // Hero nền tối: chữ sáng.
    dark: true,
    accent: "#e8a33d",
    accentDeep: "#b9761f",
    soft: "#fdf1dc",
    line: "#f0d9ab",
    heroFrom: "#1b1233",
    heroTo: "#3b1f4e",
    heroInk: "#fdf6e6",
    heroInk2: "#e2cfae",
    // Minh hoạ Freepik (bản miễn phí: ghi "Designed by Freepik" + link). heroBg = cảnh giấy cắt
    // đêm rằm (đã cắt bỏ chữ tiếng Anh) làm nền hero của TrungThuLayout; hero = ông trăng + thỏ
    // màu nước (cũng dùng cho ô ở trang /su-kien); cakes = bánh trung thu tách rời làm icon.
    art: {
      heroBg: "/events/trung-thu/dem-ram.webp",
      hero: "/events/trung-thu/trang-tho.webp",
      cakes: ["/events/trung-thu/banh-1.webp", "/events/trung-thu/banh-2.webp"],
      flower: "/events/trung-thu/hoa.webp",
      credit: "Minh hoạ: Designed by Freepik",
      creditHref: "https://www.freepik.com",
    },
  },
  // Noel: nền kem sáng theo bộ minh hoạ nét "Christmas Dolty" (thân nhân vật trong suốt,
  // nét nâu đậm -> phải đặt trên nền sáng mới đọc được). Đỏ + vàng kim + mực nâu.
  noel: {
    key: "noel",
    label: "Giáng sinh",
    decor: "snow",
    icon: "ac_unit",
    dark: false,
    accent: "#c8102e",
    accentDeep: "#8f0a20",
    soft: "#fbf3ea",
    line: "#ecd9c6",
    heroFrom: "#fdf8f1",
    heroTo: "#f4e6d4",
    heroInk: "#3a2424",
    heroInk2: "#7a5548",
    // Minh hoạ: "Christmas Dolty illustrations" (Figma Community).
    art: {
      hero: "/events/noel/decorating-the-tree.webp",
      empty: "/events/noel/snowman.webp",
      // Sticker góc màn hình mùa Noel (components/SeasonSticker): animation Lottie do người dùng cung cấp.
      sticker: "/events/noel/christmas-tree.json",
      strip: [
        "/events/noel/buddies.webp",
        "/events/noel/presents.webp",
        "/events/noel/cookies.webp",
        "/events/noel/singing.webp",
        "/events/noel/sparklers.webp",
      ],
      credit: "Minh hoạ: Christmas Dolty illustrations (Figma Community)",
    },
  },
  // Tết: nền đỏ son sâu, chữ kem + vàng kim; khối dưới hero dùng đỏ làm điểm nhấn
  // trên nền kem nhạt để không chói.
  tet: {
    key: "tet",
    label: "Tết",
    decor: "tet",
    icon: "festival",
    dark: true,
    accent: "#c8161e",
    accentDeep: "#8f0e14",
    soft: "#fdf4e2",
    line: "#f1d9a6",
    heroFrom: "#5a0a0f",
    heroTo: "#a3141c",
    heroInk: "#fff6e0",
    heroInk2: "#f3d48b",
    // Đèn lồng từ Vecteezy (bản miễn phí bắt buộc ghi "Vecteezy.com"; dòng ghi nguồn đã bỏ theo
    // yêu cầu — chỉ hợp lệ khi dùng giấy phép Pro).
    art: {
      // Đèn lồng thật thay đèn SVG trong cảnh Tết (EventDecor › TetScene).
      lanterns: ["/events/tet/den-1.webp", "/events/tet/den-2.webp", "/events/tet/den-5.webp", "/events/tet/den-6.webp"],
      // Linh vật theo con giáp của năm Tết (eventTheme gắn bộ đúng năm vào art). Năm chưa có
      // hình thì trang Tết bỏ linh vật, chỉ còn đèn lồng + câu đối — không bao giờ sai con giáp.
      // Thêm con giáp mới: thêm một khoá ở đây (tên chi: Tý, Sửu, Dần, Mão, Thìn, Tỵ, Ngọ, Mùi,
      // Thân, Dậu, Tuất, Hợi) với cùng các trường.
      mascots: {
        Mùi: {
          hero: "/events/tet/de-chuc-tet.webp", // dê áo đỏ chắp tay chúc Tết (góc phải hero)
          heroShape: "tall",
          heroLeft: "/events/tet/de-long-den.webp", // góc trái hero
          lixiLeft: "/events/tet/de-li-xi.webp", // hai bên khối bốc lì xì
          lixiRight: "/events/tet/de-tien-vang.webp",
          empty: "/events/tet/de-thoi-vang.webp",
        },
      },
    },
  },
  // Tất niên / Year End Party: đêm xanh than + ánh vàng champagne.
  "tat-nien": {
    key: "tat-nien",
    label: "Tất niên",
    decor: "gala",
    icon: "wine_bar",
    dark: true,
    accent: "#c99a2e",
    accentDeep: "#8a6516",
    soft: "#f8f1e2",
    line: "#ead9b0",
    heroFrom: "#0d1124",
    heroTo: "#2a1d3f",
    heroInk: "#fbf5e6",
    heroInk2: "#e3cf9a",
  },
  valentine: {
    key: "valentine",
    label: "Valentine",
    decor: "heart",
    icon: "favorite",
    dark: true,
    accent: "#d6336c",
    accentDeep: "#a11d4c",
    soft: "#fdeef3",
    line: "#f5cfdc",
    heroFrom: "#4a0b24",
    heroTo: "#9c1f4b",
    heroInk: "#fff1f5",
    heroInk2: "#f6bfd0",
  },
  // 2/9: đỏ cờ + vàng sao, cờ đuôi nheo và pháo hoa.
  "quoc-khanh": {
    key: "quoc-khanh",
    label: "Quốc khánh 2/9",
    decor: "flag",
    icon: "flag",
    dark: true,
    accent: "#da251d",
    accentDeep: "#a3150f",
    soft: "#fff6dc",
    line: "#f5dc9a",
    heroFrom: "#8e0f0a",
    heroTo: "#d0231b",
    heroInk: "#fffbe8",
    heroInk2: "#ffe28a",
  },
  // 20/10: nền sáng màu đào, hoa sen trên mặt nước — khác hẳn bộ hồng của 8/3.
  "phu-nu-vn": {
    key: "phu-nu-vn",
    label: "20 tháng 10",
    decor: "lotus",
    icon: "spa",
    dark: false,
    accent: "#d2566b",
    accentDeep: "#a03a4d",
    soft: "#fdefea",
    line: "#f4d2c8",
    heroFrom: "#fff5ef",
    heroTo: "#fbdfd5",
    heroInk: "#3a1a1f",
    heroInk2: "#7d4a50",
  },
  halloween: {
    key: "halloween",
    label: "Halloween",
    decor: "spooky",
    icon: "nights_stay",
    dark: true,
    accent: "#f07a12",
    accentDeep: "#b35406",
    soft: "#fdf0e3",
    line: "#f3d3b0",
    heroFrom: "#140c22",
    heroTo: "#3a1846",
    heroInk: "#fff4e8",
    heroInk2: "#f2bd86",
  },
  "du-lich": {
    key: "du-lich",
    label: "Du lịch",
    decor: "mountain",
    icon: "landscape",
    dark: true,
    accent: "#2f8f7a",
    accentDeep: "#1f6a59",
    soft: "#e6f2ef",
    line: "#c9e2db",
    heroFrom: "#123b47",
    heroTo: "#2a6b6b",
    heroInk: "#f2fbf9",
    heroInk2: "#bcdcd6",
  },
  teambuilding: {
    key: "teambuilding",
    label: "Teambuilding",
    decor: "beach",
    icon: "beach_access",
    dark: true,
    accent: "#e07a2f",
    accentDeep: "#b35c1a",
    soft: "#fdeee1",
    line: "#f2d6bd",
    heroFrom: "#0f3a5c",
    heroTo: "#2b6c8f",
    heroInk: "#fdf7f1",
    heroInk2: "#cfe2ec",
  },
  "quoc-te-phu-nu": {
    key: "quoc-te-phu-nu",
    label: "8 tháng 3",
    decor: "petal",
    icon: "local_florist",
    dark: false,
    accent: "#b8436a",
    accentDeep: "#8c2f4e",
    soft: "#fdeef3",
    line: "#f2cfdc",
    heroFrom: "#fdf0f4",
    heroTo: "#f7dfe8",
    heroInk: "#3d1727",
    heroInk2: "#7a4257",
  },
  "sinh-nhat": {
    key: "sinh-nhat",
    label: "Sinh nhật DC",
    decor: "confetti",
    icon: "cake",
    dark: false,
    accent: "#6b4a86",
    accentDeep: "#4d3363",
    soft: "#f2ecf8",
    line: "#ddd0ea",
    heroFrom: "#f7f2fb",
    heroTo: "#ece0f5",
    heroInk: "#2b1b3a",
    heroInk2: "#5f4a72",
  },
  // Hội thao TMA: xanh cobalt của poster + xanh lá vạch sân, chữ sáng trên nền tối.
  "hoi-thao": {
    key: "hoi-thao",
    label: "Hội thao TMA",
    decor: "festival",
    icon: "emoji_events",
    dark: true,
    accent: "#29b3f0",
    accentDeep: "#1160b8",
    soft: "#e8f4fd",
    line: "#c3e2f7",
    heroFrom: "#0f2f9e",
    heroTo: "#1b58d6",
    heroInk: "#f4faff",
    heroInk2: "#bcd8f7",
  },
  default: {
    key: "default",
    label: "Sự kiện DC",
    decor: "none",
    icon: "celebration",
    dark: false,
    accent: "#987c4b",
    accentDeep: "#7d6339",
    soft: "#f0e7d6",
    line: "#e2ded6",
    heroFrom: "#ffffff",
    heroTo: "#faf8f5",
    heroInk: "#151515",
    heroInk2: "#5f5a52",
  },
};

// Khớp theo slug: dùng tiền tố để "trung-thu-2027" vẫn ăn theme "trung-thu".
const BY_SLUG_PREFIX = [
  ["trung-thu", "trung-thu"],
  ["noel", "noel"],
  ["giang-sinh", "noel"],
  ["tet-", "tet"],
  ["tan-nien", "tet"],
  ["tat-nien", "tat-nien"],
  ["year-end", "tat-nien"],
  ["valentine", "valentine"],
  ["14-2", "valentine"],
  ["quoc-khanh", "quoc-khanh"],
  ["2-9", "quoc-khanh"],
  ["20-10", "phu-nu-vn"],
  ["halloween", "halloween"],
  ["trip-", "du-lich"],
  ["teambuilding", "teambuilding"],
  ["8-3", "quoc-te-phu-nu"],
  ["sinh-nhat", "sinh-nhat"],
  ["hoi-thao", "hoi-thao"],
];

const BY_TYPE = {
  "Du lịch": "du-lich",
  Teambuilding: "teambuilding",
  // "Lễ hội" không rõ dịp nào -> ánh vàng tiệc tùng, không mặc định lồng đèn Trung thu.
  "Lễ hội": "tat-nien",
  "Kỷ niệm": "sinh-nhat",
  "Hội thao": "hoi-thao",
};

export function eventTheme(event) {
  if (!event) return THEMES.default;
  const theme = baseTheme(event);
  // Theme có linh vật theo con giáp (Tết): gắn bộ hình của đúng năm, năm chưa có hình thì không gắn.
  if (theme.art?.mascots) {
    const { mascots, ...art } = theme.art;
    return { ...theme, art: { ...art, ...(mascots[tetChi(event.date)] || {}) } };
  }
  return theme;
}

function baseTheme(event) {
  const slug = String(event.slug || "");
  const direct = event.theme && THEMES[event.theme];
  if (direct) return direct;
  const hit = BY_SLUG_PREFIX.find(([prefix]) => slug.startsWith(prefix));
  if (hit) return THEMES[hit[1]];
  return THEMES[BY_TYPE[event.type]] || THEMES.default;
}

// Biến CSS để component con dùng lại màu của theme mà không cần truyền props.
export function themeVars(theme) {
  return {
    "--ev-accent": theme.accent,
    "--ev-accent-deep": theme.accentDeep,
    "--ev-soft": theme.soft,
    "--ev-line": theme.line,
    "--ev-hero-from": theme.heroFrom,
    "--ev-hero-to": theme.heroTo,
    "--ev-hero-ink": theme.heroInk,
    "--ev-hero-ink-2": theme.heroInk2,
  };
}

// Chi (con giáp) của năm Tết mà sự kiện hướng tới, vd "Mùi".
function tetChi(date) {
  return chiOf(tetYearOf(date));
}

export { THEMES };
