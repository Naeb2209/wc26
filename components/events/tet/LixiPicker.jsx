"use client";

import { useState } from "react";

// "Bốc lì xì": lưới bao lì xì úp, bấm bao nào thì lật ra một lời chúc. Lời chúc được bốc
// ngẫu nhiên lúc bấm (không lúc render) để server và client khớp nhau khi hydrate.
const WISHES = [
  "An khang thịnh vượng",
  "Vạn sự như ý",
  "Sức khoẻ dồi dào, ra sân không chấn thương",
  "Deadline nhẹ như lông hồng",
  "Code chạy một phát ăn ngay",
  "Bug tự biến mất trước giờ demo",
  "Năm mới ghi bàn nhiều hơn năm cũ",
  "Kèo nào cũng đủ người",
  "Đập cầu nào chết cầu đó",
  "Lương tăng, thưởng đậm",
  "Gia đình êm ấm, tiền vô như nước",
  "Đi đâu cũng gặp người tốt",
  "Họp ít, việc trôi",
  "Năm Mùi thong dong, việc gì cũng suôn",
  "Mỗi sáng thức dậy đều thấy vui",
  "Cả năm không quên điểm danh",
];

const COUNT = 8;

export default function LixiPicker() {
  const [opened, setOpened] = useState({}); // index bao -> lời chúc

  const pick = (i) => {
    if (opened[i]) return;
    const used = new Set(Object.values(opened));
    const pool = WISHES.filter((w) => !used.has(w));
    const wish = pool[Math.floor(Math.random() * pool.length)] || WISHES[0];
    setOpened((o) => ({ ...o, [i]: wish }));
  };

  const count = Object.keys(opened).length;

  return (
    <div>
      <div className="lixi-grid">
        {Array.from({ length: COUNT }, (_, i) => {
          const wish = opened[i];
          return (
            <button
              key={i}
              type="button"
              className={`lixi ${wish ? "lixi--open" : ""}`}
              onClick={() => pick(i)}
              aria-label={wish ? `Lì xì số ${i + 1}: ${wish}` : `Bốc bao lì xì số ${i + 1}`}
              aria-pressed={!!wish}
            >
              <span className="lixi__inner">
                <span className="lixi__front" aria-hidden="true">
                  <span className="lixi__flap" />
                  <span className="lixi__seal">
                    <svg viewBox="-12 -12 24 24" width="26" height="26">
                      {[0, 72, 144, 216, 288].map((a) => (
                        <ellipse key={a} cx="0" cy="-5.6" rx="4.2" ry="5.6" transform={`rotate(${a})`} fill="#ffd36b" />
                      ))}
                      <circle r="2.6" fill="#c8161e" />
                    </svg>
                  </span>
                  <span className="lixi__hint">Bốc</span>
                </span>
                <span className="lixi__back">
                  <span className="lixi__wish">{wish || ""}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-center">
        <p className="text-[14px] text-[#f3d48b]">
          {count === 0
            ? "Mỗi người bốc một bao — lời chúc là ngẫu nhiên."
            : count < COUNT
              ? `Đã bốc ${count}/${COUNT} bao.`
              : "Bốc hết rồi! Chúc cả DC một năm như ý."}
        </p>
        {count > 0 ? (
          <button type="button" className="lixi-reset" onClick={() => setOpened({})}>
            Úp lại
          </button>
        ) : null}
      </div>
    </div>
  );
}
