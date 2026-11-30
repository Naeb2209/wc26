"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useAuth } from "./hub/AuthProvider";
import { RailBadge, RailDecor } from "./RailTheme";

/* Rail điều hướng dọc của DC42 Hub (dựng theo layout side-rail của Esports World Cup):
   cột trắng cố định 110px bên trái ở desktop, chuyển thành bottom bar ở mobile. */

const LINKS = [
  { href: "/", label: "Trang chủ", icon: "home", exact: true },
  // Hai nhánh nội dung tách rời: thể thao (chia theo môn) và sự kiện ngày đặc biệt.
  { href: "/the-thao", label: "Thể thao", icon: "sports_soccer" },
  { href: "/su-kien", label: "Sự kiện", icon: "celebration" },
  { href: "/xep-hang", label: "Xếp hạng", icon: "workspace_premium" },
  { href: "/moments", label: "Moments", icon: "photo_library" },
  { href: "/bang-tin", label: "Bảng tin", icon: "campaign" },
];

// Lối tắt: Fantasy nằm trong Thể thao › Bóng đá, còn đây là dữ liệu World Cup đi kèm module đó.
const MORE = [
  { href: "/fantasy", label: "Fantasy World Cup", icon: "stadium" },
  { href: "/standings", label: "Bảng đấu World Cup", icon: "table_rows" },
  { href: "/teams", label: "Đội bóng World Cup", icon: "flag" },
  { href: "/schedule", label: "Lịch World Cup", icon: "calendar_month" },
  { href: "/live", label: "Trực tiếp", icon: "sensors" },
];

const MORE_KEY = "more";

export default function SideRail({ menus = {}, eventThemes = {}, season = null }) {
  const pathname = usePathname();
  // Đang ở trang một sự kiện -> rail mặc đồ theo theme của sự kiện đó (rời trang là thôi).
  const eventSlug = pathname.match(/^\/su-kien\/([^/]+)/)?.[1];
  // Đang ở trang sự kiện có theme thì rail mặc theo sự kiện đó; không thì theo mùa lễ (nếu có).
  const theme = (eventSlug ? eventThemes[decodeURIComponent(eventSlug)] : null) || season;
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);
  const canHover = useCanHover();
  const mega = useMegaMenu(pathname);

  const isActive = (l) => (l.exact ? pathname === l.href : pathname.startsWith(l.href));
  const moreActive = MORE.some((l) => pathname.startsWith(l.href));
  const moreItems = MORE.map((l) => ({ ...l, hint: l.href === "/fantasy" ? "Theo mùa giải" : undefined }));

  useEffect(() => setMoreOpen(false), [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) setMoreOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMoreOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  return (
    <nav
      aria-label="Điều hướng chính"
      className="rail"
      data-rail-theme={theme?.key}
      style={theme ? { "--rail-gold": theme.accent } : undefined}
    >
      <RailDecor theme={theme} />

      <Link href="/" className="rail__brand" aria-label="DC42 – trang chủ">
        <span className="rail__wordmark">
          DC<span>42</span>
          <RailBadge theme={theme} />
        </span>
      </Link>

      <div className="rail__scroll">
        <ul className="rail__list">
          {LINKS.map((l) => {
            const sub = canHover ? menus[l.href] : null;
            const open = !!sub?.length && mega.openKey === l.href;
            return (
              <li key={l.href} className="rail__slot" {...(sub?.length ? mega.slotProps(l.href) : {})}>
                <Link
                  href={l.href}
                  className="rail__item"
                  aria-current={isActive(l) ? "page" : undefined}
                  aria-haspopup={sub?.length ? "true" : undefined}
                  aria-expanded={sub?.length ? open : undefined}
                >
                  <span className="material-symbols-outlined" data-anim={l.icon}>{l.icon}</span>
                  <span className="rail__label">{l.label}</span>
                </Link>
                {open && <MegaPanel items={sub} pathname={pathname} label={l.label} mega={mega} />}
              </li>
            );
          })}

          <li className="rail__slot" ref={moreRef} {...(canHover ? mega.slotProps(MORE_KEY) : {})}>
            <button
              type="button"
              className="rail__item"
              aria-haspopup="true"
              aria-expanded={canHover ? mega.openKey === MORE_KEY : moreOpen}
              aria-current={moreActive ? "page" : undefined}
              // Desktop: More mở cùng panel kính như các mục khác (bấm cũng mở, cho ai không rê chuột).
              onClick={() => (canHover ? mega.toggle(MORE_KEY) : setMoreOpen((v) => !v))}
            >
              <span className="material-symbols-outlined" data-anim="more_horiz">more_horiz</span>
              <span className="rail__label">More</span>
            </button>

            {canHover && mega.openKey === MORE_KEY && (
              <MegaPanel items={moreItems} pathname={pathname} label="Lối tắt World Cup 2026" mega={mega} />
            )}

            {!canHover && moreOpen && (
              <div className="rail__flyout" role="menu">
                <p className="rail__flyout-head">Lối tắt · World Cup 2026</p>
                {MORE.map((l) => (
                  <Link key={l.href} href={l.href} role="menuitem" className="rail__flyout-item">
                    <span className="material-symbols-outlined" data-anim={l.icon}>{l.icon}</span>
                    {l.label}
                  </Link>
                ))}
              </div>
            )}
          </li>
        </ul>
      </div>

      <div className="rail__foot">
        <button type="button" className="rail__foot-btn rail__foot-btn--lang">
          <span className="material-symbols-outlined" data-anim="language">language</span>
          <span className="rail__label">Tiếng Việt</span>
        </button>
        <AccountMenu pathname={pathname} />
      </div>
    </nav>
  );
}

