import Link from "next/link";
import { events, fmtDate, mediaFor } from "@/lib/dc42";
import { themeVars } from "@/lib/eventThemes";

// Một dịp lặp lại mỗi năm (Noel, Tết, 8/3, Summer trip…) là nhiều sự kiện riêng, slug có đuôi
// năm: noel-2025, noel-2026. Gom chúng theo phần slug bỏ đuôi năm ("noel"), hoặc theo
// trường "series" trong dữ liệu nếu slug không theo quy ước đó.
export function seriesKey(e) {
  return e.series || String(e.slug).replace(/-\d{4}$/, "");
}

const STATUS = { upcoming: "Sắp diễn ra", running: "Đang diễn ra" };

// Dải "qua các năm" ở cuối trang sự kiện — chỉ hiện khi dịp này có từ hai năm trở lên.
export default function OtherYears({ event: e, theme }) {
  const key = seriesKey(e);
  const list = events()
    .filter((x) => seriesKey(x) === key)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  if (list.length < 2) return null;

  // Tên dịp, bỏ phần riêng của năm: "Tết Đinh Mùi 2027" -> "Tết", "Giáng sinh DC42 2026" -> "Giáng sinh DC42".
  const title = String(e.name)
    .replace(/\s*\d{4}$/, "")
    .replace(/\s+(Giáp|Ất|Bính|Đinh|Mậu|Kỷ|Canh|Tân|Nhâm|Quý)\s+\S+$/, "");

  return (
    <nav aria-label={`${title} qua các năm`} className="ev-years" style={themeVars(theme)}>
      <div className="mx-auto w-full max-w-container-max px-margin-mobile py-10 md:px-margin-desktop">
        <p className="ev-years__eyebrow">Qua các năm</p>
        <h2 className="ev-years__title">{title}</h2>
        <ul className="ev-years__list">
          {list.map((x) => {
            const current = x.slug === e.slug;
            const photos = mediaFor(x.slug).length;
            const note = STATUS[x.status] || (photos > 0 ? `${photos} ảnh` : "Đã diễn ra");
            return (
              <li key={x.slug}>
                <Link
                  href={`/su-kien/${x.slug}`}
                  aria-current={current ? "page" : undefined}
                  className={`ev-years__item ${current ? "ev-years__item--current" : ""}`}
                >
                  <span className="ev-years__year">{String(x.date).slice(0, 4)}</span>
                  <span className="ev-years__meta">
                    {fmtDate(x.date)} · {current ? "Đang xem" : note}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
