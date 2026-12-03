import Link from "next/link";
import { Dancing_Script } from "next/font/google";
import { fmtDate, fmtDeadline, fmtTime, memberName, relativeDay, weekdayOf } from "@/lib/dc42";
import { canChi, lunarDayLabel, lunarMonthLabel, solarToLunar, tetMidnight, tetYearOf } from "@/lib/amLich";
import { themeVars } from "@/lib/eventThemes";
import { Chip, MediaTile, StatusChip } from "@/components/hub/ui";
import EventDecor from "@/components/hub/EventDecor";
import TetCountdown from "./TetCountdown";
import LixiPicker from "./LixiPicker";

// Bố cục riêng cho Tết (không dùng khuôn chung của trang sự kiện):
//   1. Hero căn giữa, khung viền vàng, chữ thư pháp "Xuân <can chi>", linh vật con dê.
//   2. Câu đối hai bên (thời gian | địa điểm) + tờ lịch xé ở giữa: ngày âm, đếm ngược giao thừa.
//   3. Bốc lì xì: lật bao nhận lời chúc.
//   4. Album khung vàng như tranh treo ngày Tết.
const brush = Dancing_Script({ subsets: ["vietnamese"], weight: ["700"], display: "swap" });

function Scroll({ label, lines }) {
  return (
    <div className="tet-scroll">
      <span className="tet-scroll__rod" aria-hidden="true" />
      <div className="tet-scroll__paper">
        <p className="tet-scroll__label">{label}</p>
        {lines.filter(Boolean).map((l, i) => (
          <p key={i} className={i === 0 ? "tet-scroll__main" : "tet-scroll__sub"}>
            {l}
          </p>
        ))}
      </div>
      <span className="tet-scroll__rod" aria-hidden="true" />
    </div>
  );
}

