import Link from "next/link";
import { Playfair_Display } from "next/font/google";
import { fmtDate, fmtDeadline, fmtTime, memberName, relativeDay, weekdayOf } from "@/lib/dc42";
import { themeVars } from "@/lib/eventThemes";
import { Chip, MediaTile, StatusChip } from "@/components/hub/ui";
import EventDecor from "@/components/hub/EventDecor";
import FlowerPick from "./FlowerPick";

// Bố cục riêng cho 8/3 — "Thiệp hoa":
//   1. Hero hồng phấn: chữ serif nghiêng + bó hoa vẽ SVG, cánh hoa rơi.
//   2. Tấm thiệp thông tin có con tem ngày (08.03).
//   3. Hái hoa nhận lời chúc.
//   4. Album khung viền hồng.
const serif = Playfair_Display({ subsets: ["vietnamese"], weight: ["700"], style: ["italic"], display: "swap" });

// Bó hoa: giấy gói hình nón + 5 bông (hồng, tulip) + nơ. Toàn SVG, không cần ảnh.
function Bouquet() {
  const rose = (x, y, r, c) => (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={c} stroke="#8c2f4e" strokeWidth="2" />
      <path d={`M${-r * 0.5} 0c0-${r * 0.6} ${r} -${r * 0.6} ${r} 0s-${r * 0.5} ${r * 0.5} -${r * 0.5} 0`} fill="none" stroke="#8c2f4e" strokeWidth="1.6" />
      <path d={`M${-r * 0.8} ${r * 0.2}c${r * 0.3} ${r * 0.6} ${r * 1.3} ${r * 0.6} ${r * 1.6} 0`} fill="none" stroke="#8c2f4e" strokeWidth="1.4" opacity="0.7" />
    </g>
  );
  const tulip = (x, y, c, rot) => (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d="M0 0v60" stroke="#5e8f5a" strokeWidth="4" />
      <path d="M-16 -4c0-18 8-26 16-30 8 4 16 12 16 30-6 8-26 8-32 0z" fill={c} stroke="#8c2f4e" strokeWidth="2" />
      <path d="M0 -34v26" stroke="#8c2f4e" strokeWidth="1.4" opacity="0.6" />
    </g>
  );
  return (
    <svg viewBox="0 0 260 320" className="wd-bouquet" aria-hidden="true">
      {/* lá */}
      <path d="M70 150c-30-10-48-40-44-64 26 8 44 32 44 64z" fill="#7fb37a" stroke="#4d7a49" strokeWidth="2" />
      <path d="M190 150c30-10 48-40 44-64-26 8-44 32-44 64z" fill="#7fb37a" stroke="#4d7a49" strokeWidth="2" />
      {tulip(78, 96, "#f6b7c8", -18)}
      {tulip(182, 96, "#e86a8e", 18)}
      {rose(100, 128, 30, "#e86a8e")}
      {rose(160, 126, 28, "#f2a0b8")}
      {rose(130, 92, 32, "#d94f74")}
      {/* giấy gói */}
      <path d="M58 150h144l-50 150h-44z" fill="#fbe3ea" stroke="#8c2f4e" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M58 150l72 40 72-40" fill="none" stroke="#8c2f4e" strokeWidth="2" opacity="0.5" />
      <path d="M96 170l14 120M164 170l-14 120" stroke="#f2c6d3" strokeWidth="3" />
      {/* nơ */}
      <path d="M130 214c-22-18-44-16-44-2s22 14 44 2zM130 214c22-18 44-16 44-2s-22 14-44 2z" fill="#d94f74" stroke="#8c2f4e" strokeWidth="2" />
      <path d="M124 220l-16 34M136 220l16 34" stroke="#d94f74" strokeWidth="7" strokeLinecap="round" />
      <circle cx="130" cy="214" r="8" fill="#c43d63" stroke="#8c2f4e" strokeWidth="2" />
    </svg>
  );
}