/* ---------------- Sub menu kiểu EWC ----------------
   Rê chuột vào một mục rail -> panel kính mờ trải ngang màn hình, căn giữa theo mục đó;
   mỗi mục con là ô icon mực vuông + nhãn trắng đậm. Chỉ bật trên máy có chuột và màn
   ≥ 768px; điện thoại vẫn là bottom bar như cũ. */

function useCanHover() {
  const [can, setCan] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)");
    const sync = () => setCan(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return can;
}

function useMegaMenu(pathname) {
  const [openKey, setOpenKey] = useState(null);
  const [anchorY, setAnchorY] = useState(0);
  const closeTimer = useRef(null);

  const cancelClose = () => clearTimeout(closeTimer.current);
  const close = () => {
    cancelClose();
    setOpenKey(null);
  };

  const open = (key, slot) => {
    cancelClose();
    const r = slot.getBoundingClientRect();
    setAnchorY(r.top + r.height / 2);
    setOpenKey(key);
  };

  useEffect(close, [pathname]);
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!openKey) return;
    const onKey = (e) => e.key === "Escape" && close();
    // Panel đặt fixed theo vị trí mục lúc mở -> cuộn rail / đổi cỡ cửa sổ thì đóng cho khỏi lệch.
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
    };
  }, [openKey]);

  return {
    openKey,
    anchorY,
    close,
    toggle: (key) => (openKey === key ? close() : setOpenKey(key)),
    slotProps: (key) => ({
      onMouseEnter: (e) => open(key, e.currentTarget),
      // Trễ một nhịp để kịp rê chuột băng qua khe giữa rail và panel.
      onMouseLeave: () => {
        cancelClose();
        closeTimer.current = setTimeout(() => setOpenKey(null), 140);
      },
      onFocus: (e) => openKey !== key && open(key, e.currentTarget),
      onBlur: (e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpenKey(null);
      },
    }),
  };
}

function MegaPanel({ items, pathname, label, mega }) {
  const ref = useRef(null);
  const [top, setTop] = useState(null);

  // Căn giữa panel theo mục rail, nhưng không để tràn khỏi mép trên/dưới màn hình.
  useLayoutEffect(() => {
    const h = ref.current?.offsetHeight || 0;
    const max = window.innerHeight - h - 16;
    setTop(Math.max(16, Math.min(mega.anchorY - h / 2, max)));
  }, [mega.anchorY, items.length]);

  const cols = Math.min(items.length, 4);

  return (
    <div
      ref={ref}
      className="rail__mega"
      role="menu"
      aria-label={label}
      style={{ top: top ?? mega.anchorY, visibility: top == null ? "hidden" : undefined, "--mega-cols": cols }}
    >
      {items.map((it) => {
        // Chỉ tô "đang xem" cho link trang thuần; link có ?lọc hay #neo thì không đoán.
        const here = !/[?#]/.test(it.href) && pathname === it.href;
        return (
          <Link
            key={it.href}
            href={it.href}
            role="menuitem"
            className="rail__mega-item"
            aria-current={here ? "page" : undefined}
            onClick={mega.close}
          >
            <span className="rail__mega-tile">
              <span className="material-symbols-outlined">{it.icon}</span>
            </span>
            <span className="min-w-0">
              <span className="rail__mega-label">{it.label}</span>
              {it.hint ? <span className="rail__mega-hint">{it.hint}</span> : null}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/* Ô tài khoản ở chân rail (bottom bar ở mobile) — trang nào cũng thấy.
   Chưa đăng nhập: nút "Đăng nhập" mở modal. Đã đăng nhập: chữ cái đầu + tên, bấm xổ menu
   Điểm danh / Đổi mật khẩu / Đăng xuất. Trước đây mấy nút này chỉ có ở trang Giao lưu. */
function AccountMenu({ pathname }) {
  const { user, ready, openAuth, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const mustSet = !!user?.needsPassword;

  useEffect(() => setOpen(false), [pathname, user]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) {
    return (
      <button
        type="button"
        className="rail__foot-btn rail__foot-btn--cta"
        onClick={() => openAuth("login")}
        // Chưa hỏi xong server thì chưa biết là ai — tránh nháy chữ "Đăng nhập" rồi đổi tên.
        style={ready ? undefined : { visibility: "hidden" }}
      >
        <span className="material-symbols-outlined" data-anim="login">login</span>
        <span className="rail__label">Đăng nhập</span>
      </button>
    );
  }

  return (
    <div className="rail__account" ref={ref}>
      <button
        type="button"
        className="rail__foot-btn rail__foot-btn--cta"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="rail__avatar" aria-hidden="true">
          {(user.name || user.username || "?").trim().charAt(0).toUpperCase()}
          {mustSet ? <span className="rail__avatar-dot" /> : null}
        </span>
        <span className="rail__label">{user.name}</span>
      </button>

      {open && (
        <div className="rail__flyout rail__flyout--account" role="menu">
          <div className="rail__account-head">
            <p className="rail__account-name">{user.name}</p>
            <p className="rail__account-user">@{user.username}</p>
            {mustSet ? <p className="rail__account-warn">Chưa đặt mật khẩu riêng</p> : null}
          </div>
          <Link href="/the-thao" role="menuitem" className="rail__flyout-item">
            <span className="material-symbols-outlined">how_to_reg</span>
            Điểm danh
          </Link>
          <button
            type="button"
            role="menuitem"
            className="rail__flyout-item"
            onClick={() => {
              setOpen(false);
              openAuth("password");
            }}
          >
            <span className="material-symbols-outlined">key</span>
            {mustSet ? "Đặt mật khẩu" : "Đổi mật khẩu"}
          </button>
          <button type="button" role="menuitem" className="rail__flyout-item rail__flyout-item--danger" onClick={logout}>
            <span className="material-symbols-outlined">logout</span>
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}
