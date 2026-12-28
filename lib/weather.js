// Dự báo thời tiết cho buổi giao lưu ngoài trời, nguồn Open-Meteo (miễn phí, không cần key).
//
// Chỉ gọi ở server, cache 30 phút dùng chung cho mọi người xem. Gọi hỏng hay buổi còn quá
// xa thì trả null -> trang ẩn ô thời tiết, không ảnh hưởng gì tới điểm danh.
import { sportById } from "./dc42";

// Sân nào chưa khai `lat`/`lon` trong venues[] thì lấy khu Quận 12.
const DEFAULT_SPOT = { lat: 10.85, lon: 106.63 };
const REVALIDATE = 1800;
const TIMEOUT_MS = 3000;
const HOUR = 3600000;
// Open-Meteo dự báo tối đa 16 ngày kể cả hôm nay.
const MAX_AHEAD = 15 * 24 * HOUR;

/* Mã thời tiết WMO -> chữ + icon. Mỗi dòng là mã lớn nhất của nhóm. */
const WMO = [
  [0, "Trời quang", "clear_night"],
  [2, "Ít mây", "partly_cloudy_night"],
  [3, "Nhiều mây", "cloud"],
  [48, "Sương mù", "foggy"],
  [57, "Mưa phùn", "rainy_light"],
  [67, "Có mưa", "rainy"],
  [77, "Có tuyết", "weather_snowy"],
  [82, "Mưa rào", "rainy"],
  [86, "Có tuyết", "weather_snowy"],
  [99, "Mưa dông", "thunderstorm"],
];

const ms = (vn) => Date.parse(`${vn}+07:00`);
const nums = (list) => list.filter((n) => Number.isFinite(n));

/* Gom số liệu theo giờ về đúng khung giờ đá. Lượng mưa, xác suất mưa và mã thời tiết của mốc
   20:00 là của cả tiếng 19:00–20:00, nên buổi 18:10–19:40 lấy mốc 19:00 và 20:00.
   Nhiệt độ và gió là số tức thời -> lấy mốc gần giữa buổi nhất. */
export function summarize(hourly, startsAt, endsAt) {
  const start = ms(startsAt);
  const end = ms(endsAt);
  const times = (hourly?.time || []).map((t) => ms(`${t}:00`));
  const during = times.map((t, i) => (t > start && t - HOUR < end ? i : -1)).filter((i) => i >= 0);
  if (during.length === 0) return null;

  const mid = (start + end) / 2;
  const near = times.reduce((best, t, i) => (Math.abs(t - mid) < Math.abs(times[best] - mid) ? i : best), 0);
  const temp = hourly.temperature_2m?.[near];
  const codes = nums(during.map((i) => hourly.weather_code?.[i]));
  if (!Number.isFinite(temp) || codes.length === 0) return null;

  const chances = nums(during.map((i) => hourly.precipitation_probability?.[i]));
  const wind = hourly.wind_speed_10m?.[near];
  const code = Math.max(...codes);
  const [, text, icon] = WMO.find(([max]) => code <= max) || WMO[WMO.length - 1];
  const rain = chances.length ? Math.max(...chances) : null;
  return {
    temp: Math.round(temp),
    text,
    icon,
    rain,
    mm: Math.round(nums(during.map((i) => hourly.precipitation?.[i])).reduce((a, b) => a + b, 0) * 10) / 10,
    wind: Number.isFinite(wind) ? Math.round(wind) : null,
    // Đáng lưu ý: khả năng mưa từ 50% hoặc có dông.
    wet: (rain ?? 0) >= 50 || code >= 95,
  };
}

/** Dự báo cho một buổi: null nếu môn trong nhà, buổi huỷ, đã đá xong, còn quá xa hoặc không lấy được. */
export async function sessionWeather(session) {
  if (!session || session.cancelled || !sportById(session.sport)?.outdoor) return null;
  const now = Date.now();
  if (ms(session.endsAt) <= now || ms(session.startsAt) - now > MAX_AHEAD) return null;

  const spot = Number.isFinite(session.venue?.lat) && Number.isFinite(session.venue?.lon) ? session.venue : DEFAULT_SPOT;
  const query = new URLSearchParams({
    latitude: spot.lat,
    longitude: spot.lon,
    hourly: "temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m",
    timezone: "Asia/Ho_Chi_Minh",
    start_date: session.date,
    end_date: session.date,
  });
  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, {
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return summarize((await res.json()).hourly, session.startsAt, session.endsAt);
  } catch (e) {
    console.warn("[weather] Không lấy được dự báo:", e?.message || e);
    return null;
  }
}
