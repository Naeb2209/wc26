import { notFound } from "next/navigation";
import {
  attendanceStreaks,
  getHub,
  pastSessionsOf,
  hasFixedTeams,
  sessionResult,
  sessionScorers,
  sessionYears,
  sportBySlug,
  sports,
  statsFrom,
  toIsoDate,
  todayVn,
  upcomingSessionsOf,
  venueById,
} from "@/lib/dc42";
import { getRsvp, rosterOf } from "@/lib/dc42-rsvp";
import { mvpBoard, mvpSummary } from "@/lib/mvp";
import { sessionWeather } from "@/lib/weather";
import { kvConfigured } from "@/lib/kv";
import { PageHeader, Section } from "@/components/hub/ui";
import SportNav from "@/components/hub/SportNav";
import SessionList from "@/components/hub/SessionList";
import FarmKing from "@/components/hub/FarmKing";
import MvpBanner from "@/components/hub/MvpBanner";
import MvpBoard from "@/components/hub/MvpBoard";
import StreakBoard from "@/components/hub/StreakBoard";

export const dynamic = "force-dynamic";

// Số tuần đã đá còn giữ lại trên trang, tối thiểu.
const PAST_WEEKS = 4;

/* Môn có mốc `statsFrom` thì hiện mọi buổi từ mốc đó: Vua farm gà và Giữ chuỗi đếm từ đấy,
   danh sách bên dưới phải đủ đúng bấy nhiêu buổi, không thì hai chỗ nói hai con số. */
function pastWeeks(from) {
  if (!from) return PAST_WEEKS;
  const days = (Date.parse(toIsoDate(todayVn())) - Date.parse(from)) / 86400000;
  return Math.max(PAST_WEEKS, Math.ceil(days / 7) || 0);
}

// Môn đã bật hai bảng nội bộ (Vua farm gà + Giữ chuỗi). Hai bảng chỉ đúng khi sổ điểm
// danh, kết quả buổi và các buổi huỷ đều được ghi đều tay; môn chưa theo kịp thì để
// ngoài còn hơn bày ra con số sai. Mốc bắt đầu tính nằm ở `statsFrom` của môn trong data.
const INTERNAL_BOARDS = ["football"];

export function generateStaticParams() {
  return sports().map((s) => ({ sport: s.slug }));
}

export async function generateMetadata({ params }) {
  const { sport } = await params;
  const sp = sportBySlug(sport);
  return sp ? { title: `Giao lưu ${sp.name.toLowerCase()} | DC42 Hub` } : {};
}

export default async function SportSessionsPage({ params }) {
  const { sport } = await params;
  const sp = sportBySlug(sport);
  if (!sp) notFound();

  const hub = getHub();
  const from = statsFrom(sp.id);
  // Buổi của tuần đang tới (mỗi mẫu đúng một lần) rồi tới các tuần đã đá, mới nhất lên trước.
  const withRoster = async (s, past) => {
    const [overrides, weather, mvp] = await Promise.all([
      getRsvp(s.id),
      past ? null : sessionWeather(s),
      past ? mvpSummary(s) : null,
    ]);
    // Chia đội + kết quả tính sẵn ở server, client chỉ việc vẽ.
    return { ...s, ...rosterOf(s, overrides), past, weather, mvp, result: sessionResult(s) };
  };
  // Chỉ giữ buổi đã qua có gì để kể: có kết quả, có đội hình chốt, hoặc đã khai huỷ. Buổi sinh ra từ mẫu
  // lặp mà chưa ai nhập gì thì bày lên cũng chỉ là thẻ rỗng, còn tuần huỷ mà giấu đi
  // thì cả tuần đó biến mất khỏi trang như chưa từng có.
  const played = pastSessionsOf(sp.id, pastWeeks(from)).filter(
    (s) => s.cancelled || (s.matches || []).length > 0 || hasFixedTeams(s)
  );
  const sessions = await Promise.all([
    ...upcomingSessionsOf(sp.id, 1).map((s) => withRoster(s, false)),
    ...played.map((s) => withRoster(s, true)),
  ]);

  // Chỉ đưa thành viên có chơi môn này vào danh sách chọn tên.
  const members = (hub.members || []).filter((m) => (m.sports || []).includes(sp.id));

  const boards = INTERNAL_BOARDS.includes(sp.id);

  // Vua farm gà tính trên cả năm, không bó trong cửa sổ vài tuần của danh sách bên dưới.
  // Chưa có năm nào có kết quả thì lấy năm của mốc để khối mở hàng còn ghi đúng mùa.
  const year = sessionYears(sp.id)[0] || (from || toIsoDate(todayVn())).slice(0, 4);
  const farm = boards ? sessionScorers(sp.id, year) : null;

  // Chuỗi đi đều tính trên cả sổ điểm danh, không bó theo năm: đứt hay chưa là chuyện của buổi gần nhất.
  const streaks = boards ? attendanceStreaks(sp.id) : null;

  const templates = (hub.sessionTemplates || [])
    .filter((t) => t.sport === sp.id && !t.only)
    .map((t) => ({ ...t, venue: venueById(t.venueId)?.name || "" }));

  return (
    <>
      <SportNav sport={sp} active="sessions" />

      <PageHeader
        eyebrow={`${sp.name} · Giao lưu`}
        title="Kèo hằng tuần"
        lede={`${templates.length} buổi ${sp.name.toLowerCase()} cố định mỗi tuần. Bấm điểm danh để ban tổ chức chốt sân — hết chỗ thì nút tự khoá.${
          played.length ? ` Dưới buổi sắp tới là ${played.length} buổi đã qua.` : ""
        }`}
      />

      <Section>
        <SessionList
          sessions={sessions}
          members={members}
          templates={templates}
          shared={kvConfigured()}
          sportSlug={sp.slug}
          farmKing={farm ? <FarmKing data={farm} sport={sp.id} year={year} from={from} /> : null}
          mvpBoard={boards ? (
            <MvpBoard data={mvpBoard(sessions, year)} year={year} />
          ) : null}
          mvpBanner={
            <MvpBanner
              voting={sessions
                .filter((s) => s.mvp?.open)
                .map((s) => ({
                  id: s.id,
                  date: s.date,
                  total: s.mvp.total,
                  until: s.mvp.until,
                  href: `/the-thao/${sp.slug}/giao-luu/${encodeURIComponent(s.id)}`,
                }))}
            />
          }
          streaks={streaks ? <StreakBoard data={streaks} /> : null}
        />
      </Section>
    </>
  );
}
