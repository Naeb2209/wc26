import { fmtDate, fmtTime, weekdayOf } from "@/lib/dc42";
import ListModal from "@/components/hub/ListModal";

// Chuỗi vòng thi mùa Noel (X-MAS Events): mỗi vòng một "tấm thiệp" đánh số, các thẻ cao bằng
// nhau. Vòng có bảng điểm hiện top 3, cả bảng mở trong modal để thẻ không bị dài ra.

const MEDAL = { 1: "🥇", 2: "🥈", 3: "🥉" };

// BTC ghi hạng thì giữ nguyên; không ghi thì xếp theo điểm, bằng điểm thì đồng hạng (1, 1, 1, 4…).
function ranked(board) {
  if (board.some((r) => r.rank != null)) return board;
  const sorted = [...board].sort((a, b) => b.score - a.score);
  return sorted.map((r) => ({ ...r, rank: sorted.findIndex((x) => x.score === r.score) + 1 }));
}

// Bảng có điểm lẻ thì mọi dòng 2 số thập phân (16 -> "16,00"); bảng toàn số nguyên giữ nguyên.
function scoreFormat(rows) {
  const dec = rows.some((r) => !Number.isInteger(r.score));
  return (n) => (dec ? n.toFixed(2).replace(".", ",") : String(n));
}

function rankLabel(rows, r) {
  if (r.rank == null) return "—";
  return rows.filter((x) => x.rank === r.rank).length > 1 ? `${r.rank}=` : String(r.rank);
}

function Board({ round, hand }) {
  const rows = ranked(round.board);
  const fmt = scoreFormat(rows);
  const top = rows.filter((r) => r.rank != null && r.rank <= 3).slice(0, 3);
  const best = Math.max(...rows.map((r) => r.score));

  return (
    <div className="noel-round__foot">
      <ol className="noel-podium">
        {top.map((r) => (
          <li key={`${r.name}-${r.rank}`} className="noel-podium__row">
            <span className="noel-podium__medal" aria-hidden="true">
              {MEDAL[r.rank]}
            </span>
            <span className={`${hand} noel-podium__name`}>{r.name}</span>
            <span className="noel-podium__score">{fmt(r.score)}</span>
            <span className="sr-only">Hạng {rankLabel(rows, r)}</span>
          </li>
        ))}
      </ol>
      <ListModal
        title={`Round ${round.no} · ${round.name}`}
        sub="Bảng điểm vòng"
        icon={round.icon || "leaderboard"}
        stats={[
          [rows.length, "người"],
          [fmt(best), "cao nhất"],
        ]}
        buttonClassName="noel-board-btn"
        summary={
          <>
            Xem cả bảng · {rows.length} người
            <span aria-hidden="true" className="material-symbols-outlined text-[16px] leading-none">
              chevron_right
            </span>
          </>
        }
      >
        <ol>
          {rows.map((r, i) => (
            <li key={i} className={`noel-board__row${r.rank == null ? " noel-board__row--extra" : ""}`}>
              <span className="noel-board__rank">{rankLabel(rows, r)}</span>
              <span className="min-w-0">
                <span className="block truncate font-medium text-dc-ink">{r.name}</span>
                {r.note ? <span className="block text-[12px] text-dc-ink-2">{r.note}</span> : null}
              </span>
              <span className="noel-board__score">{fmt(r.score)}</span>
            </li>
          ))}
        </ol>
      </ListModal>
    </div>
  );
}

