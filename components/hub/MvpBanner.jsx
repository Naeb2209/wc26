"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { fmtDayMonth } from "@/lib/dc42";
import Countdown from "./Countdown";

/* Dải mời vote ở đầu trang Giao lưu, chỉ có khi đang có buổi mở vote. Hết giờ thì tải lại dữ liệu
   trang: dải này biến mất và người thắng lên bảng Top MVP. */
export default function MvpBanner({ voting }) {
  const router = useRouter();
  if (voting.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      {voting.map((v) => (
        <Link
          key={v.id}
          href={v.href}
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl bg-dc-gold px-5 py-4 text-white transition-opacity hover:opacity-90"
        >
          <span className="min-w-0">
            <span className="flex items-center gap-2 font-dc-display text-[19px] font-bold leading-tight">
              <span aria-hidden="true" className="material-symbols-outlined text-[22px]">how_to_vote</span>
              Vote cầu thủ hay nhất buổi {fmtDayMonth(v.date)}
            </span>
            <span className="mt-1 block text-[13px] tabular-nums text-white/80">
              {v.total > 0 ? `Đã có ${v.total} phiếu` : "Chưa ai vote, mở hàng đi"}
            </span>
          </span>
          <span className="flex items-center gap-4">
            <span>
              <span className="block text-[12px] text-white/80">Đóng vote sau</span>
              <Countdown
                until={v.until}
                onEnd={() => router.refresh()}
                className="block font-dc-display text-[24px] font-bold leading-none"
              />
            </span>
            <span className="rounded-full bg-white px-4 py-2 text-[13.5px] font-bold text-dc-ink">Vote ngay</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
