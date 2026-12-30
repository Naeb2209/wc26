"use client";

import { useEffect, useState } from "react";
import { fmtDate, fmtTime, memberName } from "@/lib/dc42";
import { useAuth } from "./AuthProvider";

/* Vote cầu thủ hay nhất trận, nằm dưới kết quả ở trang buổi. Đang mở thì chỉ hiện tổng số phiếu,
   đóng rồi mới lộ kết quả. Luật vote (một phiếu, không tự vote) do server giữ — xem lib/mvp.js. */

const label = "font-dc-display text-[11px] font-bold uppercase tracking-[0.18em]";
const chip =
  "inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13px] transition-colors disabled:cursor-not-allowed";

export default function MvpVote({ sessionId, teams, initial, untilText }) {
  const { user, ready, openAuth } = useAuth();
  const [state, setState] = useState(initial);
  const [self, setSelf] = useState(null);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");

  // Trang dựng ở server không biết ai đang xem -> hỏi lại khi đã rõ đăng nhập.
  useEffect(() => {
    if (!ready) return;
    let alive = true;
    setSelf(null);
    setError("");
    fetch(`/api/mvp?sessionId=${encodeURIComponent(sessionId)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => alive && d.ok && setState(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [ready, user?.username, sessionId]);

  async function vote(pick) {
    if (!user) return openAuth("login", "Đăng nhập (hoặc đăng ký nếu là lần đầu) để vote.");
    if (user.needsPassword) return openAuth("password", "Đặt mật khẩu riêng trước, xong là vote được ngay.");
    setBusy(pick);
    setError("");
    try {
      const res = await fetch("/api/mvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, pick, self }),
      });
      const data = await res.json();
      if (data.ok) setState(data);
      else if (res.status === 401) openAuth("login", "Phiên đăng nhập đã hết — đăng nhập lại nhé.");
      else setError(data.error || "Không lưu được phiếu.");
    } catch {
      setError("Mất kết nối, thử lại giúp mình.");
    } finally {
      setBusy(null);
    }
  }

  if (!state.open) {
    if (!state.winners?.length) return null;
    const top = state.rows[0].votes;
    return (
      <div className="mt-7 overflow-hidden rounded-2xl border border-dc-gold/40 bg-dc-gold-soft">
        <div className="flex items-center justify-between gap-4 bg-dc-gold px-5 py-4 text-white">
          <div className="min-w-0">
            <p className={`${label} flex items-center gap-1.5 text-white/80`}>
              <span aria-hidden="true" className="material-symbols-outlined text-[17px]">trophy</span>
              {state.winners.length > 1 ? "Đồng cầu thủ hay nhất trận" : "Cầu thủ hay nhất trận"}
            </p>
            <p className="mt-1 font-dc-display text-[22px] font-bold leading-tight">
              {state.winners.map(memberName).join(" · ")}
            </p>
          </div>
          <p className="shrink-0 font-dc-display text-[22px] font-bold tabular-nums">
            {top}/{state.total} <span className="text-[12px] uppercase tracking-[0.12em] text-white/80">phiếu</span>
          </p>
        </div>
        {state.rows.length > state.winners.length ? (
          <p className="px-5 py-3 text-[13px] text-dc-ink-2">
            {state.rows
              .slice(state.winners.length)
              .map((r) => `${memberName(r.id)} ${r.votes}`)
              .join(" · ")}
          </p>
        ) : null}
      </div>
    );
  }

  const asking = !!user && state.askWho && !self;
  const me = state.me || (self !== "none" ? self : null);

  // Cùng một lưới tên cho hai việc: nhận mình là ai, rồi chọn người hay nhất.
  const grid = (onPick, picking) =>
    teams.map((t) => (
      <div key={t.id} className="mt-3">
        <p className="pb-1.5 font-dc-display text-[9.5px] font-bold uppercase tracking-[0.16em] text-dc-ink-2">{t.name}</p>
        <div className="flex flex-wrap gap-1.5">
          {t.lineup.map((p) => {
            const mine = picking && state.mine === p.id;
            const isMe = picking && me === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={!!busy || isMe}
                aria-pressed={picking ? mine : undefined}
                onClick={() => onPick(p.id)}
                className={`${chip} ${
                  mine
                    ? "border-dc-gold bg-dc-gold font-bold text-white"
                    : isMe
                      ? "border-dashed border-dc-line text-dc-ink-2"
                      : "border-dc-line bg-white text-dc-ink hover:border-dc-gold"
                }`}
              >
                {memberName(p.id)}
                {isMe ? <span className="text-[11px]">(bạn)</span> : null}
                {picking && p.goals ? <span className={`text-[11.5px] tabular-nums ${mine ? "text-white/80" : "text-dc-ink-2"}`}>{p.goals} bàn</span> : null}
                {mine ? <span aria-hidden="true" className="material-symbols-outlined text-[15px]">check</span> : null}
              </button>
            );
          })}
        </div>
      </div>
    ));

  return (
    <div className="mt-7 rounded-2xl border border-dc-gold/40 bg-dc-gold-soft p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className={`${label} flex items-center gap-1.5 text-dc-gold`}>
          <span aria-hidden="true" className="material-symbols-outlined text-[17px]">how_to_vote</span>
          Vote cầu thủ hay nhất trận
        </h2>
        <p className="text-[12.5px] tabular-nums text-dc-ink-2">
          {state.total} phiếu · đóng lúc {fmtTime(untilText)}, {fmtDate(untilText)}
        </p>
      </div>

      {asking ? (
        <>
          <p className="mt-2 text-[13.5px] text-dc-ink">
            <b>Bạn là ai trong đội hình?</b> Chỉ cần chọn một lần, chọn rồi không đổi được.
          </p>
          {grid(setSelf, false)}
          <button
            type="button"
            onClick={() => setSelf("none")}
            className={`${chip} mt-3 border-dc-line bg-white text-dc-ink hover:border-dc-gold`}
          >
            Tôi không đá buổi này
          </button>
        </>
      ) : (
        <>
          <p className="mt-2 text-[13.5px] text-dc-ink-2">
            {state.mine
              ? `Bạn đã vote cho ${memberName(state.mine)}. Bấm tên khác để đổi.`
              : "Bấm tên để vote. Mỗi người một phiếu, không vote cho bản thân. Kết quả hiện khi đóng vote."}
          </p>
          {self && state.askWho ? (
            <p className="mt-1 text-[13px] text-dc-ink-2">
              {self === "none" ? "Bạn không đá buổi này." : `Bạn là ${memberName(self)}.`}{" "}
              <button type="button" onClick={() => setSelf(null)} className="underline underline-offset-2 hover:text-dc-ink">
                Chọn lại
              </button>
            </p>
          ) : null}
          {grid(vote, true)}
        </>
      )}
      {error ? (
        <p role="alert" className="mt-3 text-[13px] text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
