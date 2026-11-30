"use client";

import { useState } from "react";

// "Hái hoa nhận lời chúc": một hàng nụ hoa, bấm nụ nào thì nụ nở thành hoa và hiện một lời
// khen. Lời khen bốc ngẫu nhiên lúc bấm (không lúc render) để server/client khớp khi hydrate.
const WISHES = [
  "Luôn rạng rỡ như hoa hướng dương",
  "Xinh đẹp và giỏi giang",
  "Code đẹp như chính người viết",
  "Mạnh mẽ như cách bạn chạy deadline",
  "Cười nhiều hơn mỗi ngày",
  "Đội DC may mắn vì có bạn",
  "Một năm ngập tràn niềm vui",
  "Được yêu thương và trân trọng",
  "Ý tưởng nào cũng được duyệt",
  "Sức khoẻ dồi dào, tinh thần phơi phới",
  "Luôn là chính mình — và thật tuyệt",
  "Mọi điều ước đều nở hoa",
];

const COLORS = ["#e86a8e", "#f2a0b8", "#d94f74", "#f6b7c8", "#c43d63", "#ee8aa8", "#f7c6d3"];

function Flower({ color, open }) {
  return (
    <svg viewBox="0 0 80 150" width="80" height="150" aria-hidden="true">
      <path d="M40 150V70" stroke="#5e8f5a" strokeWidth="4" strokeLinecap="round" />
      <path d="M40 118c-14-2-22-12-24-24 12 1 22 9 24 24z" fill="#7fb37a" />
      <path d="M40 104c13-3 20-12 21-23-11 2-19 9-21 23z" fill="#6fa56a" />
      {open ? (
        <g className="wd-flower__bloom">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="40" cy="38" rx="12" ry="20" transform={`rotate(${a} 40 58)`} fill={color} stroke="#8c2f4e" strokeWidth="1.5" />
          ))}
          <circle cx="40" cy="58" r="10" fill="#ffd36b" stroke="#8c2f4e" strokeWidth="1.5" />
        </g>
      ) : (
        <g>
          <path d="M40 76c-12-6-15-22-8-36 3 8 6 12 8 14 2-2 5-6 8-14 7 14 4 30-8 36z" fill={color} stroke="#8c2f4e" strokeWidth="1.5" />
          <path d="M33 70c4 4 10 4 14 0" stroke="#5e8f5a" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export default function FlowerPick() {
  const [opened, setOpened] = useState({});
  const count = Object.keys(opened).length;

  const pick = (i) => {
    if (opened[i]) return;
    const used = new Set(Object.values(opened));
    const pool = WISHES.filter((w) => !used.has(w));
    setOpened((o) => ({ ...o, [i]: pool[Math.floor(Math.random() * pool.length)] || WISHES[0] }));
  };

  return (
    <div>
      <div className="wd-garden">
        {COLORS.map((c, i) => (
          <div key={i} className="wd-flower">
            <button
              type="button"
              className={`wd-flower__btn ${opened[i] ? "wd-flower__btn--open" : ""}`}
              onClick={() => pick(i)}
              aria-label={opened[i] ? `Bông số ${i + 1}: ${opened[i]}` : `Hái bông số ${i + 1}`}
              aria-pressed={!!opened[i]}
            >
              <Flower color={c} open={!!opened[i]} />
            </button>
            <p className={`wd-flower__wish ${opened[i] ? "wd-flower__wish--show" : ""}`} aria-live="polite">
              {opened[i] || ""}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <p className="text-[14px] text-[#7a4257]">
          {count === 0 ? "Bấm một nụ hoa để nhận lời chúc." : count < COLORS.length ? `Đã nở ${count}/${COLORS.length} bông.` : "Cả vườn đã nở — chúc mừng ngày 8/3!"}
        </p>
        {count > 0 ? (
          <button type="button" className="wd-reset" onClick={() => setOpened({})}>
            Trồng lại
          </button>
        ) : null}
      </div>
    </div>
  );
}
