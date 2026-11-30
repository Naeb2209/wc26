"use client";

import { useEffect, useState } from "react";

// Lịch Advent 1–24/12 của năm sự kiện. Ô các ngày đã qua tự mở; ô hôm nay nhấp nháy chờ
// bấm; ô tương lai khoá (bấm thì rung + báo ngày mở). Chưa tới tháng 12 thì khoá hết.
// "Hôm nay" tính theo giờ Việt Nam và chỉ sau khi mount (trang được cache theo giờ).
const PROMPTS = [
  "Mặc một món đồ màu đỏ đi làm",
  "Đổi hình nền máy thành tuyết rơi",
  "Rủ một người ngồi cafe chiều",
  "Bật một bài nhạc Giáng sinh lúc làm việc",
  "Khen thật lòng một đồng nghiệp",
  "Ra sân đá một trận cho ấm người",
  "Dọn bàn làm việc gọn gàng",
  "Mời cả team một món bánh",
  "Cảm ơn người đã giúp bạn năm nay",
  "Chụp một tấm ảnh cả team",
  "Uống một ly cacao nóng",
  "Viết ra 3 điều vui nhất năm nay",
  "Đi bộ thay vì đi thang máy",
  "Treo một món trang trí lên bàn",
  "Học một câu chúc Noel bằng ngoại ngữ",
  "Đánh một trận cầu lông",
  "Nhắn hỏi thăm một người bạn cũ",
  "Chuẩn bị quà đổi bí mật",
  "Ăn trưa cùng người ít khi ngồi chung",
  "Tắt máy đúng giờ, về sớm một hôm",
  "Chọn bộ đồ cho đêm Noel",
  "Gói quà thật xinh",
  "Nghỉ ngơi, ngủ đủ giấc",
  "Đêm Noel — hẹn gặp cả DC!",
];

const KEY = (year) => `dc42-advent-${year}`;

function todayVn() {
  // en-CA cho ra dạng YYYY-MM-DD
  const s = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
  const [y, m, d] = s.split("-").map(Number);
  return { y, m, d };
}

export default function AdventCalendar({ year }) {
  const [today, setToday] = useState(null);
  const [openedToday, setOpenedToday] = useState(false);
  const [shake, setShake] = useState(null);

  useEffect(() => {
    setToday(todayVn());
    try {
      setOpenedToday(localStorage.getItem(KEY(year)) === todayVn().d + "");
    } catch {
      /* không có localStorage thì thôi, chỉ không nhớ ô đã mở */
    }
  }, [year]);

  // Trạng thái từng ô: "open" | "today" | "locked"
  const stateOf = (day) => {
    if (!today) return "locked";
    if (today.y > year || (today.y === year && today.m === 12 && today.d > 24)) return "open";
    if (today.y < year || today.m < 12) return "locked";
    if (day < today.d) return "open";
    if (day === today.d) return openedToday ? "open" : "today";
    return "locked";
  };

  let note = "Mỗi ngày từ 1 đến 24/12 mở một ô — một việc nhỏ cho mùa Noel.";
  if (today && today.y === year && today.m < 12) {
    const left = Math.round((Date.UTC(year, 11, 1) - Date.UTC(today.y, today.m - 1, today.d)) / 86400000);
    note = `Lịch mở từ 1/12 — còn ${left} ngày nữa.`;
  } else if (today && stateOf(24) === "open") {
    note = "Mùa Advent đã qua — xem lại cả 24 việc nhỏ.";
  }

  const click = (day) => {
    const s = stateOf(day);
    if (s === "today") {
      setOpenedToday(true);
      try {
        localStorage.setItem(KEY(year), String(day));
      } catch {
        /* bỏ qua */
      }
    } else if (s === "locked") {
      setShake(day);
      setTimeout(() => setShake(null), 600);
    }
  };

  return (
    <div>
      <p className="noel-advent__note">{note}</p>
      <div className="noel-advent">
        {PROMPTS.map((text, i) => {
          const day = i + 1;
          const s = stateOf(day);
          return (
            <button
              key={day}
              type="button"
              onClick={() => click(day)}
              // Màu so le theo cả hàng lẫn cột (6 ô/hàng) để không thành sọc dọc.
              className={`noel-door noel-door--${s} noel-door--c${(day + Math.floor((day - 1) / 6)) % 3} ${
                shake === day ? "noel-door--shake" : ""
              }`}
              aria-label={s === "open" ? `Ngày ${day}/12: ${text}` : s === "today" ? `Mở ô hôm nay, ngày ${day}/12` : `Ô ngày ${day}/12, chưa tới ngày mở`}
            >
              {s === "open" ? (
                <span className="noel-door__content">
                  <span className="noel-door__day noel-door__day--small">{day}</span>
                  <span className="noel-door__text">{text}</span>
                </span>
              ) : (
                // Ô chưa mở là một hộp quà: ruy băng bắt chéo (CSS) + nơ trên nắp + số trong huy hiệu.
                <span className="noel-door__front">
                  <svg className="noel-door__bow" viewBox="0 0 44 22" aria-hidden="true">
                    <path d="M22 12C15 1 4 0 3 8s10 9 19 4z" />
                    <path d="M22 12c7-11 18-12 19-4s-10 9-19 4z" />
                    <circle cx="22" cy="12" r="4" />
                  </svg>
                  <span className="noel-door__day">{day}</span>
                  {s === "today" ? <span className="noel-door__tag">Mở nào!</span> : null}
                  {shake === day ? <span className="noel-door__tag">Mở ngày {day}/12</span> : null}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
