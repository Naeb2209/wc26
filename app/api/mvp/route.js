import { NextResponse } from "next/server";
import { findSession } from "@/lib/dc42";
import { sessionFrom } from "@/lib/auth";
import { castVote, mvpState } from "@/lib/mvp";

export const dynamic = "force-dynamic";

const fail = (status, error, extra) => NextResponse.json({ ok: false, error, ...extra }, { status });
const down = (e) => {
  console.error("[dc42-mvp]", e.message);
  return fail(503, "Chưa kết nối được chỗ lưu phiếu, thử lại giúp mình.");
};

export async function GET(req) {
  const id = req.nextUrl.searchParams.get("sessionId");
  const session = id && findSession(id);
  if (!session) return fail(404, "Không tìm thấy buổi giao lưu");
  try {
    const state = await mvpState(session, await sessionFrom(req));
    return state ? NextResponse.json({ ok: true, ...state }) : fail(404, "Buổi này không có vote");
  } catch (e) {
    return down(e);
  }
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return fail(400, "Body JSON không hợp lệ");
  }
  const session = body?.sessionId && findSession(body.sessionId);
  if (!session) return fail(404, "Không tìm thấy buổi giao lưu");
  try {
    // Danh tính lấy từ cookie đã ký, không lấy từ body -> không vote hộ được.
    const who = await sessionFrom(req);
    if (!who) return fail(401, "Đăng nhập trước đã");
    if (who.needsPassword) return fail(403, "Đặt mật khẩu riêng trước đã", { needsPassword: true });
    const done = await castVote(session, who, body.pick, body.self);
    if (!done.ok) return fail(done.status, done.error);
    return NextResponse.json({ ok: true, ...(await mvpState(session, who)) });
  } catch (e) {
    return down(e);
  }
}