export default function TetLayout({ event: e, theme, album, related }) {
  const [y, m, d] = String(e.date).slice(0, 10).split("-").map(Number);
  const lunar = solarToLunar(d, m, y);
  // Sự kiện cuối năm âm (tất niên tháng Chạp) vẫn hướng về Tết sắp tới.
  const tetYear = tetYearOf(e.date);
  const xuan = canChi(tetYear);
  const art = theme.art || {};
  const time = fmtTime(e.date);

  return (
    <div style={themeVars(theme)} data-event-theme={theme.key}>
      {/* 1. Hero */}
      <header className="ev-hero ev-hero--dark tet-hero">
        <EventDecor decor={theme.decor} art={art} variant="center" />
        <div className="tet-hero__frame" aria-hidden="true" />

        <div className="relative z-10 mx-auto w-full max-w-container-max px-margin-mobile pb-48 pt-16 text-center md:px-margin-desktop md:pb-24 md:pt-20">
          <p className="flex items-center justify-center gap-2 font-dc-display text-[11px] font-bold uppercase tracking-[0.22em] text-[color:var(--ev-hero-ink-2)]">
            <span className="material-symbols-outlined text-[16px]">{theme.icon}</span>
            <Link href="/su-kien" className="transition-opacity hover:opacity-70">
              Sự kiện DC
            </Link>
            <span aria-hidden="true">·</span>
            <span>{e.type}</span>
          </p>

          {/* Linh vật (nếu có) theo đúng con giáp của năm — xem art.mascots trong eventThemes. Tên năm là chữ lớn nhất. */}
          <p className={`${brush.className} tet-hero__brush`}>Xuân {xuan}</p>
          <h1 className="tet-hero__title">{e.name}</h1>
          {e.summary ? <p className="mx-auto mt-3 max-w-[56ch] text-body-lg text-[color:var(--ev-hero-ink-2)]">{e.summary}</p> : null}

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <StatusChip status={e.status} />
            {e.status === "upcoming" ? <Chip tone="gold">{relativeDay(e.date)}</Chip> : null}
          </div>
        </div>

        {art.hero ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art.hero} alt="" aria-hidden="true" className="tet-hero__mascot" />
            <span className={`${brush.className} tet-hero__bubble`} aria-hidden="true">
              Chúc mừng năm mới!
            </span>
          </>
        ) : null}
        {art.heroLeft ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={art.heroLeft} alt="" aria-hidden="true" className="tet-hero__mascot tet-hero__mascot--left" />
        ) : null}
      </header>

      {/* 2. Câu đối + tờ lịch */}
      <section className="tet-paper">
        <div className="mx-auto grid w-full max-w-container-max items-center gap-8 px-margin-mobile py-14 md:grid-cols-[1fr_auto_1fr] md:px-margin-desktop md:py-16">
          <Scroll
            label="Thời gian"
            lines={[`${weekdayOf(e.date)}, ${fmtDate(e.date)}`, time ? `Lúc ${time}` : null, e.dateNote]}
          />

          <div className="tet-cal">
            <span className="tet-cal__rings" aria-hidden="true" />
            <p className="tet-cal__head">
              Tháng {m} · {y}
            </p>
            <p className="tet-cal__day">{d}</p>
            <p className="tet-cal__weekday">{weekdayOf(e.date)}</p>
            <p className="tet-cal__lunar">
              {lunarDayLabel(lunar.day)} {lunarMonthLabel(lunar.month, lunar.leap)}
              <span>năm {canChi(lunar.year)}</span>
            </p>
            <TetCountdown target={tetMidnight(tetYear)} yearLabel={xuan} />
          </div>

          <Scroll label="Địa điểm" lines={[e.place, e.type]} />
        </div>

        {e.program?.length || (e.status === "upcoming" && e.rsvp) || related.length ? (
          <div className="mx-auto grid w-full max-w-container-max gap-4 px-margin-mobile pb-14 md:grid-cols-2 md:px-margin-desktop">
            {e.program?.length ? (
              <div className="tet-card">
                <h2 className="tet-card__title">Lịch trình</h2>
                <ol className="mt-3 flex flex-col">
                  {e.program.map((p, i) => (
                    <li key={i} className="tet-program__row">
                      <span className="tet-program__time">{p.time}</span>
                      <span>{p.what}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}

            {e.status === "upcoming" && e.rsvp ? (
              <div className="tet-card">
                <h2 className="tet-card__title">Đăng ký</h2>
                <p className="mt-2 text-body-md text-dc-ink">
                  {e.registerNote || "Sự kiện cần chốt số người trước. Đăng ký ở kênh của ban tổ chức."}
                </p>
                {e.deadline ? (
                  <p className="mt-2 text-[13.5px] font-medium text-[color:var(--ev-accent-deep)]">
                    Hạn chót: {fmtDeadline(e.deadline)} · {relativeDay(e.deadline)}
                  </p>
                ) : null}
              </div>
            ) : null}

            {related.length ? (
              <div className="tet-card">
                <h2 className="tet-card__title">Bài liên quan</h2>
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

      {/* 3. Bốc lì xì */}
      <section className="tet-lixi-section">
        {art.lixiLeft ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={art.lixiLeft} alt="" aria-hidden="true" className="tet-lixi-section__deco tet-lixi-section__deco--left" loading="lazy" />
        ) : null}
        {art.lixiRight ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={art.lixiRight} alt="" aria-hidden="true" className="tet-lixi-section__deco tet-lixi-section__deco--right" loading="lazy" />
        ) : null}
        <div className="relative z-10 mx-auto w-full max-w-container-max px-margin-mobile py-16 text-center md:px-margin-desktop">
          <h2 className={`${brush.className} tet-section-brush`}>Bốc lì xì đầu năm</h2>
          <p className="mx-auto mb-8 mt-2 max-w-[48ch] text-body-md text-[#f3d48b]">
            Bấm một bao để nhận lời chúc cho năm {xuan}.
          </p>
          <LixiPicker />
        </div>
      </section>

      {/* 4. Album */}
      <section className="tet-paper tet-paper--album">
        <div className="mx-auto w-full max-w-container-max px-margin-mobile py-14 md:px-margin-desktop">
          <h2 className={`${brush.className} tet-section-brush tet-section-brush--ink`}>Khoảnh khắc ngày Tết</h2>

          {album.length === 0 ? (
            <div className="tet-card mx-auto mt-8 flex max-w-xl flex-col items-center gap-2 text-center">
              {art.empty ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={art.empty} alt="" aria-hidden="true" className="h-auto w-[150px]" loading="lazy" />
              ) : null}
              <p className="font-dc-display text-[16px] font-bold text-dc-ink">Chưa có ảnh cho sự kiện này</p>
              <p className="text-body-md text-dc-ink-2">Sau buổi gặp mặt, ảnh anh em góp sẽ hiện ở đây và trong tab Moments.</p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
              {album.map((mItem) => (
                <div key={mItem.id} className="tet-frame">
                  <MediaTile item={mItem} />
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
