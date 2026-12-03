/* Danh sách xếp hạng trong modal "xem cả bảng": người ghi bàn một buổi, Vua farm gà, Giữ chuỗi.

   Mỗi dòng: huy hiệu hạng (ba hạng đầu ăn màu huy chương), tên + một dòng phụ, thanh so với
   người dẫn đầu, con số bên phải. Thanh giúp liếc ra khoảng cách ngay, khỏi phải trừ nhẩm.

   rows: [{ id, name, meta?, value, unit?, dotClass?, icon?, muted? }]
   - dotClass: chấm màu đội trước tên (người ghi bàn).
   - icon: node đứng trước con số (lửa của Giữ chuỗi).
   - muted: dòng xám (đứt chuỗi).
   ties: true thì người bằng số chung một hạng; false thì đánh số liền như danh sách trên thẻ. */

const MEDAL = { 1: "bg-dc-gold text-white", 2: "bg-dc-silver text-white", 3: "bg-dc-bronze text-white" };

// Nút "Xem cả bảng" dưới top 5 của Vua farm gà và Giữ chuỗi. Để ở đây (file không "use client")
// cho server component đọc được chuỗi.
export const MORE_BUTTON =
  "flex w-full items-center justify-center gap-1 rounded-lg border border-dc-gold/40 bg-white/60 px-3 py-2 font-dc-display text-[11px] font-bold uppercase tracking-[0.14em] text-dc-gold transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dc-gold";

export default function RankList({ rows, unit = "", ties = true }) {
  const max = Math.max(1, ...rows.map((r) => r.value || 0));

  return (
    <ol className="flex flex-col gap-0.5">
      {rows.map((r, i) => {
        const rank = ties ? rows.findIndex((x) => x.value === r.value) + 1 : i + 1;
        const lead = rank === 1 && !r.muted;
        const pct = Math.round(((r.value || 0) / max) * 100);
        return (
          <li
            key={r.id}
            style={{ animationDelay: `${Math.min(i, 12) * 28}ms` }}
            className={`lm-row grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-x-3 rounded-2xl px-3 py-2.5 ${
              lead ? "bg-dc-gold-soft" : "hover:bg-dc-paper"
            }`}
          >
            <span
              className={`grid h-7 w-7 place-items-center rounded-full font-dc-display text-[12px] font-bold tabular-nums ${
                MEDAL[rank] && !r.muted ? MEDAL[rank] : "text-dc-ink-2"
              }`}
            >
              {rank}
            </span>

            <span className="min-w-0">
              <span className="flex min-w-0 items-center gap-2">
                {r.dotClass ? <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${r.dotClass}`} /> : null}
                <span
                  className={`truncate text-[14px] ${lead ? "font-bold" : "font-semibold"} ${
                    r.muted ? "text-dc-ink-2" : "text-dc-ink"
                  }`}
                >
                  {r.name}
                </span>
              </span>
              {r.meta ? <span className="block truncate text-[11.5px] text-dc-ink-2">{r.meta}</span> : null}
              <span aria-hidden="true" className="mt-1.5 block h-1 overflow-hidden rounded-full bg-dc-line/70">
                <span
                  style={{ width: `${pct}%`, animationDelay: `${120 + Math.min(i, 12) * 28}ms` }}
                  className={`lm-bar block h-full rounded-full ${
                    r.muted ? "bg-dc-ink-2/30" : lead ? "bg-dc-gold" : "bg-dc-gold/45"
                  }`}
                />
              </span>
            </span>

            <span className="flex items-center gap-1.5">
              {r.icon || null}
              <span
                className={`font-dc-display text-[19px] font-bold leading-none tabular-nums ${
                  r.muted ? "text-dc-ink-2" : lead ? "text-dc-gold-deep" : "text-dc-ink"
                }`}
              >
                {r.value}
              </span>
              {r.unit || unit ? (
                <span className="w-7 font-dc-display text-[9.5px] font-bold uppercase tracking-[0.1em] text-dc-ink-2">
                  {r.unit || unit}
                </span>
              ) : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
