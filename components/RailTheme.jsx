// Rail "mặc đồ" theo dịp khi đang ở trang một sự kiện (/su-kien/<slug>).
//
// Chỉ đổi phần trang trí, không đổi cách dùng rail:
//  - Màu nhấn (vạch mục đang xem, icon hover, ô vàng sub menu) lấy accent của theme —
//    SideRail ghi đè biến --rail-gold trên <nav>.
//  - RailBadge: một chi tiết nhỏ gắn lên logo DC42 (mũ Noel, nhành mai, lồng đèn...).
//  - RailDecor: vài hạt rơi rất mờ phía sau các mục, tự tắt khi "giảm chuyển động".

function SantaHat() {
  return (
    <svg viewBox="0 0 32 28" fill="none" aria-hidden="true">
      <path d="M4 21C6 10 14 3 24 4c3 .5 5 3 5 6l-3-1c-4 0-6 5-4 12z" fill="#c8102e" />
      <rect x="2" y="19" width="24" height="7" rx="3.5" fill="#ffffff" stroke="#e3e3e3" />
      <circle cx="28.5" cy="11" r="3.5" fill="#ffffff" stroke="#e3e3e3" />
    </svg>
  );
}

function MaiSprig() {
  const flower = (x, y, r) => (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.55} rx={r * 0.42} ry={r * 0.56} transform={`rotate(${a})`} fill="#ffc72c" stroke="#e99a12" strokeWidth="0.5" />
      ))}
      <circle r={r * 0.24} fill="#d9700c" />
    </g>
  );
  return (
    <svg viewBox="0 0 34 30" fill="none" aria-hidden="true">
      <path d="M2 28C10 22 18 16 31 4M16 17c2-5 5-8 9-9" stroke="#5a2f18" strokeWidth="1.8" strokeLinecap="round" />
      {flower(27, 7, 6.5)}
      {flower(14, 19, 5.5)}
      <circle cx="7" cy="24" r="2.2" fill="#ffb020" />
    </svg>
  );
}

function TinyLantern() {
  return (
    <svg viewBox="0 0 20 40" fill="none" aria-hidden="true">
      <path d="M10 0v8" stroke="#b9761f" strokeWidth="1.2" />
      <rect x="6" y="7" width="8" height="3" rx="1" fill="#8a5a1c" />
      <ellipse cx="10" cy="19" rx="8" ry="10" fill="#e0452f" />
      <path d="M10 9v20M3 19h14" stroke="#ffe0a8" strokeWidth="0.7" opacity="0.6" />
      <rect x="6" y="28" width="8" height="3" rx="1" fill="#8a5a1c" />
      <path d="M8 31v7M10 31v8M12 31v7" stroke="#e8a33d" strokeWidth="0.9" />
    </svg>
  );
}

function TinyBat() {
  return (
    <svg viewBox="0 0 60 26" fill="none" aria-hidden="true">
      <path
        d="M30 10C27 4 24 3 22 3l1 4C18 3 10 1 2 3c4 3 5 7 4 11 4-3 8-3 11 0 2-3 5-3 7 0 2-2 4-2 6 2 2-4 4-4 6-2 2-3 5-3 7 0 3-3 7-3 11 0-1-4 0-8 4-11-8-2-16 0-21 4l1-4c-2 0-5 1-8 7z"
        fill="#1a1024"
      />
    </svg>
  );
}

function TinyHeart() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M20 35C8 26 2 19 2 12a8.5 8.5 0 0 1 18-4 8.5 8.5 0 0 1 18 4c0 7-6 14-18 23z" fill="#ff3d71" />
    </svg>
  );
}

// Mỗi chi tiết: hình + chỗ gắn quanh chữ DC42 (class quyết định vị trí trong globals.css).
const BADGES = {
  snow: { Art: SantaHat, spot: "hat" },
  tet: { Art: MaiSprig, spot: "sprig" },
  lantern: { Art: TinyLantern, spot: "hang" },
  spooky: { Art: TinyBat, spot: "fly" },
  heart: { Art: TinyHeart, spot: "corner" },
};

export function RailBadge({ theme }) {
  if (!theme) return null;
  const b = BADGES[theme.decor];
  if (b) {
    return (
      <span className={`rail__badge rail__badge--${b.spot}`} aria-hidden="true">
        <b.Art />
      </span>
    );
  }
  // Dịp chưa có hình riêng: chấm tròn màu theme với icon của theme.
  return (
    <span className="rail__badge rail__badge--dot" aria-hidden="true">
      <span className="material-symbols-outlined">{theme.icon}</span>
    </span>
  );
}

// Hình hạt rơi theo dịp; màu lấy accent của theme (đặt qua currentColor).
const PARTICLE = {
  snow: "circle",
  tet: "petal",
  petal: "petal",
  lotus: "petal",
  heart: "heart",
  gala: "star",
  flag: "star",
  confetti: "rect",
  festival: "rect",
  spooky: "circle",
  lantern: "circle",
};

function Particle({ shape }) {
  if (shape === "heart")
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 35C8 26 2 19 2 12a8.5 8.5 0 0 1 18-4 8.5 8.5 0 0 1 18 4c0 7-6 14-18 23z" fill="currentColor" />
      </svg>
    );
  if (shape === "star")
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M10 0l2.6 7.4L20 10l-7.4 2.6L10 20l-2.6-7.4L0 10l7.4-2.6z" fill="currentColor" />
      </svg>
    );
  if (shape === "petal")
    return (
      <svg viewBox="0 0 14 14" aria-hidden="true">
        <ellipse cx="7" cy="7" rx="4" ry="6.5" fill="currentColor" />
      </svg>
    );
  if (shape === "rect")
    return (
      <svg viewBox="0 0 10 6" aria-hidden="true">
        <rect width="10" height="6" rx="1" fill="currentColor" />
      </svg>
    );
  return (
    <svg viewBox="0 0 10 10" aria-hidden="true">
      <circle cx="5" cy="5" r="5" fill="currentColor" />
    </svg>
  );
}

export function RailDecor({ theme }) {
  const shape = theme && PARTICLE[theme.decor];
  if (!shape) return null;
  return (
    <div className="rail__decor" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <span
          key={i}
          className="rail__particle"
          style={{
            left: `${8 + ((i * 37) % 84)}%`,
            width: `${7 + (i % 3) * 3}px`,
            animationDelay: `${(i % 6) * -3.1 - i * 0.7}s`,
            animationDuration: `${16 + (i % 4) * 3}s`,
          }}
        >
          <Particle shape={shape} />
        </span>
      ))}
    </div>
  );
}
