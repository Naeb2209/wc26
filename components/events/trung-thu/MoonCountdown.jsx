"use client";

import { useEffect, useState } from "react";

// Đếm ngược tới giờ bắt đầu đêm hội (giờ Việt Nam). Chỉ tính sau khi mount để không lệch
// hydrate với HTML đã cache.
export default function MoonCountdown({ target }) {
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const left = now == null ? null : new Date(target).getTime() - now;

  if (left != null && left <= 0) {
    return <p className="tt-count tt-count--done">Đêm hội đã diễn ra — hẹn rằm năm sau!</p>;
  }

  const cells =
    left == null
      ? [["—", "ngày"], ["—", "giờ"], ["—", "phút"]]
      : [
          [Math.floor(left / 86400000), "ngày"],
          [Math.floor(left / 3600000) % 24, "giờ"],
          [Math.floor(left / 60000) % 60, "phút"],
        ];

  return (
    <div className="tt-count">
      <p className="tt-count__label">Còn lại đến đêm hội</p>
      <div className="tt-count__row">
        {cells.map(([v, u]) => (
          <span key={u} className="tt-count__cell">
            <b>{typeof v === "number" ? String(v).padStart(2, "0") : v}</b>
            {u}
          </span>
        ))}
      </div>
    </div>
  );
}
