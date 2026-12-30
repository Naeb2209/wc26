import { attendanceRanking, getHub, memberName, sessionResult } from "./dc42";
import { getKv } from "./kv";
import { playerTaken } from "./auth";

/* Vote cầu thủ hay nhất trận (MVP).

   Mở khi buổi đã có kết quả, đóng sau giờ đá xong VOTE_MS (hoặc `voteUntil` khai trong override).
   Ai có tài khoản cũng vote được, mỗi NGƯỜI một phiếu, đổi được tới lúc đóng, không vote cho mình.

   Muốn chặn tự vote thì phải biết tài khoản nào là cầu thủ nào, mà đội hình hay ghi bằng tên gọi.
   Thứ tự tra: `playerOf` trong data -> lần tự nhận trước đó -> mã / tên trùng đội hình. Không ra
   thì hỏi thẳng "bạn là ai trong đội hình", nhận rồi thì khoá luôn cho các buổi sau. */

// Buổi trước ngày này đá khi chưa có vote, khỏi đọc KV.
const MVP_FROM = "2026-12-29";
const VOTE_MS = 48 * 3600 * 1000;

const VOTES = (sessionId) => `dc42:mvp:${sessionId}`; // người vote -> người được chọn
const PLAYERS = "dc42:players"; // username -> cầu thủ đã tự nhận

const memory = (globalThis.__dc42Mvp ??= new Map());

/* KV đã nối mà lỗi thì để lỗi nổi lên: ghi tạm vào bộ nhớ là mất phiếu mà người vote không biết. */
async function readHash(key) {
  const kv = getKv();
  return (kv ? await kv.hgetall(key) : memory.get(key)) || {};
}
async function writeField(key, field, value) {
  const kv = getKv();
  if (kv) await kv.hset(key, { [field]: value });
  else memory.set(key, { ...(memory.get(key) || {}), [field]: value });
}
async function dropField(key, field) {
  const kv = getKv();
  if (kv) return void (await kv.hdel(key, field));
  const { [field]: _, ...rest } = memory.get(key) || {};
  memory.set(key, rest);
}

/** Buổi có vote không, và đóng lúc nào (mili giây). Không có thì null. */
export function mvpWindow(session) {
  if (session?.sport !== "football" || session.cancelled || session.date < MVP_FROM || !sessionResult(session)) return null;
  const fixed = session.voteUntil ? Date.parse(`${session.voteUntil}+07:00`) : NaN;
  const until = Number.isNaN(fixed) ? Date.parse(`${session.endsAt}+07:00`) + VOTE_MS : fixed;
  return { until, open: Date.now() < until };
}

export const rosterIds = (session) => [...new Set((session.teams || []).flatMap((t) => t.members || []))];

const plain = (s) =>
  String(s || "")
    .trim()
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Cầu thủ ứng với tài khoản. `known: false` = chưa biết, phải hỏi. */
async function playerOf(session, who) {
  const ids = rosterIds(session);
  const linked = getHub().playerOf?.[who.username] || (await readHash(PLAYERS))[who.username];
  if (linked) return { known: true, id: ids.includes(linked) ? linked : null };
  if (ids.includes(who.member.id)) return { known: true, id: who.member.id };
  const same = ids.filter((id) => plain(memberName(id)) === plain(who.member.name));
  return same.length === 1 ? { known: true, id: same[0] } : { known: false, id: null };
}

const guestKey = (who) => `u:${who.username}`;

/** Đếm phiếu; phiếu cho người không còn trong đội hình (sửa đội sau khi vote) thì bỏ. */
function tally(session, votes) {
  const ids = new Set(rosterIds(session));
  const count = new Map();
  for (const id of Object.values(votes)) if (ids.has(id)) count.set(id, (count.get(id) || 0) + 1);
  const rows = [...count.entries()]
    .map(([id, n]) => ({ id, votes: n }))
    .sort((a, b) => b.votes - a.votes || memberName(a.id).localeCompare(memberName(b.id)));
  return {
    total: rows.reduce((n, r) => n + r.votes, 0),
    rows,
    winners: rows.filter((r) => r.votes === rows[0].votes).map((r) => r.id),
  };
}

