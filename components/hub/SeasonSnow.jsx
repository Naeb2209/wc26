"use client";

import { useEffect, useRef } from "react";

// Tuyết rơi Lottie trên hero mùa Noel (animation "Let it snow" người dùng cung cấp). Chỉ chạy khi
// <body data-season="noel">; tải xong thì ẩn lớp tuyết CSS bên dưới (SeasonLayer) để không rơi
// hai lớp. Người xem bật giảm chuyển động -> không chạy gì (tuyết CSS cũng tắt sẵn).
const SRC = { noel: "/events/noel/let-it-snow.json" };

// season: ép dùng tuyết của một mùa (vd trang Noel luôn có tuyết, kể cả ngoài mùa).
export default function SeasonSnow({ season = null, className = "season-snow" }) {
  const box = useRef(null);

  useEffect(() => {
    const src = SRC[season || document.body.dataset.season];
    if (!src || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    let anim = null;
    let dead = false;
    import("lottie-web/build/player/lottie_light")
      .then(({ default: lottie }) => {
        if (dead || !box.current) return;
        anim = lottie.loadAnimation({
          container: box.current,
          renderer: "svg",
          loop: true,
          autoplay: true,
          path: src,
          // Phủ kín hero dù hero rộng hay hẹp (cắt bớt mép thay vì chừa khoảng trống).
          rendererSettings: { preserveAspectRatio: "xMidYMid slice" },
        });
        anim.setSpeed(0.65); // rơi chậm hơn bản gốc cho êm, đỡ rối mắt
        anim.addEventListener("DOMLoaded", () => {
          if (!dead) box.current?.closest(".season-layer")?.classList.add("season-layer--lottie");
        });
      })
      .catch(() => {
        /* không tải được thì giữ tuyết CSS */
      });
    return () => {
      dead = true;
      anim?.destroy();
    };
  }, [season]);

  return <span ref={box} className={className} aria-hidden="true" />;
}
