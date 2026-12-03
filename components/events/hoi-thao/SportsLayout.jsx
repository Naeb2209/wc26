import Link from "next/link";
import { Oswald } from "next/font/google";
import { fmtDate, fmtDeadline, fmtTime, memberName, relativeDay, weekdayOf } from "@/lib/dc42";
import { themeVars } from "@/lib/eventThemes";
import { Chip, MediaTile, StatusChip } from "@/components/hub/ui";
import EventDecor from "@/components/hub/EventDecor";
import Scoreboard from "./Scoreboard";
import SportPick from "./SportPick";

// Bố cục riêng cho Hội thao — "Sân đấu":
//   1. Hero xanh cobalt có vạch sân + bảng điện tử (đếm ngược / đang diễn ra / đã bế mạc).
//   2. Thẻ bộ môn: bấm "Tôi chơi môn này" để đánh dấu.
//   3. Lịch thi đấu kiểu bảng tỉ số + đăng ký.
//   4. Album khung cắt vát góc.
// variable: để bảng điện tử (client component) dùng chung phông qua var(--font-sport).
const sport = Oswald({ subsets: ["vietnamese"], weight: ["600", "700"], display: "swap", variable: "--font-sport" });

export default function SportsLayout({ event: e, theme, album, related }) {
  const vn = (d) => `${String(d).slice(0, 19)}+07:00`;
  const time = fmtTime(e.date);
  const rows = [
    ["Bộ môn", e.lineup?.length ? `${e.lineup.length} môn` : "—"],
    ["Khai mạc", fmtDate(e.date)],
    e.endDate ? ["Bế mạc", fmtDate(e.endDate)] : null,
    e.deadline ? ["Hạn đăng ký", fmtDate(e.deadline)] : null,
  ].filter(Boolean);

  return (
    <div style={themeVars(theme)} data-event-theme={theme.key} className={sport.variable}>
      {/* 1. Hero sân đấu */}
      <header className="ev-hero ev-hero--dark ht-hero">
        <EventDecor decor={theme.decor} />
        <div className="ht-hero__pitch" aria-hidden="true" />
        <div className="relative z-10 mx-auto grid w-full max-w-container-max items-center gap-8 px-margin-mobile py-14 md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] md:px-margin-desktop md:py-16">
          <div>
            <p className="flex items-center gap-2 font-dc-display text-[11px] font-bold uppercase tracking-[0.22em] text-[#bcd8f7]">
              <span className="material-symbols-outlined text-[16px]">{theme.icon}</span>
              <Link href="/su-kien" className="transition-opacity hover:opacity-70">
                Sự kiện DC
              </Link>
              <span aria-hidden="true">·</span>
              <span>{e.type}</span>
            </p>
            <h1 className={`${sport.className} ht-hero__title`}>{e.name}</h1>
            {e.summary ? <p className="mt-4 max-w-[56ch] text-body-lg text-[#d7e8fb]">{e.summary}</p> : null}
            <div className="mt-6 flex flex-wrap gap-2">
              <StatusChip status={e.status} />
              {e.status === "upcoming" ? <Chip tone="gold">{relativeDay(e.date)}</Chip> : null}
            </div>
          </div>
          <Scoreboard start={vn(e.date)} end={e.endDate ? vn(e.endDate) : null} rows={rows} />
        </div>
      </header>

      {/* 2. Bộ môn */}
      {e.lineup?.length ? (
        <section className="ht-field">
          <div className="mx-auto w-full max-w-container-max px-margin-mobile py-14 md:px-margin-desktop">
            <h2 className={`${sport.className} ht-section-title`}>Bộ môn</h2>
            <SportPick slug={e.slug} lineup={e.lineup} />
          </div>
        </section>
      ) : null}

      {/* 3. Lịch thi đấu + đăng ký */}
      <section className="ht-paper">
        <div className="mx-auto grid w-full max-w-container-max gap-6 px-margin-mobile py-14 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:px-margin-desktop">
          <div>
            <h2 className={`${sport.className} ht-section-title ht-section-title--ink`}>Lịch thi đấu</h2>
            {e.program?.length ? (
              <ol className="ht-fixtures">
                {e.program.map((p, i) => (
                  <li key={i}>
                    <span className={`${sport.className} ht-fixtures__time`}>{p.time}</span>
                    <span className="ht-fixtures__what">{p.what}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 text-body-md text-dc-ink-2">Lịch thi đấu sẽ cập nhật sau.</p>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div className="ht-info">
              <p className="ht-label">Thời gian</p>
              <p className="ht-value">
                {weekdayOf(e.date)}, {fmtDate(e.date)}
                {time ? ` · ${time}` : ""}
                {e.endDate ? ` → ${fmtDate(e.endDate)}` : ""}
              </p>
              {e.dateNote ? <p className="mt-1 text-[13px] text-dc-ink-2">{e.dateNote}</p> : null}
              <p className="ht-label mt-4">Địa điểm</p>
              <p className="ht-value">{e.place}</p>
            </div>

            {e.rsvp ? (
              <div className="ht-info ht-info--accent">
                <p className="ht-label">Đăng ký</p>
                <p className="mt-2 text-body-md text-dc-ink">
                  {e.registerNote || "Sự kiện cần chốt số người trước. Đăng ký ở kênh của ban tổ chức."}
                </p>
                {e.deadline ? (
                  <p className="mt-2 text-[13.5px] font-medium text-[#1160b8]">
                    Hạn chót: {fmtDeadline(e.deadline)} · {relativeDay(e.deadline)}
                  </p>
                ) : null}
              </div>
            ) : null}

            {related.length ? (
              <div className="ht-info">
                <p className="ht-label">Bài liên quan</p>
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
        </div>
      </section>

      {/* 4. Album */}
      <section className="ht-field ht-field--light">
        <div className="mx-auto w-full max-w-container-max px-margin-mobile py-14 md:px-margin-desktop">
          <h2 className={`${sport.className} ht-section-title ht-section-title--ink`}>Khoảnh khắc</h2>
          {album.length === 0 ? (
            <div className="ht-info mx-auto mt-6 max-w-xl text-center">
              <p className="font-dc-display text-[16px] font-bold text-dc-ink">Chưa có ảnh cho sự kiện này</p>
              <p className="mt-1 text-body-md text-dc-ink-2">Ảnh các trận đấu và đêm văn nghệ sẽ hiện ở đây và trong tab Moments.</p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {album.map((m) => (
                <div key={m.id} className="ht-frame">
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
