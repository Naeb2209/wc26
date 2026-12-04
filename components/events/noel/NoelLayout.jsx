import Link from "next/link";
import { Pangolin } from "next/font/google";
import { fmtDate, fmtDeadline, fmtTime, isPastDeadline, memberName, relativeDay, weekdayOf } from "@/lib/dc42";
import { themeVars } from "@/lib/eventThemes";
import { Chip, MediaTile, StatusChip } from "@/components/hub/ui";
import EventDecor from "@/components/hub/EventDecor";
import SeasonSnow from "@/components/hub/SeasonSnow";
import AdventCalendar from "./AdventCalendar";
import XmasRounds from "./XmasRounds";

// Bố cục riêng cho Noel — kiểu "thiệp vẽ tay" theo bộ minh hoạ Christmas Dolty:
//   1. Hero nền kem, tiêu đề chữ vẽ tay, ba hình đứng trên đồi tuyết.
//   2. Vé mời mép răng cưa (thời gian, địa điểm, đếm ngày).
//   2b. Các vòng thi kiểu X-MAS Events (khi sự kiện có rounds): thẻ bằng nhau, top 3, modal cả bảng.
//   3. Lịch Advent 24 ô cửa.
//   4. Có gì ở tiệc (khi sự kiện có highlights) và/hoặc Đổi quà bí mật (khi có trò này).
//   5. Album polaroid kẹp trên dây.
const hand = Pangolin({ subsets: ["vietnamese"], weight: ["400"], display: "swap" });

