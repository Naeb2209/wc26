import { memberName } from "@/lib/dc42";
import ListModal from "./ListModal";
import RankList, { MORE_BUTTON } from "./RankList";

/* "TOP MVP" — ai được vote hay nhất trận nhiều lần nhất trong năm, cùng khuôn với Vua farm gà.
   Chỉ tính buổi đã đóng vote; buổi đang mở nằm ở MvpBanner đầu trang, không lộ ai đang dẫn. */

const PODIUM = 5;

const metaOf = (r) => [`${r.votes} phiếu`, r.played ? `đá ${r.played} buổi` : null].filter(Boolean).join(" · ");

export default function MvpBoard({ data, year }) {
  const [top, ...rest] = data.rows.slice(0, PODIUM);
  const more = data.rows.length > PODIUM;

  return (
    <div className="overflow-hidden rounded-2xl border border-dc-gold/40 bg-dc-gold-soft">
      <div className="px-5 pt-4">
        <p className="flex items-center gap-1.5 font-dc-display text-[11px] font-bold uppercase tracking-[0.18em] text-dc-gold">
          <span aria-hidden="true" className="material-symbols-outlined text-[17px]">trophy</span>
          Top MVP {year}
        </p>
        <p className="mt-0.5 text-[13px] text-dc-ink-2">
          Được anh em vote hay nhất trận nhiều lần nhất. Bằng nhau thì ai nhiều phiếu hơn đứng trên.
        </p>
        <p className="mt-2 font-dc-display text-[10px] font-bold uppercase tracking-[0.14em] text-dc-ink-2 tabular-nums">
          {top ? `${data.sessions} buổi · ${data.votes} phiếu` : "Chưa buổi nào chốt vote"}
        </p>
      </div>

      {top ? (
        <div className="mt-3 flex items-center justify-between gap-4 bg-dc-gold px-5 py-3 text-white">
          <span className="min-w-0">
            <span className="block truncate font-dc-display text-[22px] font-bold leading-tight">{memberName(top.id)}</span>
            <span className="text-[12px] text-white/75 tabular-nums">{metaOf(top)}</span>
          </span>
          <span className="shrink-0 text-right font-dc-display text-[30px] font-bold leading-none tabular-nums">
            {top.times}
            <span className="ml-1 text-[12px] font-bold uppercase tracking-[0.12em] text-white/75">lần</span>
          </span>
        </div>
      ) : null}

      {rest.length > 0 ? (
        <ul className="mt-1 flex flex-col px-5">
          {rest.map((r, i) => (
            <li
              key={r.id}
              className="grid min-h-[37px] grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-x-3 border-b border-dc-gold/20 py-2 text-[13.5px] last:border-b-0"
            >
              <span className="font-dc-display text-[11px] font-bold tabular-nums text-dc-ink-2">{i + 2}</span>
              <span className="min-w-0 truncate text-dc-ink">
                {memberName(r.id)}
                <span className="ml-2 text-[11.5px] tabular-nums text-dc-ink-2">{metaOf(r)}</span>
              </span>
              <span className="text-right font-dc-display font-bold tabular-nums text-dc-ink">{r.times}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="px-5 pb-4 pt-1">
        {more ? (
          <ListModal
            title={`Top MVP ${year}`}
            sub="Cầu thủ hay nhất trận"
            icon="trophy"
            stats={[
              [data.rows.length, "người có phiếu"],
              [data.votes, "phiếu"],
              [data.sessions, "buổi"],
            ]}
            buttonClassName={MORE_BUTTON}
            summary={
              <>
                Xem cả bảng · {data.rows.length} người
                <span aria-hidden="true" className="material-symbols-outlined text-[16px] leading-none">
                  chevron_right
                </span>
              </>
            }
          >
            <RankList
              unit="lần"
              ties={false}
              rows={data.rows.map((r) => ({
                id: r.id,
                name: memberName(r.id),
                meta: metaOf(r),
                value: r.times,
                muted: r.times === 0,
              }))}
            />
          </ListModal>
        ) : null}
      </div>
    </div>
  );
}
