"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Sticker mùa lễ ở góc dưới phải màn hình (cây thông Lottie mùa Noel, linh vật mùa Tết…).
//   - Trồi lên từ mép dưới sau khi trang tải, đứng lắc lư nhẹ, thỉnh thoảng nhún vẫy.
//   - Bấm vào: bong bóng đếm ngày + link sang trang sự kiện của mùa.
//   - Nút ✕ ẩn trong lần mở web này (sessionStorage); đóng tab mở lại thì sticker hiện lại.
//   - Cuộn xuống thì thu nhỏ để đỡ che nội dung; chỉ hiện trên màn hình rộng (CSS).
//   - Trên trang chi tiết sự kiện chỉ hiện nếu sự kiện đó cùng dịp với mùa (vd Noel).
// Dữ liệu mùa dựng ở server (lib/season.js) rồi truyền xuống qua app/layout.js.
export default function SeasonSticker({ season }) {
  const pathname = usePathname();
  const storeKey = season ? `dc42-sticker-${season.key}-${season.year}` : "";
  const [shown, setShown] = useState(false); // chỉ hiện sau khi mount -> không lệch hydrate
  const [open, setOpen] = useState(false);
  const [small, setSmall] = useState(false);

  useEffect(() => {
    if (!season) return undefined;
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(storeKey) === "1";
    } catch {
      /* không có sessionStorage thì vẫn hiện */
    }
    if (dismissed) return undefined;
    const t = setTimeout(() => setShown(true), 900);
    return () => clearTimeout(t);
  }, [season, storeKey]);

  useEffect(() => {
    const onScroll = () => setSmall(window.scrollY > 240);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  if (!season || !shown) return null;
  // Trang chi tiết sự kiện của dịp khác (Tết, Trung thu…) đã có trang trí riêng -> không chen sticker
  // mùa vào; trang của chính dịp đang tới (vd các trang Noel trong mùa Noel) thì vẫn hiện.
  const eventSlug = pathname.match(/^\/su-kien\/([^/]+)/)?.[1];
  if (eventSlug && !season.slugs?.includes(decodeURIComponent(eventSlug))) return null;

  const dismiss = () => {
    setShown(false);
    try {
      sessionStorage.setItem(storeKey, "1");
    } catch {
      /* bỏ qua */
    }
  };

  return (
    <div className={`season-sticker ${small && !open ? "season-sticker--small" : ""}`}>
      {open && season.event ? (
        <div className="season-sticker__bubble" role="status">
          <p className="season-sticker__line">{season.message}</p>
          <Link href={`/su-kien/${season.event.slug}`} className="season-sticker__link">
            Xem sự kiện
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>
      ) : null}

      <button
        type="button"
        className="season-sticker__close"
        onClick={dismiss}
        aria-label={`Ẩn sticker mùa ${season.label}`}
        title="Ẩn trong lần mở web này"
      >
        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
          close
        </span>
      </button>

      <button
        type="button"
        className={`season-sticker__char ${season.lottie ? "season-sticker__char--lottie" : ""}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Mùa ${season.label}: ${season.message}`}
      >
        {season.lottie ? (
          <LottieChar src={season.lottie} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={season.art} alt="" draggable="false" />
        )}
      </button>
    </div>
  );
}

// Nhân vật Lottie (vd cây thông Noel). Thư viện phát (lottie-web bản light, chỉ SVG) chỉ tải khi
// sticker hiện ra. Người xem bật giảm chuyển động -> dừng ở khung cuối (cây đã mọc xong), không chạy.
// Tải lỗi -> không hiện gì (sticker chỉ còn nút ✕, bấm là ẩn).
function LottieChar({ src }) {
  const box = useRef(null);

  useEffect(() => {
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let anim = null;
    let dead = false;
    import("lottie-web/build/player/lottie_light")
      .then(({ default: lottie }) => {
        if (dead || !box.current) return;
        anim = lottie.loadAnimation({
          container: box.current,
          renderer: "svg",
          loop: !still,
          autoplay: !still,
          path: src,
          rendererSettings: { preserveAspectRatio: "xMidYMax meet" },
        });
        if (still) anim.addEventListener("DOMLoaded", () => anim.goToAndStop(anim.totalFrames - 1, true));
      })
      .catch(() => {
        /* không tải được thì giữ hình tĩnh */
      });
    return () => {
      dead = true;
      anim?.destroy();
    };
  }, [src]);

  return (
    <span className="season-sticker__lottie">
      <span ref={box} className="season-sticker__lottie-box" aria-hidden="true" />
    </span>
  );
}