export default function WomensDayLayout({ event: e, theme, album, related }) {
  const time = fmtTime(e.date);
  const [, mm, dd] = String(e.date).slice(0, 10).split("-");

  return (
    <div style={themeVars(theme)} data-event-theme={theme.key}>
      {/* 1. Hero */}
      <header className="ev-hero wd-hero">
        <EventDecor decor={theme.decor} />
        <div className="relative z-10 mx-auto grid w-full max-w-container-max items-center gap-6 px-margin-mobile py-14 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] md:px-margin-desktop md:py-16">
          <div>
            <p className="flex items-center gap-2 font-dc-display text-[11px] font-bold uppercase tracking-[0.22em] text-[#8c2f4e]">
              <span className="material-symbols-outlined text-[16px]">{theme.icon}</span>
              <Link href="/su-kien" className="transition-opacity hover:opacity-70">
                Sự kiện DC
              </Link>
              <span aria-hidden="true">·</span>
              <span>{e.type}</span>
            </p>
            <p className={`${serif.className} wd-hero__title`}>Gửi những bông hoa</p>
            <h1 className="wd-hero__name">{e.name}</h1>
            {e.summary ? <p className="mt-3 max-w-[50ch] text-body-lg text-[#7a4257]">{e.summary}</p> : null}
            <div className="mt-6 flex flex-wrap gap-2">
              <StatusChip status={e.status} />
              {e.status === "upcoming" ? <Chip tone="gold">{relativeDay(e.date)}</Chip> : null}
            </div>
          </div>
          <Bouquet />
        </div>
      </header>

      {/* 2. Thiệp thông tin */}
      <section className="wd-paper">
        <div className="mx-auto w-full max-w-container-max px-margin-mobile py-14 md:px-margin-desktop">
          <div className="wd-card">
            <div className="wd-card__stamp" aria-hidden="true">
              <span className={serif.className}>
                {dd}.{mm}
              </span>
            </div>
            <p className={`${serif.className} wd-card__greet`}>Thân gửi các chị em DC,</p>
            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="wd-label">Thời gian</dt>
                <dd className="wd-value">
                  {weekdayOf(e.date)}, {fmtDate(e.date)}
                  {time ? ` · ${time}` : ""}
                </dd>
                {e.dateNote ? <dd className="wd-sub">{e.dateNote}</dd> : null}
              </div>
              <div>
                <dt className="wd-label">Địa điểm</dt>
                <dd className="wd-value">{e.place}</dd>
              </div>
            </dl>
            {e.recap ? (
              <div className="mt-6 border-t border-dashed border-[#f2cfdc] pt-4">
                <p className="wd-label">Nhìn lại</p>
                <p className="mt-1 text-body-md text-dc-ink">{e.recap}</p>
              </div>
            ) : null}
            {e.program?.length ? (
              <div className="mt-6 border-t border-dashed border-[#f2cfdc] pt-4">
                <p className="wd-label">Chương trình</p>
                <ol className="mt-2">
                  {e.program.map((p, i) => (
                    <li key={i} className="wd-program__row">
                      <span className="wd-program__time">{p.time}</span>
                      <span>{p.what}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
            <p className={`${serif.className} wd-card__sign`}>— Anh em DC</p>
          </div>

          {(e.status === "upcoming" && e.rsvp) || related.length ? (
            <div className="mx-auto mt-6 grid max-w-3xl gap-4 md:grid-cols-2">
              {e.status === "upcoming" && e.rsvp ? (
                <div className="wd-note">
                  <p className="wd-label">Đăng ký</p>
                  <p className="mt-2 text-body-md text-dc-ink">
                    {e.registerNote || "Sự kiện cần chốt số người trước. Đăng ký ở kênh của ban tổ chức."}
                  </p>
                  {e.deadline ? (
                    <p className="mt-2 text-[13.5px] font-medium text-[#8c2f4e]">
                      Hạn chót: {fmtDeadline(e.deadline)} · {relativeDay(e.deadline)}
                    </p>
                  ) : null}
                </div>
              ) : null}
              {related.length ? (
                <div className="wd-note">
                  <p className="wd-label">Bài liên quan</p>
                  {related.map((p) => (
                    <Link key={p.slug} href={`/bang-tin/${p.slug}`} className="mt-2 block">
                      <span className="block font-dc-display text-[15px] font-bold text-dc-ink">{p.title}</span>
                      <span className="text-[12.5px] text-dc-ink-2">
                        {p.kind} · {fmtDate(p.date)} · {memberName(p.author)}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      {/* 3. Hái hoa nhận lời chúc */}
      <section className="wd-garden-section">
        <div className="mx-auto w-full max-w-container-max px-margin-mobile py-16 text-center md:px-margin-desktop">
          <h2 className={`${serif.className} wd-section-title`}>Hái hoa nhận lời chúc</h2>
          <p className="mx-auto mb-8 mt-2 max-w-[46ch] text-body-md text-[#7a4257]">Mỗi nụ hoa giữ một lời chúc dành cho bạn.</p>
          <FlowerPick />
        </div>
      </section>

      {/* 4. Album */}
      <section className="wd-paper">
        <div className="mx-auto w-full max-w-container-max px-margin-mobile py-14 md:px-margin-desktop">
          <h2 className={`${serif.className} wd-section-title`}>Khoảnh khắc 8/3</h2>
          {album.length === 0 ? (
            <div className="wd-note mx-auto mt-8 max-w-xl text-center">
              <p className="font-dc-display text-[16px] font-bold text-dc-ink">Chưa có ảnh cho sự kiện này</p>
              <p className="mt-1 text-body-md text-dc-ink-2">Sau buổi tiệc, ảnh anh em góp sẽ hiện ở đây và trong tab Moments.</p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
              {album.map((m) => (
                <div key={m.id} className="wd-frame">
                  <MediaTile item={m} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
