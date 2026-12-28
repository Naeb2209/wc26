/* Dự báo thời tiết đúng khung giờ đá (dữ liệu từ lib/weather.js). Dễ mưa thì viền và icon chuyển gold.
   Không có dự báo thì không hiện gì. */
export default function SessionWeather({ weather, className = "" }) {
  if (!weather) return null;
  const { temp, text, icon, rain, mm, wind, wet } = weather;
  const details = [
    rain !== null ? `Khả năng mưa ${rain}%` : null,
    mm > 0 ? `${String(mm).replace(".", ",")} mm` : null,
    wind !== null ? `Gió ${wind} km/h` : null,
  ].filter(Boolean);

  return (
    <div
      className={`flex items-center gap-3 rounded-xl border bg-dc-paper px-4 py-3 ${
        wet ? "border-dc-gold" : "border-dc-line"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`material-symbols-outlined text-[26px] ${wet ? "text-dc-gold" : "text-dc-ink-2"}`}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="font-dc-display text-[14px] font-bold text-dc-ink">
          {temp}°C · {text}
        </p>
        <p className="text-[13px] text-dc-ink-2">{details.join(" · ")}</p>
      </div>
      <a
        href="https://open-meteo.com/"
        target="_blank"
        rel="noreferrer"
        className="ml-auto shrink-0 text-right text-[11.5px] text-dc-ink-2 hover:text-dc-gold"
      >
        Dự báo giờ đá
        <br />
        Open-Meteo
      </a>
    </div>
  );
}
