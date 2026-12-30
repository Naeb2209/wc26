import Link from "next/link";
import { fmtDayMonth, memberName } from "@/lib/dc42";

/* Dải MVP trên trang Giao lưu: nhắc buổi đang mở vote và ai được chọn hay nhất trận nhiều lần nhất. */
export default function MvpBoard({ data, voting = [] }) {
  if (data.rows.length === 0 && voting.length === 0) return null;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-dc-gold/40 bg-dc-gold-soft px-5 py-4">
      <p className="flex items-center gap-1.5 font-dc-display text-[11px] font-bold uppercase tracking-[0.18em] text-dc-gold">
        <span aria-hidden="true" className="material-symbols-outlined text-[17px]">trophy</span>
        Cầu thủ hay nhất trận
      </p>

      {voting.map((v) => (
        <Link
          key={v.id}
          href={v.href}
          className="flex items-center justify-between gap-3 rounded-lg bg-dc-gold px-4 py-3 text-[14px] font-bold text-white transition-opacity hover:opacity-90"
        >
          <span>
            Đang mở vote buổi {fmtDayMonth(v.date)}
            <span className="ml-2 font-normal tabular-nums text-white/80">{v.total} phiếu</span>
          </span>
          <span aria-hidden="true" className="material-symbols-outlined text-[18px]">arrow_forward</span>
        </Link>
      ))}

      {data.rows.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {data.rows.map((r) => (
            <li key={r.id} className="rounded-lg bg-white px-3 py-1.5 text-[13.5px] text-dc-ink">
              {memberName(r.id)}
              <span className="ml-2 font-dc-display font-bold tabular-nums text-dc-gold">{r.times} lần</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
