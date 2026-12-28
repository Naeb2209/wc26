import { NextResponse } from "next/server";
import { drandRound, findSession, splitAt, splitsTeams } from "@/lib/dc42";
import { getRsvp, rosterOf } from "@/lib/dc42-rsvp";
import { fetchBeacon } from "@/lib/drand";

export const dynamic = "force-dynamic";

/* Dữ liệu bốc thăm mới nhất của một buổi. Tab mở sẵn từ trước hỏi lại ở đây, để không quay
   bằng pot / giờ / danh sách cũ rồi ra kết quả khác với người vừa tải trang. */
export async function GET(req) {
  const id = req.nextUrl.searchParams.get("sessionId");
  const s = id && findSession(id);
  if (!s || !splitsTeams(s)) {
    return NextResponse.json({ ok: false, error: "Buổi này không bốc thăm" }, { status: 404 });
  }

  const at = splitAt(s);
  const { going } = rosterOf(s, await getRsvp(id));
  const { pots, teams, splitTeams, splitTeamsFixed, split } = s;
  return NextResponse.json(
    {
      ok: true,
      going,
      session: { pots, teams, splitTeams, splitTeamsFixed, split },
      randomness: Date.now() >= at ? await fetchBeacon(drandRound(at)) : null,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
