"use client";

import { useEffect, useState } from "react";

// Bảng điện tử ở hero Hội thao. Ba pha theo giờ VN:
//   trước khai mạc -> đếm ngược ngày:giờ:phút; trong mùa giải -> "đang diễn ra" + số ngày tới
//   bế mạc; sau bế mạc -> "đã bế mạc". Chỉ tính sau khi mount (trang cache theo giờ).
export default function Scoreboard({ start, end, rows }) {
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const s = new Date(start).getTime();
  const e = end ? new Date(end).getTime() : null;
  const pad = (n) => String(n).padStart(2, "0");

  let label = "Khai mạc sau";
  let big = "--:--:--";
  if (now != null) {
    if (now < s) {
      const left = s - now;
      big = `${pad(Math.floor(left / 86400000))}:${pad(Math.floor(left / 3600000) % 24)}:${pad(Math.floor(left / 60000) % 60)}`;
    } else if (e && now < e) {
      label = "Đang diễn ra · bế mạc sau";
      big = `${Math.ceil((e - now) / 86400000)} ngày`;
    } else {
      label = "Mùa giải";
      big = "ĐÃ BẾ MẠC";
    }
  }

  return (
    <div className="ht-board">
      <p className="ht-board__label">{label}</p>
      <p className="ht-board__big">{big}</p>
      {now != null && now < s ? <p className="ht-board__units">ngày : giờ : phút</p> : null}
      <dl className="ht-board__rows">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