export default function XmasRounds({ event: e, hand }) {
  const rounds = e.rounds || [];
  if (!rounds.length) return null;

  return (
    <section className="noel-rounds-section">
      <div className="mx-auto w-full max-w-container-max px-margin-mobile py-14 md:px-margin-desktop">
        <div className="text-center">
          <h2 className={`${hand} noel-section-title`}>{rounds.length} vòng thi Noel</h2>
          <p className="noel-rounds__sub">Điểm từng vòng cộng dồn vào bảng tổng — vòng cuối nhân đôi.</p>
          {e.finalBoard?.length ? (
            <a href="#bang-tong" className="noel-register-btn">
              <span className="material-symbols-outlined text-[18px]">emoji_events</span>
              Bảng tổng chung cuộc
            </a>
          ) : e.finalRankUrl ? (
            <a href={e.finalRankUrl} target="_blank" rel="noopener noreferrer" className="noel-register-btn">
              <span className="material-symbols-outlined text-[18px]">emoji_events</span>
              Bảng tổng điểm cuối cùng
            </a>
          ) : null}
        </div>

        <ol className="noel-rounds">
          {rounds.map((r) => (
            <li key={r.no} className="noel-round">
              <div className="noel-round__head">
                <span className={`${hand} noel-round__no`}>{String(r.no).padStart(2, "0")}</span>
                <div className="min-w-0">
                  <p className="noel-label">Round {r.no}</p>
                  <h3 className="noel-round__name">{r.name}</h3>
                </div>
                <span className="material-symbols-outlined noel-round__icon" aria-hidden="true">
                  {r.icon || "celebration"}
                </span>
              </div>

              <div className="noel-round__chips">
                {r.participants ? <span className="noel-round__chip">{r.participants} người chơi</span> : null}
                {r.date ? (
                  <span className="noel-round__chip">
                    {weekdayOf(r.date)}, {fmtDate(r.date)}
                    {fmtTime(r.date) ? ` · ${fmtTime(r.date)}` : ""}
                  </span>
                ) : null}
                {r.multiplier ? <span className="noel-round__chip noel-round__chip--hot">Điểm ×{r.multiplier} 🔥</span> : null}
              </div>

              {r.summary ? <p className="noel-round__summary">{r.summary}</p> : null}

              {r.board?.length ? (
                <Board round={r} hand={hand} />
              ) : r.rules?.length ? (
                <div className="noel-round__foot">
                  <ul className="noel-round__rules">
                    {r.rules.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  {/* Vòng cuối không có bảng riêng: điểm đã cộng thẳng vào bảng tổng chung cuộc. */}
                  {e.finalBoard?.length ? (
                    <a href="#bang-tong" className="noel-board-btn">
                      Kết quả: xem bảng tổng chung cuộc
                      <span aria-hidden="true" className="material-symbols-outlined text-[16px] leading-none">
                        south
                      </span>
                    </a>
                  ) : null}
                </div>
              ) : (
                <div className="noel-round__foot noel-round__foot--empty">
                  <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                    scoreboard
                  </span>
                  <span>Chưa có bảng điểm vòng này</span>
                </div>
              )}
            </li>
          ))}
        </ol>

        {e.finalBoard?.length ? <FinalBoard event={e} hand={hand} /> : null}
      </div>
    </section>
  );
}

// Bảng tổng chung cuộc: bục 2–1–3 như lễ trao giải, hạng 4–10 ngay bên dưới, cả bảng trong modal.
function FinalBoard({ event: e, hand }) {
  const rows = ranked(e.finalBoard);
  const fmt = scoreFormat(rows);
  const at = (n) => rows.find((r) => r.rank === n);
  const podium = [at(2), at(1), at(3)].filter(Boolean);
  const next = rows.filter((r) => r.rank >= 4 && r.rank <= 10);

  return (
    <div id="bang-tong" className="noel-final">
      <h3 className={`${hand} noel-section-title`}>Bảng tổng chung cuộc</h3>
      <p className="noel-rounds__sub">Cộng điểm cả {e.rounds?.length || ""} vòng · {rows.length} người có điểm</p>

      <ol className="noel-final__podium">
        {podium.map((r) => (
          <li key={r.rank} className={`noel-final__step noel-final__step--${r.rank}`}>
            <span className="noel-final__medal" aria-hidden="true">
              {MEDAL[r.rank]}
            </span>
            <span className={`${hand} noel-final__name`}>{r.name}</span>
            <span className="noel-final__score">{fmt(r.score)} điểm</span>
            <span className={`${hand} noel-final__block`}>
              <span className="sr-only">Hạng </span>
              {r.rank}
            </span>
          </li>
        ))}
      </ol>

      <div className="noel-final__rest">
        <ol>
          {next.map((r) => (
            <li key={r.rank} className="noel-board__row">
              <span className="noel-board__rank">{rankLabel(rows, r)}</span>
              <span className="min-w-0 truncate font-medium text-dc-ink">{r.name}</span>
              <span className="noel-board__score">{fmt(r.score)}</span>
            </li>
          ))}
        </ol>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <ListModal
            title="Bảng tổng chung cuộc"
            sub={e.name}
            icon="emoji_events"
            stats={[
              [rows.length, "người"],
              [fmt(rows[0].score), "điểm nhất"],
            ]}
            buttonClassName="noel-board-btn"
            summary={
              <>
                Xem cả bảng · {rows.length} người
                <span aria-hidden="true" className="material-symbols-outlined text-[16px] leading-none">
                  chevron_right
                </span>
              </>
            }
          >
            <ol>
              {rows.map((r) => (
                <li key={r.rank} className="noel-board__row">
                  <span className="noel-board__rank">{rankLabel(rows, r)}</span>
                  <span className="min-w-0 truncate font-medium text-dc-ink">{r.name}</span>
                  <span className="noel-board__score">{fmt(r.score)}</span>
                </li>
              ))}
            </ol>
          </ListModal>
          {e.finalRankUrl ? (
            <a href={e.finalRankUrl} target="_blank" rel="noopener noreferrer" className="noel-board-btn">
              Nguồn: Xmas Live Rank
              <span aria-hidden="true" className="material-symbols-outlined text-[16px] leading-none">
                open_in_new
              </span>
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
