"use client";

import { useEffect, useState } from "react";

// Đếm ngược tới giao thừa. Server không biết "bây giờ" của người xem (trang cache theo giờ),
// nên chỉ tính sau khi mount; trước đó giữ chỗ bằng gạch ngang để không lệch hydrate.
export default function TetCountdown({ target, yearLabel }) {
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const end = new Date(target).getTime();
  const left = now == null ? null : end - now;

  if (left != null && left <= 0) {
    return (
      <div className="tet-countdown tet-countdown--done" role="status">
        <p className="tet-countdown__label">Giao thừa đã qua</p>
        <p className="tet-countdown__wish">Chúc mừng năm mới {yearLabel}!</p>
      </div>
    );
  }

  const parts =
    left == null
      ? [["—", "ngày"], ["—", "giờ"], ["—", "phút"], ["—", "giây"]]
      : [
          [Math.floor(left / 86400000), "ngày"],
          [Math.floor(left / 3600000) % 24, "giờ"],
          [Math.floor(left / 60000) % 60, "phút"],
          [Math.floor(left / 1000) % 60, "giây"],
        ];

  return (
    <div className="tet-countdown" aria-live="off">
      <p className="tet-countdown__label">Còn lại đến giao thừa</p>
      <div className="tet-countdown__grid">
        {parts.map(([v, u]) => (
          <div key={u} className="tet-countdown__cell">
            <span className="tet-countdown__num">{typeof v === "number" ? String(v).padStart(2, "0") : v}</span>
            <span className="tet-countdown__unit">{u}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
