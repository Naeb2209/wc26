"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";

/* Nút mở modal liệt kê đủ một danh sách đang bị cắt ngắn trên trang: người ghi bàn của
   một buổi (thẻ buổi đã qua), bảng Vua farm gà (chỉ hiện top 5).

   Thẻ buổi là một <Link> bọc cả thẻ, nên nút phải chặn cả mặc định lẫn nổi bọt — không thì
   bấm xong vừa mở modal vừa nhảy trang. Modal render qua portal ra <body> cho khỏi nằm
   trong thẻ <a>, nhưng sự kiện React vẫn nổi bọt theo cây component về tới Link, nên lớp
   ngoài của modal cũng chặn nổi bọt.

   Nội dung nút (`summary`) và danh sách (`children`) do nơi gọi dựng sẵn — server component
   cũng truyền vào được — component này chỉ lo đóng/mở và khung. `buttonClassName` thay kiểu
   nút mặc định (một dòng chữ nhỏ trên thẻ buổi).

   Khung: `icon` (tên Material Symbols, hoặc một node như ngọn lửa) đứng cạnh tiêu đề, `sub` là
   dòng nhỏ phía trên tiêu đề, `stats` là các ô số liệu [[giá trị, nhãn], …] dưới tiêu đề.
   Hiệu ứng mở (lm-*) khai trong app/globals.css, tắt hẳn khi máy bật giảm chuyển động. */
const BUTTON =
  "group/list -mx-1 block rounded px-1 py-0.5 text-left text-[12.5px] text-dc-ink-2 hover:bg-white focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dc-gold";

export default function ListModal({ summary, title, sub, icon, stats, children, buttonClassName = BUTTON }) {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  // Esc để đóng, khoá cuộn trang phía sau khi đang mở.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const stop = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          stop(e);
          setOpen(true);
        }}
        aria-haspopup="dialog"
        className={buttonClassName}
      >
        {summary}
      </button>

      {open &&
        createPortal(
          // Điện thoại: bottom sheet trượt lên, sát mép dưới. Từ sm: hộp giữa màn hình, nảy nhẹ.
          <div
            className="lm-fade fixed inset-0 z-[100] flex items-end justify-center bg-dc-ink/60 backdrop-blur-sm sm:items-center sm:p-6"
            onClick={(e) => {
              e.stopPropagation();
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="lm-panel relative flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_30px_80px_rgba(0,0,0,0.35)] sm:max-w-md sm:rounded-[28px]"
            >
              {/* Đầu modal: dải mực, quầng vàng và icon chìm phía sau — cùng chất "bảng vàng" của hub. */}
              <div className="relative shrink-0 overflow-hidden bg-dc-ink px-6 pb-5 pt-6 text-white">
                <span aria-hidden="true" className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/25 sm:hidden" />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-dc-gold/30 blur-3xl"
                />
                {typeof icon === "string" ? (
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined pointer-events-none absolute -bottom-8 right-3 text-[132px] leading-none text-white/[0.05]"
                  >
                    {icon}
                  </span>
                ) : null}

                <button
                  type="button"
                  autoFocus
                  onClick={() => setOpen(false)}
                  aria-label="Đóng"
                  className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dc-gold"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>

                <div className="relative flex items-center gap-3 pr-10">
                  {icon ? (
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-dc-gold text-white shadow-[0_6px_18px_rgba(152,124,75,0.45)]">
                      {typeof icon === "string" ? (
                        <span aria-hidden="true" className="material-symbols-outlined text-[24px]">
                          {icon}
                        </span>
                      ) : (
                        icon
                      )}
                    </span>
                  ) : null}
                  <div className="min-w-0">
                    {sub ? (
                      <p className="truncate font-dc-display text-[10px] font-bold uppercase tracking-[0.16em] text-dc-gold-soft/70">
                        {sub}
                      </p>
                    ) : null}
                    <h2 id={titleId} className="font-dc-display text-[22px] font-bold leading-tight">
                      {title}
                    </h2>
                  </div>
                </div>

                {stats?.length ? (
                  <dl className="relative mt-4 grid auto-cols-fr grid-flow-col gap-2">
                    {stats.map(([value, label]) => (
                      <div key={label} className="rounded-xl bg-white/[0.07] px-3 py-2 ring-1 ring-inset ring-white/10">
                        <dd className="font-dc-display text-[19px] font-bold leading-none tabular-nums">{value}</dd>
                        <dt className="mt-1 font-dc-display text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/55">
                          {label}
                        </dt>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </div>

              <div className="overflow-y-auto overscroll-contain px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
                {children}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
