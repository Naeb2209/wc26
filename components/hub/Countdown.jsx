"use client";

import { useEffect, useRef, useState } from "react";

const PAD = (n) => String(n).padStart(2, "0");

function text(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const d = Math.floor(s / 86400);
  const clock = `${PAD(Math.floor((s % 86400) / 3600))}:${PAD(Math.floor((s % 3600) / 60))}:${PAD(s % 60)}`;
  return d > 0 ? `${d} ngày ${clock}` : clock;
}

/* Đếm ngược tới `until` (mili giây). Hết giờ thì gọi `onEnd`, và gọi lại mỗi 5 giây chừng nào còn
   nằm trên trang: đồng hồ máy có thể chạy nhanh hơn server, lần đầu hỏi server vẫn bảo chưa đóng.
   Trước khi mount chưa biết giờ của máy -> để chỗ trống giữ nguyên bề ngang. */
export default function Countdown({ until, onEnd, className = "" }) {
  const [now, setNow] = useState(null);
  const end = useRef(onEnd);
  end.current = onEnd;

  useEffect(() => {
    let last = 0;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (t >= until && t - last >= 5000) {
        last = t;
        end.current?.();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [until]);

  return (
    <span role="timer" className={`tabular-nums ${className}`}>
      {now === null ? "--:--:--" : text(until - now)}
    </span>
  );
}
