"use client";

import { useEffect, useState } from "react";

// Thẻ bộ môn: bấm "Tôi chơi môn này" để đánh dấu môn mình định chơi. Chỉ nhớ trên trình
// duyệt của người xem (localStorage) — là tiện ích cá nhân, không phải đăng ký thật.
export default function SportPick({ slug, lineup }) {
  const key = `dc42-hoithao-${slug}`;
  const [picked, setPicked] = useState([]);

  useEffect(() => {
    try {
      setPicked(JSON.parse(localStorage.getItem(key) || "[]"));
    } catch {
      /* không có localStorage thì bắt đầu trống */
    }
  }, [key]);

  const toggle = (name) => {
    setPicked((cur) => {
      const next = cur.includes(name) ? cur.filter((n) => n !== name) : [...cur, name];
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* bỏ qua */
      }
      return next;
    });
  };

  return (
    <div>
      <p className="ht-pick__count">
        {picked.length === 0 ? "Chưa chọn môn nào — bấm vào thẻ để đánh dấu môn bạn định chơi." : `Bạn đã chọn ${picked.length}/${lineup.length} môn: ${picked.join(", ")}.`}
      </p>
      <ul className="ht-cards">
        {lineup.map((s, i) => {
          const on = picked.includes(s.name);
          return (
            <li key={s.name}>
              <button type="button" className={`ht-card ${on ? "ht-card--on" : ""}`} onClick={() => toggle(s.name)} aria-pressed={on}>
                <span className="ht-card__no">{String(i + 1).padStart(2, "0")}</span>
                <span className="ht-card__icon material-symbols-outlined" aria-hidden="true">
                  {s.icon || "sports_score"}
                </span>
                <span className="ht-card__name">{s.name}</span>
                {s.note ? <span className="ht-card__note">{s.note}</span> : null}
                <span className="ht-card__tag">{on ? "✓ Tôi chơi" : "Tôi chơi môn này"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
