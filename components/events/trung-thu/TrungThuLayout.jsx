import Link from "next/link";
import { Lobster } from "next/font/google";
import { fmtDate, fmtDeadline, fmtTime, memberName, relativeDay, weekdayOf } from "@/lib/dc42";
import { canChi, lunarDayLabel, lunarMonthLabel, solarToLunar } from "@/lib/amLich";
import { themeVars } from "@/lib/eventThemes";
import { Chip, MediaTile, StatusChip } from "@/components/hub/ui";
import MoonCountdown from "./MoonCountdown";
import LanternWish from "./LanternWish";

// Bố cục riêng cho Trung thu — "Đêm rằm":
//   1. Hero đêm trăng: cảnh giấy cắt màu tím trải nền, chữ vàng bên trái.
//   2. Ông trăng + thỏ màu nước bên cạnh thẻ thông tin: ngày âm (Rằm tháng Tám), giờ, địa điểm,
//      đếm ngược, lịch trình.
//   3. Thả đèn ước trên nền trời đêm.
//   4. Album khung tròn như mặt trăng.
const display = Lobster({ subsets: ["vietnamese"], weight: ["400"], display: "swap" });

// Sao lấp lánh rải cố định (không random để server/client khớp).
const STARS = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 37 + 7) % 100}%`,
  top: `${(i * 53 + 11) % 92}%`,
  size: 1.5 + ((i * 7) % 3),
  delay: `${(i % 9) * 0.45}s`,
}));

export default function TrungThuLayout({ event: e, theme, album, related }) {
  const art = theme.art || {};
  const [y, m, d] = String(e.date).slice(0, 10).split("-").map(Number);
  const lunar = solarToLunar(d, m, y);
  const lunarText =
    lunar.day === 15 ? `Rằm ${lunarMonthLabel(lunar.month, lunar.leap)}` : `${lunarDayLabel(lunar.day)} ${lunarMonthLabel(lunar.month, lunar.leap)}`;
  const time = fmtTime(e.date);
  const target = `${String(e.date).slice(0, 19)}+07:00`;

  return (
    <div style={themeVars(theme)} data-event-theme={theme.key}>
      {/* 1. Hero đêm trăng */}
      <header className="tt-hero">
        {art.heroBg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={art.heroBg} alt="" aria-hidden="true" className="tt-hero__bg" />
        ) : null}
        <div className="tt-hero__shade" aria-hidden="true" />
        <div className="tt-hero__stars" aria-hidden="true">
          {STARS.map((s, i) => (
            <span key={i} className="ev-star" style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }} />
          ))}
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-container-max flex-col justify-center px-margin-mobile py-16 md:px-margin-desktop md:py-24">
          <div className="max-w-xl">
            <p className="flex items-center gap-2 font-dc-display text-[11px] font-bold uppercase tracking-[0.22em] text-[#e2cfae]">
              <span className="material-symbols-outlined text-[16px]">{theme.icon}</span>
              <Link href="/su-kien" className="transition-opacity hover:opacity-70">
                Sự kiện DC
              </Link>
              <span aria-hidden="true">·</span>
              <span>{e.type}</span>
            </p>
            <p className={`${display.className} tt-hero__title`}>Đêm Rằm</p>
            <h1 className="tt-hero__name">{e.name}</h1>
            {e.summary ? <p className="mt-3 max-w-[48ch] text-body-lg text-[#efe3c8]">{e.summary}</p> : null}
            <div className="mt-6 flex flex-wrap gap-2">
              <StatusChip status={e.status} />
              {e.status === "upcoming" ? <Chip tone="gold">{relativeDay(e.date)}</Chip> : null}
            </div>
          </div>
        </div>
      </header>

      {/* 2. Trăng + thông tin */}
      <section className="tt-paper">
        <div className="mx-auto grid w-full max-w-container-max items-center gap-10 px-margin-mobile py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:px-margin-desktop md:py-20">
          {art.hero ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={art.hero} alt="" aria-hidden="true" className="tt-moon-art" />
          ) : null}

          <div className="tt-info">
            <p className={`${display.className} tt-info__lunar`}>{lunarText}</p>
            <p className="tt-info__year">năm {canChi(lunar.year)}</p>

            <dl className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="tt-label">Thời gian</dt>
                <dd className="tt-value">
                  {weekdayOf(e.date)}, {fmtDate(e.date)}
                  {time ? ` · ${time}` : ""}
                </dd>
                {e.endDate && fmtTime(e.endDate) ? <dd className="tt-sub">đến {fmtTime(e.endDate)}</dd> : null}
                {e.dateNote ? <dd className="tt-sub">{e.dateNote}</dd> : null}
              </div>
              <div>
                <dt className="tt-label">Địa điểm</dt>
                <dd className="tt-value">{e.place}</dd>
              </div>
            </dl>

            <div className="mt-6">
              <MoonCountdown target={target} />
            </div>

            {e.recap ? (
              <div className="mt-6 border-t border-dashed border-[#e7d3ae] pt-4">
                <p className="tt-label">Nhìn lại</p>
                <p className="mt-1 text-body-md text-dc-ink">{e.recap}</p>
              </div>
            ) : null}
          </div>
        </div>

        {e.program?.length || (e.status === "upcoming" && e.rsvp) || related.length ? (
          <div className="mx-auto grid w-full max-w-container-max gap-4 px-margin-mobile pb-16 md:grid-cols-2 md:px-margin-desktop">
            {e.program?.length ? (
              <div className="tt-card">
                <h2 className={`${display.className} tt-card__title`}>Lịch trình đêm hội</h2>
                <ol className="tt-timeline">
                  {e.program.map((p, i) => (
                    <li key={i}>
                      <span className="tt-timeline__time">{p.time}</span>
                      <span>{p.what}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
            {e.status === "upcoming" && e.rsvp ? (
              <div className="tt-card">
                <h2 className={`${display.className} tt-card__title`}>Đăng ký</h2>
                <p className="mt-2 text-body-md text-dc-ink">
                  {e.registerNote || "Sự kiện cần chốt số người trước. Đăng ký ở kênh của ban tổ chức."}
                </p>
                {e.deadline ? (
                  <p className="mt-2 text-[13.5px] font-medium text-[#b9761f]">
                    Hạn chót: {fmtDeadline(e.deadline)} · {relativeDay(e.deadline)}
                  </p>
                ) : null}
              </div>
            ) : null}
            {related.length ? (
              <div className="tt-card">
                <h2 className={`${display.className} tt-card__title`}>Bài liên quan</h2>
                {related.map((p) => (
                  <Link key={p.slug} href={`/bang-tin/${p.slug}`} className="mt-3 block">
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
      </section>

      {/* 3. Thả đèn ước */}
      <section className="tt-sky">
        <div className="tt-hero__stars" aria-hidden="true">
          {STARS.slice(0, 18).map((s, i) => (
            <span key={i} className="ev-star" style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }} />
          ))}
        </div>
        <div className="relative z-10 mx-auto w-full max-w-container-max px-margin-mobile py-16 text-center md:px-margin-desktop">
          <h2 className={`${display.className} tt-section-title`}>Thả đèn ước</h2>
          <p className="mx-auto mb-8 mt-2 max-w-[48ch] text-body-md text-[#e2cfae]">
            Mỗi chiếc đèn mang theo một lời chúc — bấm để thả lên trời.
          </p>
          <LanternWish />
        </div>
      </section>

      {/* 4. Album khung trăng */}
      <section className="tt-paper">
        <div className="mx-auto w-full max-w-container-max px-margin-mobile py-14 md:px-margin-desktop">
          <h2 className={`${display.className} tt-section-title tt-section-title--ink`}>Khoảnh khắc đêm trăng</h2>

          {album.length === 0 ? (
            <div className="tt-card mx-auto mt-8 flex max-w-xl flex-col items-center gap-2 text-center">
              <div className="flex items-end gap-3" aria-hidden="true">
                {(art.cakes || []).map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} src={src} alt="" className="h-auto w-[88px]" loading="lazy" />
                ))}
              </div>
              <p className="font-dc-display text-[16px] font-bold text-dc-ink">Chưa có ảnh cho sự kiện này</p>
              <p className="text-body-md text-dc-ink-2">Sau đêm hội, ảnh anh em góp sẽ hiện ở đây và trong tab Moments.</p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
              {album.map((mItem) => (
                <div key={mItem.id}>
                  <div className="tt-moonframe">
                    <MediaTile item={mItem} />
                  </div>
                  {/* Chú thích đặt dưới vòng tròn — để trong vòng thì vành tròn cắt mất hai bên. */}
                  {mItem.caption ? <p className="tt-moon-caption">{mItem.caption}</p> : null}
                </div>
              ))}
            </div>
          )}

          {art.credit ? (
            <p className="mt-8 text-center text-[12px] text-dc-ink-2">
              {art.creditHref ? (
                <a href={art.creditHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-dc-ink">
                  {art.credit}
                </a>
              ) : (
                art.credit
              )}
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