/** Trạng thái vote để hiện. Đang mở thì chỉ có tổng số phiếu, không lộ ai đang dẫn. */
export async function mvpState(session, who = null) {
  const win = mvpWindow(session);
  if (!win) return null;
  const votes = await readHash(VOTES(session.id));
  const { total, rows, winners } = tally(session, votes);
  if (!win.open) return { ...win, total, rows, winners };
  const base = { ...win, total };
  if (!who) return base;
  const player = await playerOf(session, who);
  const mine = (player.id && votes[player.id]) || votes[guestKey(who)] || null;
  // Đã vote mà chưa tự nhận ai = lần trước đã trả lời "không đá buổi này" -> khỏi hỏi lại.
  return { ...base, me: player.id, askWho: !player.known && !mine, mine };
}

/** Như mvpState nhưng KV lỗi thì trả null, để trang vẫn dựng được. */
export async function mvpSummary(session) {
  try {
    return await mvpState(session);
  } catch (e) {
    console.error("[dc42-mvp] Đọc phiếu lỗi:", e.message);
    return null;
  }
}

/** Ghi phiếu. `self`: câu trả lời "bạn là ai" — mã cầu thủ, hoặc "none" = không đá buổi này. */
export async function castVote(session, who, pick, self) {
  const fail = (status, error) => ({ ok: false, status, error });
  const win = mvpWindow(session);
  if (!win) return fail(409, "Buổi này chưa có kết quả để vote");
  if (!win.open) return fail(409, "Đã hết giờ vote buổi này");

  const ids = rosterIds(session);
  if (!ids.includes(pick)) return fail(400, "Người này không có trong đội hình");

  let { known, id } = await playerOf(session, who);
  const votes = await readHash(VOTES(session.id));
  let claim = false;
  if (!known && self && self !== "none") {
    if (!ids.includes(self)) return fail(400, "Người này không có trong đội hình");
    const claims = await readHash(PLAYERS);
    if (Object.values(claims).includes(self) || (await playerTaken(self, who.username))) {
      return fail(409, `${memberName(self)} đã có tài khoản khác nhận rồi`);
    }
    id = self;
    claim = true;
  } else if (!known && !self && !votes[guestKey(who)]) {
    return fail(400, "Cho biết bạn là ai trong đội hình đã");
  }
  if (id === pick) return fail(403, "Không được vote cho bản thân");

  if (claim) await writeField(PLAYERS, who.username, id);
  await writeField(VOTES(session.id), id || guestKey(who), pick);
  // Từng vote với tư cách khách rồi mới nhận ra là ai -> bỏ phiếu cũ, khỏi thành hai phiếu.
  if (id && votes[guestKey(who)]) await dropField(VOTES(session.id), guestKey(who));
  return { ok: true };
}

/** Bảng TOP MVP của năm, chỉ tính buổi đã đóng vote. Xếp theo số lần hay nhất, bằng nhau thì
    theo tổng phiếu; ai có phiếu mà chưa thắng lần nào vẫn nằm cuối bảng. */
export function mvpBoard(sessions, year) {
  const tallied = new Map();
  const played = new Map(attendanceRanking(year).map((r) => [r.memberId, r.football]));
  let voted = 0;
  let votes = 0;
  for (const s of sessions) {
    if (!s.date.startsWith(year) || !s.mvp?.winners?.length) continue;
    voted += 1;
    votes += s.mvp.total;
    for (const r of s.mvp.rows) {
      const cur = tallied.get(r.id) || { id: r.id, times: 0, votes: 0, played: played.get(r.id) || 0 };
      cur.votes += r.votes;
      if (s.mvp.winners.includes(r.id)) cur.times += 1;
      tallied.set(r.id, cur);
    }
  }
  const rows = [...tallied.values()].sort(
    (a, b) => b.times - a.times || b.votes - a.votes || memberName(a.id).localeCompare(memberName(b.id))
  );
  return { rows, sessions: voted, votes };
}