export default function NoelLayout({ event: e, theme, album, related }) {
  const art = theme.art || {};
  const pick = (k) => art.strip?.find((s) => s.includes(k));
  const year = Number(String(e.date).slice(0, 4));
  const [, mm, dd] = String(e.date).slice(0, 10).split("-");
  const time = fmtTime(e.date);
  const hasGiftSwap = !!e.secretSanta || /đổi quà/i.test(`${e.summary || ""} ${e.recap || ""}`);
  const closed = isPastDeadline(e.deadline);

  return (
    <div style={themeVars(theme)} data-event-theme={theme.key} className="noel-page">
      {/* 1. Hero */}
      <header className="ev-hero noel-hero">
        <EventDecor decor={theme.decor} />
        <SeasonSnow season="noel" className="season-snow noel-hero__snow" />
        <div className="relative z-10 mx-auto w-full max-w-container-max px-margin-mobile pt-24 text-center md:px-margin-desktop md:pt-28">
          <p className="flex items-center justify-center gap-2 font-dc-display text-[11px] font-bold uppercase tracking-[0.22em] text-[color:var(--ev-hero-ink-2)]">
            <span className="material-symbols-outlined text-[16px]">{theme.icon}</span>
            <Link href="/su-kien" className="transition-opacity hover:opacity-70">
              Sự kiện DC
            </Link>
            <span aria-hidden="true">·</span>
            <span>{e.type}</span>
          </p>
          <p className={`${hand.className} noel-hero__hand`}>Giáng sinh an lành!</p>
          <h1 className="noel-hero__title">{e.name}</h1>
          {e.summary ? <p className="mx-auto mt-3 max-w-[56ch] text-body-lg text-[color:var(--ev-hero-ink-2)]">{e.summary}</p> : null}
        </div>

        {/* Ba hình đứng trên đồi tuyết, hình giữa to nhất */}
        <div className="noel-hero__scene" aria-hidden="true">
          {pick("buddies") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pick("buddies")} alt="" className="noel-hero__art noel-hero__art--side" />
          ) : null}
          {art.hero ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={art.hero} alt="" className="noel-hero__art noel-hero__art--main" />
          ) : null}
          {pick("sparklers") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pick("sparklers")} alt="" className="noel-hero__art noel-hero__art--side" />
          ) : null}
        </div>
      </header>

      {/* 2. Vé mời */}
      <section className="noel-paper">
        <div className="mx-auto w-full max-w-container-max px-margin-mobile py-14 md:px-margin-desktop">
          <div className="noel-ticket">
            <div className="noel-ticket__stub">
              <span className="noel-ticket__admit">Vé mời</span>
              <span className={`${hand.className} noel-ticket__date`}>
                {dd}.{mm}
              </span>
              <span className="noel-ticket__year">{year}</span>
            </div>
            <div className="noel-ticket__body">
              <div className="flex flex-wrap items-center gap-2">
                <StatusChip status={e.status} />
                {e.status === "upcoming" ? <Chip tone="gold">{relativeDay(e.date)}</Chip> : null}
              </div>
              <dl className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <dt className="noel-label">Thời gian</dt>
                  <dd className="noel-value">
                    {weekdayOf(e.date)}, {fmtDate(e.date)}
                    {time ? ` · ${time}` : ""}
                  </dd>
                  {e.dateNote ? <dd className="noel-sub">{e.dateNote}</dd> : null}
                </div>
                <div>
                  <dt className="noel-label">Địa điểm</dt>
                  <dd className="noel-value">{e.place}</dd>
                  {e.placeNote ? <dd className="noel-sub">{e.placeNote}</dd> : null}
                </div>
              </dl>
              {e.recap ? (
                <div className="mt-5 border-t border-dashed border-[#ecd9c6] pt-4">
                  <p className="noel-label">Nhìn lại</p>
                  <p className="mt-1 text-body-md text-dc-ink">{e.recap}</p>
                </div>
              ) : null}
            </div>
          </div>

          {e.program?.length || (e.status === "upcoming" && e.rsvp) || related.length ? (
            // Chỉ một thẻ thì cho trải hết hàng, khỏi để trống nửa bên phải.
            <div
              className={`mt-8 grid gap-4 ${
                [e.program?.length, e.status === "upcoming" && e.rsvp, related.length].filter(Boolean).length > 1
                  ? "md:grid-cols-2"
                  : ""
              }`}
            >
              {e.program?.length ? (
                <div className="noel-card">
                  <h2 className={`${hand.className} noel-card__title`}>Chương trình</h2>
                  <ol className="mt-2">
                    {e.program.map((p, i) => (
                      <li key={i} className="noel-program__row">
                        <span className="noel-program__time">{p.time}</span>
                        <span>{p.what}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}
              {e.status === "upcoming" && e.rsvp ? (
                <div className="noel-card">
                  <h2 className={`${hand.className} noel-card__title`}>Đăng ký</h2>
                  <p className="mt-2 text-body-md text-dc-ink">
                    {e.registerNote || "Sự kiện cần chốt số người trước. Đăng ký ở kênh của ban tổ chức."}
                  </p>
                  {e.deadline ? (
                    <p className="mt-2 text-[13.5px] font-medium text-[#8f0a20]">
                      Hạn chót: {fmtDeadline(e.deadline)}
                      {closed ? " · đã khoá đăng ký" : ` · ${relativeDay(e.deadline)}`}
                    </p>
                  ) : null}
                  {e.registerUrl && !closed ? (
                    <a href={e.registerUrl} target="_blank" rel="noopener noreferrer" className="noel-register-btn">
                      <span className="material-symbols-outlined text-[18px]">edit_note</span>
                      Đăng ký tham gia
                    </a>
                  ) : null}
                </div>
              ) : null}
              {related.length ? (
                <div className="noel-card">
                  <h2 className={`${hand.className} noel-card__title`}>Bài liên quan</h2>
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
        </div>
      </section>

      {/* 2b. Chuỗi vòng thi (X-MAS Events) — chỉ khi sự kiện có rounds */}
      <XmasRounds event={e} hand={hand.className} />

      {/* 3. Lịch Advent */}
      <section className="noel-advent-section">
        <div className="mx-auto w-full max-w-container-max px-margin-mobile py-16 md:px-margin-desktop">
          <div className="flex items-end justify-center gap-4 text-center">
            {pick("cookies") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pick("cookies")} alt="" aria-hidden="true" className="noel-advent-section__art" loading="lazy" />
            ) : null}
            <div>
              <h2 className={`${hand.className} noel-section-title`}>Lịch Advent</h2>
              <p className="noel-advent-section__sub">24 ô cửa, mỗi ngày một việc nhỏ cho mùa Noel.</p>
            </div>
          </div>
          <div className="mt-8">
            <AdventCalendar year={year} />
          </div>
        </div>
      </section>

      {/* 4a. Có gì ở tiệc — mỗi hoạt động một món quà gói sẵn */}
      {e.highlights?.length ? (
        <section className="noel-paper">
          <div className="mx-auto w-full max-w-container-max px-margin-mobile py-14 md:px-margin-desktop">
            <div className="flex items-end justify-center gap-4 text-center">
              <h2 className={`${hand.className} noel-section-title`}>Có gì ở tiệc?</h2>
              {pick("presents") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={pick("presents")} alt="" aria-hidden="true" className="noel-fun__art" loading="lazy" />
              ) : null}
            </div>
            <ul className="noel-fun">
              {e.highlights.map((h, i) => (
                <li key={h.title} className="noel-fun__item" style={{ "--tilt": `${[-2, 1.5, -1, 2][i % 4]}deg` }}>
                  <span className="noel-fun__ribbon" aria-hidden="true" />
                  <span className="material-symbols-outlined noel-fun__icon" aria-hidden="true">
                    {h.icon || "celebration"}
                  </span>
                  <p className={`${hand.className} noel-fun__title`}>{h.title}</p>
                  {h.note ? <p className="noel-fun__note">{h.note}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* 4b. Đổi quà bí mật */}
      {hasGiftSwap ? (
        <section className="noel-paper">
          <div className="mx-auto grid w-full max-w-container-max items-center gap-8 px-margin-mobile py-14 md:grid-cols-[auto_1fr] md:px-margin-desktop">
            {pick("presents") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pick("presents")} alt="" aria-hidden="true" className="noel-gift__art" loading="lazy" />
            ) : null}
            <div>
              <h2 className={`${hand.className} noel-section-title noel-section-title--left`}>Đổi quà bí mật</h2>
              <ol className="noel-steps">
                <li>
                  <b>Bốc thăm</b> tên người mình sẽ tặng quà — giữ kín, đừng để lộ.
                </li>
                <li>
                  <b>Chuẩn bị quà</b> trong mức giá ban tổ chức thông báo, gói thật xinh, ghi tên người nhận.
                </li>
                <li>
                  <b>Đêm Noel</b> mở quà cùng nhau — đoán xem ai là "ông già Noel" của mình.
                </li>
              </ol>
            </div>
          </div>
        </section>
      ) : null}

      {/* 5. Album polaroid */}
      <section className="noel-album-section">
        <div className="mx-auto w-full max-w-container-max px-margin-mobile py-14 md:px-margin-desktop">
          <h2 className={`${hand.className} noel-section-title`}>Khoảnh khắc Noel</h2>

          {album.length === 0 ? (
            <div className="noel-card mx-auto mt-8 flex max-w-xl flex-col items-center gap-2 text-center">
              {art.empty ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={art.empty} alt="" aria-hidden="true" className="h-auto w-[150px]" loading="lazy" />
              ) : null}
              <p className="font-dc-display text-[16px] font-bold text-dc-ink">Chưa có ảnh cho sự kiện này</p>
              <p className="text-body-md text-dc-ink-2">Sau đêm Noel, ảnh anh em góp sẽ hiện ở đây và trong tab Moments.</p>
            </div>
          ) : (
            <div className="noel-line">
              <svg className="noel-line__rope" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 6 Q600 46 1200 6" stroke="#3a2424" strokeWidth="1.6" fill="none" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="noel-line__photos">
                {album.map((m) => (
                  <div key={m.id} className="noel-polaroid">
                    <span className="noel-polaroid__pin" aria-hidden="true" />
                    <MediaTile item={m} />
                    {/* Chú thích viết tay trên dải trắng dưới ảnh, như polaroid thật. */}
                    <p className={`${hand.className} noel-polaroid__caption`}>{m.caption || " "}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {art.credit ? <p className="mt-8 text-center text-[12px] text-dc-ink-2">{art.credit}</p> : null}
        </div>
      </section>
    </div>
  );
}
