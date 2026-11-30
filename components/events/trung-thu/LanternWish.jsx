"use client";

import { useState } from "react";

// "Thả đèn ước": bấm một chiếc đèn, đèn bay lên trời và để lại một lời chúc. Lời chúc bốc
// ngẫu nhiên lúc bấm (không lúc render) để server/client khớp nhau khi hydrate.
const WISHES = [
  "Trăng tròn, người đủ, kèo nào cũng đủ quân",
  "Mùa thu này ít bug, nhiều bàn thắng",
  "Cả nhà sum vầy bên mâm cỗ",
  "Các bé học hành tấn tới",
  "Ăn bánh thoả thích không lo tăng cân",
  "Giải nào cũng có cúp mang về",
  "Sức khoẻ dồi dào như thỏ ngọc",
  "Tình cảm tròn đầy như trăng rằm",
  "Việc gì cũng sáng như đèn ông sao",
  "Deadline nhẹ như gió heo may",
  "Mọi điều ước đều thành",
  "Đi đâu cũng có bạn đồng hành",
];

const COLORS = ["#e0452f", "#f2a93b", "#d8442f", "#e8622f", "#f2c14e", "#c8333f"];

export default function LanternWish() {
  const [released, setReleased] = useState({}); // index đèn -> lời chúc
  const order = Object.keys(released).map(Number);

  const release = (i) => {
    if (released[i]) return;
    const used = new Set(Object.values(released));
    const pool = WISHES.filter((w) => !used.has(w));
    setReleased((r) => ({ ...r, [i]: pool[Math.floor(Math.random() * pool.length)] || WISHES[0] }));
  };

  return (
    <div>
      <div className="tt-lanterns">
        {COLORS.map((c, i) => {
          const gone = !!released[i];
          return (
            <button
              key={i}
              type="button"
              className={`tt-lantern ${gone ? "tt-lantern--gone" : ""}`}
              style={{ "--tt-lantern": c, animationDelay: `${(i % 3) * 0.6}s` }}
              onClick={() => release(i)}
              disabled={gone}
              aria-label={gone ? `Đèn số ${i + 1} đã thả` : `Thả đèn số ${i + 1}`}
            >
              {/* Đèn giấy cắt cùng kiểu tranh hero: nan vàng, lòng tím, ánh sáng màu hắt từ trong. */}
              <svg viewBox="0 0 60 118" width="74" height="146" aria-hidden="true">
                <defs>
                  <radialGradient id={`tt-glow-${i}`} cx="0.5" cy="0.55" r="0.62">
                    <stop offset="0" stopColor="#fff3c4" />
                    <stop offset="0.35" style={{ stopColor: "var(--tt-lantern)" }} />
                    <stop offset="1" stopColor="#4a4290" />
                  </radialGradient>
                </defs>
                <line x1="30" y1="0" x2="30" y2="16" stroke="#f2b84b" strokeWidth="1.6" />
                <rect x="20" y="14" width="20" height="6" rx="1.5" fill="#f2b84b" />
                <ellipse cx="30" cy="48" rx="25" ry="29" fill={`url(#tt-glow-${i})`} />
                <g fill="none" stroke="#f2b84b" strokeWidth="2.4">
                  <ellipse cx="30" cy="48" rx="25" ry="29" />
                  <ellipse cx="30" cy="48" rx="16" ry="29" />
                  <ellipse cx="30" cy="48" rx="6.5" ry="29" />
                </g>
                <rect x="20" y="75" width="20" height="6" rx="1.5" fill="#f2b84b" />
                <g stroke="#f2b84b" strokeWidth="1.8">
                  <rect x="23" y="84" width="14" height="16" rx="1" fill="#4a4290" />
                  <path d="M26.5 84v16M30 84v16M33.5 84v16" />
                </g>
                <path d="M30 81v3M25 100l-1 14M30 100v16M35 100l1 14" stroke="#f2b84b" strokeWidth="1.4" />
              </svg>
            </button>
          );
        })}
      </div>

      <div className="tt-wishes" aria-live="polite">
        {order.length === 0 ? (
          <p className="tt-wishes__hint">Bấm một chiếc đèn để thả lên trời và nhận lời chúc.</p>
        ) : (
          order.map((i) => (
            <p key={i} className="tt-wish" style={{ "--tt-lantern": COLORS[i] }}>
              <span className="tt-wish__dot" aria-hidden="true" />
              {released[i]}
            </p>
          ))
        )}
      </div>

      {order.length > 0 ? (
        <div className="mt-5 text-center">
          <button type="button" className="tt-reset" onClick={() => setReleased({})}>
            {order.length === COLORS.length ? "Thắp đèn mới" : "Thắp lại"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
