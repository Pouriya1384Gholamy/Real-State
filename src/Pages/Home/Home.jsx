import React, { useEffect, useState } from "react";

/* ============================================================
   Home.jsx — خانه‌نگار (React + Tailwind CSS)
   - Tailwind for all layout & styling
   - A tiny <style> block only for: Google Fonts, the hero
     gradient overlay (responsive) and keyframes.
   Replace the image URLs below with your own assets.
   ============================================================ */

const IMAGES = {
  hero: "https://images.pexels.com/photos/13752348/pexels-photo-13752348.jpeg?auto=compress&cs=tinysrgb&w=2000",
  vision: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=200&q=70",
  avatar1: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=70",
  avatar2: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=70",
};

const NAV_LINKS = [
  { label: "خانه", icon: "home" },
  { label: "خرید ملک", icon: "search" },
  { label: "اجاره", icon: "building" },
  { label: "فروش ملک", icon: "layers" },
  { label: "تماس با ما", icon: "mail" },
];

const RADIAL_ITEMS = [
  { label: "خانه", icon: "home" },
  { label: "خرید ملک", icon: "search" },
  { label: "اجاره", icon: "building" },
  { label: "ملک‌های ذخیره‌شده", icon: "heart" },
  { label: "پرسش از مشاور", icon: "message" },
  { label: "فروش ملک", icon: "layers" },
];

const PROJECTS = [
  {
    title: "آپارتمان مدرن در زعفرانیه",
    text: "۱۴۵ متر، ۳ خواب، نوساز و خوش‌نقشه",
    image: "https://images.pexels.com/photos/4626268/pexels-photo-4626268.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    title: "ویلای دنج در کردان",
    text: "۳۲۰ متر زمین، استخر اختصاصی و چشم‌انداز باز",
    image: "https://images.pexels.com/photos/13752348/pexels-photo-13752348.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    title: "واحد نورگیر در سعادت‌آباد",
    text: "۱۱۰ متر، ۲ خواب، دسترسی عالی و امکانات کامل",
    image: "https://images.pexels.com/photos/31737862/pexels-photo-31737862.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
];

const STATS = [
  { icon: "building", value: "۲۵۰+", label: "ملک فعال" },
  { icon: "users", value: "۱۲۰+", label: "معامله موفق" },
  { icon: "globe", value: "۱۵+", label: "سال تجربه" },
];

/* Shared Tailwind class strings */
const GLASS =
  "bg-[rgba(246,242,237,0.72)] backdrop-blur-xl backdrop-saturate-150 border border-white/60 shadow-[0_10px_30px_rgba(60,45,30,0.08)]";
const GLASS_DARK =
  "bg-[linear-gradient(135deg,rgba(255,255,255,0.16),rgba(255,255,255,0.05))] backdrop-blur-2xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_18px_40px_rgba(0,0,0,0.35)]";
const HEADING = "font-['Vazirmatn',sans-serif]";

/* ---------------- Icons (inline SVG) ---------------- */
const ICONS = {
  home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  grid: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </>
  ),
  dots: (
    <>
      <circle cx="7" cy="7" r="2" />
      <circle cx="17" cy="7" r="2" />
      <circle cx="7" cy="17" r="2" />
      <circle cx="17" cy="17" r="2" />
    </>
  ),
  box: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M4 9h16M10 13h4" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 4.5-9 4.5-9-4.5z" />
      <path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  heart: <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />,
  message: (
    <>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <path d="M8 8.5h8M8 12.5h5" />
    </>
  ),
  play: <path d="M9 7.5v9l7.5-4.5z" fill="currentColor" stroke="none" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  arrowUpRight: <path d="M7 17 17 7M8 7h9v9" />,
  building: (
    <>
      <rect x="4" y="3" width="10" height="18" rx="1" />
      <path d="M14 9h5a1 1 0 0 1 1 1v11h-6M7.5 7h3M7.5 11h3M7.5 15h3M17 13v.01M17 17v.01" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
};

const Icon = ({ name, size = 18, strokeWidth = 1.6, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    {ICONS[name]}
  </svg>
);

/* ---------------- Hooks ---------------- */
function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < breakpoint
  );
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [breakpoint]);
  return isMobile;
}

/* ---------------- Radial (circular) menu ---------------- */
function RadialMenu({ active, onSelect }) {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();

  const radius = isMobile ? 88 : 92;
  // When open, the whole circle slides so it stays fully on screen
  const shift = isMobile ? { x: 100, y: -150 } : { x: 100, y: 0 };

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {/* click-outside layer */}
      {open && (
        <button
          aria-label="بستن منوی سریع"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 cursor-default bg-black/35 backdrop-blur-[3px] md:bg-transparent md:backdrop-blur-none"
        />
      )}

      {/* Mobile: sits next to the bottom navigation. Desktop: left edge, vertically centred. */}
      <div className="fixed bottom-[calc(12px+env(safe-area-inset-bottom))] left-3 z-50 md:absolute md:bottom-auto md:left-6 md:top-1/2 md:-translate-y-1/2">
        <div
          className="relative h-[60px] w-[60px] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
          style={{ transform: open ? `translate(${shift.x}px, ${shift.y}px)` : "translate(0,0)" }}
        >
          {/* glass disc */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-[radial-gradient(circle,rgba(255,255,255,0.22),rgba(255,255,255,0.08))] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-2xl backdrop-saturate-150 transition-all duration-500 ${
              open ? "h-[250px] w-[250px] opacity-100" : "h-[60px] w-[60px] opacity-0"
            }`}
          />
          {/* dashed guide ring */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 top-1/2 h-[184px] w-[184px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/25 transition-all duration-500 ${
              open ? "scale-100 opacity-100" : "scale-50 opacity-0"
            }`}
          />

          {/* items around the circle */}
          <ul id="radial-items" className="absolute inset-0">
            {RADIAL_ITEMS.map((item, i) => {
              const angle = (-90 + (360 / RADIAL_ITEMS.length) * i) * (Math.PI / 180);
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              const isActive = active === item.label;
              return (
                <li
                  key={item.label}
                  className="absolute left-1/2 top-1/2 transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
                  style={{
                    transform: open
                      ? `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(1)`
                      : "translate(-50%, -50%) scale(0.3)",
                    opacity: open ? 1 : 0,
                    transitionDelay: open ? `${i * 40}ms` : "0ms",
                    pointerEvents: open ? "auto" : "none",
                  }}
                >
                  <button
                    title={item.label}
                    aria-label={item.label}
                    tabIndex={open ? 0 : -1}
                    onClick={() => {
                      onSelect(item.label);
                      setOpen(false);
                    }}
                    className={`group grid h-12 w-12 place-items-center rounded-full transition-all duration-200 hover:scale-110 ${
                      isActive
                        ? "bg-[linear-gradient(135deg,#e8c9a4,#c99a6b)] text-[#1f1b17] shadow-[0_8px_20px_rgba(201,154,107,0.45)]"
                        : "border border-white/25 bg-white/15 text-white backdrop-blur-xl hover:bg-white/25"
                    }`}
                  >
                    <Icon name={item.icon} size={18} />
                    <span className="pointer-events-none absolute -bottom-5 whitespace-nowrap text-[10px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                      {item.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* trigger */}
          <button
            aria-label={open ? "بستن منوی سریع" : "باز کردن منوی سریع"}
            aria-expanded={open}
            aria-controls="radial-items"
            onClick={() => setOpen((o) => !o)}
            className="hm-glow relative z-10 grid h-[60px] w-[60px] place-items-center rounded-full border border-white/50 bg-[linear-gradient(145deg,rgba(255,255,255,0.45),rgba(255,255,255,0.15))] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_12px_30px_rgba(0,0,0,0.35)] ring-1 ring-white/20 backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 hover:scale-105 hover:bg-white/40"
          >
            <span className={`transition-transform duration-500 ${open ? "rotate-90" : "rotate-0"}`}>
              <Icon name={open ? "close" : "dots"} size={22} strokeWidth={1.9} />
            </span>
          </button>
        </div>
      </div>
    </>
  );
}

/* ---------------- Mobile bottom navigation ---------------- */
function BottomNav({ active, onSelect }) {
  return (
    <nav
      aria-label="منوی اصلی"
      className={`hm-bottomnav fixed bottom-[calc(12px+env(safe-area-inset-bottom))] left-[84px] right-3 z-40 flex h-[60px] items-center justify-between gap-0.5 rounded-full px-1.5 md:hidden ${GLASS_DARK}`}
    >
      {NAV_LINKS.map((link) => {
        const isActive = active === link.label;
        return (
          <a
            key={link.label}
            href="#"
            aria-current={isActive ? "page" : undefined}
            onClick={(e) => {
              e.preventDefault();
              onSelect(link.label);
            }}
            className={`relative flex h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[9.5px] font-medium transition-all duration-300 ${
              isActive
                ? "bg-[linear-gradient(135deg,#f1dcc2,#c99a6b)] text-[#1f1b17] shadow-[0_6px_18px_rgba(201,154,107,0.45)]"
                : "text-white/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon name={link.icon} size={18} strokeWidth={isActive ? 2 : 1.6} />
            <span className="max-w-full truncate px-0.5">{link.label}</span>
          </a>
        );
      })}
    </nav>
  );
}

function LoginDialog({ open, onClose }) {
  const [mode, setMode] = useState("login");
  const [submitted, setSubmitted] = useState(false);
  const fieldClass =
    "mt-1.5 w-full rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm text-[#f5efe7] outline-none placeholder:text-white/35 focus:border-[#d9b38c] focus:ring-2 focus:ring-[#d9b38c]/15";

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-[#100e0c]/70 p-4 backdrop-blur-md">
      <button className="absolute inset-0 cursor-default" aria-label="بستن پنجره ورود" onClick={onClose} />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-dialog-title"
        className="hm-dialog-in relative z-10 w-full max-w-[420px] rounded-[28px] border border-white/15 bg-[linear-gradient(145deg,rgba(49,42,35,0.98),rgba(25,23,21,0.98))] p-6 text-[#f5efe7] shadow-[0_28px_90px_rgba(0,0,0,0.55)] sm:p-8"
        dir="rtl"
      >
        <button
          onClick={onClose}
          aria-label="بستن"
          className="absolute left-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-white/75 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Icon name="close" size={17} />
        </button>
        <p className="mb-2 text-xs font-medium text-[#d9b38c]">خانه‌نگار</p>
        <h2 id="account-dialog-title" className={`${HEADING} mb-5 text-2xl font-semibold text-[#fffaf3]`}>
          {mode === "login" ? "ورود به حساب کاربری" : "ساخت حساب کاربری"}
        </h2>
        <div className="mb-5 grid grid-cols-2 rounded-full border border-white/10 bg-black/20 p-1 text-sm">
          <button
            type="button"
            onClick={() => { setMode("login"); setSubmitted(false); }}
            className={`rounded-full py-2 transition-colors ${mode === "login" ? "bg-[linear-gradient(135deg,#f1dcc2,#c99a6b)] font-semibold text-[#211a14] shadow-md" : "text-white/60 hover:text-white"}`}
          >
            ورود
          </button>
          <button
            type="button"
            onClick={() => { setMode("register"); setSubmitted(false); }}
            className={`rounded-full py-2 transition-colors ${mode === "register" ? "bg-[linear-gradient(135deg,#f1dcc2,#c99a6b)] font-semibold text-[#211a14] shadow-md" : "text-white/60 hover:text-white"}`}
          >
            ثبت‌نام
          </button>
        </div>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
          }}
        >
          {mode === "register" && (
            <label className="block text-xs text-[#e8d9c8]">
              نام و نام خانوادگی
              <input required autoComplete="name" className={fieldClass} placeholder="نام شما" />
            </label>
          )}
          <label className="block text-xs text-[#e8d9c8]">
            شماره موبایل
            <input required type="tel" autoComplete="tel" dir="ltr" className={`${fieldClass} text-left`} placeholder="0912 000 0000" />
          </label>
          <label className="block text-xs text-[#e8d9c8]">
            رمز عبور
            <input required type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} className={fieldClass} placeholder="رمز عبور" />
          </label>
          <button type="submit" className="w-full rounded-full bg-[linear-gradient(135deg,#f1dcc2,#c99a6b)] py-3 text-sm font-bold text-[#211a14] shadow-[0_8px_24px_rgba(201,154,107,0.2)] transition-all hover:-translate-y-0.5 hover:brightness-105">
            {mode === "login" ? "ورود به حساب" : "ایجاد حساب"}
          </button>
        </form>
        <p role="status" className="mt-4 rounded-2xl border border-[#d9b38c]/15 bg-[#d9b38c]/[0.08] p-3 text-xs leading-6 text-[#d8c6b1]">
          {submitted
            ? "فرم آماده است؛ برای ورود و ثبت‌نام واقعی باید سرویس احراز هویت به سایت متصل شود."
            : "ورود و ثبت‌نام پس از اتصال سرویس احراز هویت فعال خواهد شد."}
        </p>
      </section>
    </div>
  );
}

/* ---------------- Page ---------------- */
export default function Home() {
  const [activeNav, setActiveNav] = useState("خانه");
  const [activeQuick, setActiveQuick] = useState("خانه");
  const [slide, setSlide] = useState(0);
  const [loginOpen, setLoginOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchFeedback, setSearchFeedback] = useState("");

  const project = PROJECTS[slide];
  const pad = (n) => String(n).padStart(2, "0");
  const next = () => setSlide((s) => (s + 1) % PROJECTS.length);
  const prev = () => setSlide((s) => (s - 1 + PROJECTS.length) % PROJECTS.length);
  const handleSearch = (event) => {
    event.preventDefault();
    const term = searchTerm.trim().toLocaleLowerCase("fa");
    if (!term) {
      setSearchFeedback("نام منطقه یا ویژگی ملک را وارد کنید.");
      return;
    }

    const matchIndex = PROJECTS.findIndex((item) =>
      `${item.title} ${item.text}`.toLocaleLowerCase("fa").includes(term)
    );
    if (matchIndex === -1) {
      setSearchFeedback("ملکی با این مشخصات در فهرست فعلی پیدا نشد.");
      return;
    }

    setSlide(matchIndex);
    setActiveNav("خرید ملک");
    setSearchFeedback(`ملک مرتبط پیدا شد: ${PROJECTS[matchIndex].title}`);
  };

  return (
    <div dir="rtl" className="relative isolate min-h-screen w-full overflow-x-hidden bg-[#14110e] pb-[88px] font-['Vazirmatn',system-ui,sans-serif] text-[#2a2926] antialiased md:pb-0">
      <style>{css}</style>

      {/* Whole-page background (also behind the mobile bottom nav) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-20 bg-cover bg-[position:65%_top] brightness-[0.85] md:bg-[position:70%_center]"
        style={{ backgroundImage: `url(${IMAGES.hero})` }}
      />
      <div aria-hidden="true" className="hm-overlay fixed inset-0 -z-10" />

      <div className="relative min-h-screen w-full">
        {/* ================= Frame ================= */}
        <main className="relative z-10 flex min-h-[calc(100svh-88px)] w-full flex-col md:min-h-screen lg:h-screen">

          {/* ---------- Header ---------- */}
          <header className="flex items-center justify-between gap-3 px-4 pt-[max(16px,env(safe-area-inset-top))] md:grid md:grid-cols-[1fr_auto_1fr] md:px-6 md:pt-5">
            <a href="#" aria-label="خانه‌نگار، صفحه اصلی" className="flex items-center gap-2.5 lg:gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#f5efe7] text-[#2a2926] shadow-md">
                <Icon name="building" size={20} />
              </span>
              <span className="whitespace-nowrap text-sm font-bold text-[#f5efe7] md:text-base">
                خانه‌نگار
              </span>
            </a>

            <nav aria-label="منوی اصلی" className={`hidden gap-1 rounded-full p-1.5 md:flex ${GLASS}`}>
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href="#"
                  aria-current={activeNav === link.label ? "page" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveNav(link.label);
                  }}
                  className={`rounded-full px-3.5 py-2 text-[13px] transition-colors duration-300 lg:px-5 ${
                    activeNav === link.label ? "bg-[#2a2926] text-white" : "hover:bg-white/60"
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="relative flex items-center justify-end gap-2 md:gap-3">
              <button
                type="button"
                aria-label="جستجو"
                title="جستجوی ملک"
                aria-expanded={searchOpen}
                aria-controls="property-search-panel"
                onClick={() => {
                  setSearchOpen((isOpen) => !isOpen);
                  setLoginOpen(false);
                  setSearchFeedback("");
                }}
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-transform hover:scale-105 ${GLASS}`}
              >
                <Icon name="search" size={17} />
              </button>
              {searchOpen && (
                <form
                  id="property-search-panel"
                  role="search"
                  onSubmit={handleSearch}
                  className="hm-search-in absolute left-0 top-full z-[60] mt-3 w-[min(290px,calc(100vw-32px))] rounded-[22px] border border-white/15 bg-[linear-gradient(145deg,rgba(49,42,35,0.98),rgba(25,23,21,0.98))] p-3 shadow-[0_20px_55px_rgba(0,0,0,0.5)] backdrop-blur-2xl"
                >
                  <label htmlFor="property-search-input" className="mb-2 block px-1 text-[11px] font-medium text-[#d9b38c]">
                    جستجوی ملک
                  </label>
                  <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] p-1.5 transition-colors focus-within:border-[#d9b38c]/60">
                    <input
                      id="property-search-input"
                      type="search"
                      autoFocus
                      value={searchTerm}
                      onChange={(event) => {
                        setSearchTerm(event.target.value);
                        setSearchFeedback("");
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") setSearchOpen(false);
                      }}
                      placeholder="مثلاً زعفرانیه، ویلا..."
                      className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-xs text-[#fffaf3] outline-none placeholder:text-white/40"
                    />
                    <button
                      type="submit"
                      aria-label="اجرای جستجو"
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#f1dcc2,#c99a6b)] text-[#211a14] transition-transform hover:scale-105"
                    >
                      <Icon name="search" size={15} />
                    </button>
                  </div>
                  <p aria-live="polite" className={`px-1 pt-2 text-[10px] leading-5 ${searchFeedback ? "text-[#f1dcc2]" : "text-white/45"}`}>
                    {searchFeedback || "جستجو بین ملک‌های نمایش‌داده‌شده"}
                  </p>
                </form>
              )}
              <button
                type="button"
                aria-label="ورود و ثبت‌نام"
                title="ورود و ثبت‌نام"
                onClick={() => {
                  setLoginOpen(true);
                  setSearchOpen(false);
                }}
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-transform hover:scale-105 ${GLASS}`}
              >
                <Icon name="user" size={18} />
              </button>
            </div>
          </header>

          {/* ---------- Content ---------- */}
          <section className="flex flex-1 flex-col justify-start gap-4 pt-8 sm:gap-6 md:justify-between md:pt-8 lg:gap-4 lg:pt-6">
            {/* Hero */}
            <div className="flex flex-col gap-5 px-5 sm:px-4 sm:flex-row sm:items-start sm:justify-between md:pl-[104px] md:pr-6">
              <div className="max-w-[520px]">
                <p className="mb-3 text-[10px] text-white/70 sm:text-[11px]">
                  خرید و فروش <span className="mx-1.5">—</span> اجاره ملک
                  <span className="mx-1.5">—</span> مشاوره تخصصی
                </p>
                <h1
                  className={`${HEADING} mb-4 font-light leading-[1.12] text-[#f5efe7] drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] [font-size:clamp(2.45rem,min(12vw,9vh),4.5rem)] sm:[font-size:clamp(2.5rem,min(5.6vw,9vh),4.5rem)]`}
                >
                  خانه‌ی دلخواهتان
                  <br />
                  را <span className="text-[#d9b38c]">پیدا کنید</span>
                </h1>
                <p className="mb-5 max-w-[310px] text-sm leading-7 text-white/80">
                  برای خرید، فروش یا اجاره‌ی ملک، با اطلاعات شفاف و همراهی مشاوران ما انتخاب مطمئن‌تری داشته باشید.
                </p>
                <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                  <a
                    href="#"
                    className="inline-flex items-center gap-3 rounded-full bg-[#f5efe7] px-5 py-3.5 text-[13px] text-[#2a2926] shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-white sm:px-6"
                  >
                    جستجوی ملک <Icon name="arrowLeft" size={15} />
                  </a>
                  <button className="group inline-flex items-center gap-3 text-[13px] text-[#f5efe7]">
                    <span className="grid h-10 w-10 place-items-center rounded-full border-[1.5px] border-white/80 transition-colors duration-300 group-hover:bg-[#f5efe7] group-hover:text-[#2a2926]">
                      <Icon name="message" size={18} />
                    </span>
                    مشاوره با کارشناس
                  </button>
                </div>
              </div>

              <ul className="hidden flex-wrap gap-x-4 gap-y-1 text-[10px] leading-relaxed sm:flex text-white/85 sm:border-r sm:border-white/40 sm:pr-3 sm:leading-[2] md:block">
                <li>قیمت‌گذاری شفاف</li>
                <li>بازدید حضوری</li>
                <li>مشاور اختصاصی</li>
                <li>معامله مطمئن</li>
              </ul>
            </div>

            {/* Keep only a small breathing space before the project card on mobile. */}
            <div aria-hidden="true" className="h-[10vw] max-h-[42px] lg:hidden" />

            {/* ---------- Bottom cards ---------- */}
            <div className="grid grid-cols-1 gap-3 px-3 pb-3 md:grid-cols-2 md:gap-4 md:px-6 md:pb-6 lg:grid-cols-[1.3fr_1.25fr_0.6fr] lg:items-end lg:pb-5">
              {/* Featured project */}
              <article
                className={`grid grid-cols-1 gap-4 rounded-[22px] p-2.5 sm:grid-cols-[42%_1fr] md:col-span-2 lg:col-span-1 ${GLASS_DARK}`}
              >
                <div className="relative min-h-[190px] overflow-hidden rounded-[18px] sm:min-h-[150px]">
                  <img
                    key={project.image}
                    src={project.image}
                    alt={project.title}
                    className="absolute inset-0 h-full w-full animate-[hmFade_0.5s_ease] object-cover"
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-[rgba(246,242,237,0.85)] px-2.5 py-1 text-[9px] uppercase tracking-[0.2em]">
                    ملک ویژه
                  </span>
                  <div className="absolute bottom-2.5 left-2.5 flex rounded-full bg-[rgba(246,242,237,0.75)] p-0.5 backdrop-blur-md">
                    <img src={IMAGES.avatar1} alt="مشاور فروش" className="h-7 w-7 rounded-full border-2 border-white object-cover" />
                    <img src={IMAGES.avatar2} alt="مشاور فروش" className="-ml-2 h-7 w-7 rounded-full border-2 border-white object-cover" />
                    <button aria-label="دریافت اطلاعات ملک" className="-ml-2 grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-white/90">
                      <Icon name="plus" size={13} />
                    </button>
                  </div>
                </div>

                <div className="flex min-w-0 flex-col px-1.5 pb-1 pt-1 sm:py-2 sm:pl-0 sm:pr-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 key={project.title} className={`${HEADING} animate-[hmFade_0.5s_ease] text-lg font-normal text-white`}>
                      {project.title}
                    </h2>
                    <span className="whitespace-nowrap text-[11px] text-white/60">
                      {pad(slide + 1)} / {pad(PROJECTS.length)}
                    </span>
                  </div>
                  <p className="my-2.5 max-w-[260px] text-xs leading-relaxed text-white/70">{project.text}</p>
                  <a href="#" className="inline-flex w-fit items-center gap-2 text-xs font-medium text-[#e8c9a4] transition-colors hover:text-white">
                    مشاهده جزئیات ملک <Icon name="arrowLeft" size={13} />
                  </a>

                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <div role="tablist" aria-label="املاک ویژه" className="flex gap-1.5">
                      {PROJECTS.map((p, i) => (
                        <button
                          key={p.title}
                          role="tab"
                          aria-selected={i === slide}
                          aria-label={p.title}
                          onClick={() => setSlide(i)}
                          className={`h-[3px] rounded-full transition-all duration-300 ${
                            i === slide ? "w-6 bg-[#e8c9a4]" : "w-3.5 bg-white/25"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={prev}
                        aria-label="ملک قبلی"
                        className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition-all hover:scale-105 hover:bg-white/20"
                      >
                        <Icon name="arrowLeft" size={15} />
                      </button>
                      <button
                        onClick={next}
                        aria-label="ملک بعدی"
                        className="grid h-9 w-9 place-items-center rounded-full bg-[#f5efe7] text-[#1f1b17] transition-transform hover:scale-105"
                      >
                        <Icon name="arrowRight" size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>

              {/* Stats */}
              <div className={`grid grid-cols-3 divide-x divide-x-reverse divide-white/15 rounded-[22px] px-1 py-5 text-white lg:py-6 ${GLASS_DARK}`}>
                {STATS.map((s) => (
                  <div key={s.label} className="flex flex-col gap-1.5 px-3 sm:px-5">
                    <Icon name={s.icon} size={21} strokeWidth={1.4} className="text-[#e8c9a4]" />
                    <strong className={`${HEADING} mt-2 text-lg font-normal sm:text-xl`}>{s.value}</strong>
                    <span className="text-[10.5px] text-white/65 sm:text-[11px]">{s.label}</span>
                  </div>
                ))}
              </div>

              {/* Vision CTA */}
              <a
                href="#"
                className={`flex min-h-[170px] flex-col rounded-[22px] p-4 text-white transition-transform duration-300 hover:-translate-y-1 md:min-h-full lg:min-h-[180px] ${GLASS_DARK}`}
              >
                <div className="mb-auto flex items-start justify-between">
                  <img src={IMAGES.vision} alt="" loading="lazy" className="h-11 w-11 rounded-full border-2 border-white/40 object-cover" />
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#111]">
                    <Icon name="arrowUpRight" size={15} />
                  </span>
                </div>
                <h3 className={`${HEADING} mb-1.5 mt-5 text-base font-normal leading-tight`}>
                  برای خرید یا فروش
                  <br />
                  روی ما حساب کنید
                </h3>
                <p className="mb-3 max-w-[150px] text-[11px] leading-normal text-white/70">
                  از اولین بازدید تا انجام معامله همراه شما هستیم.
                </p>
                <span className="block h-0.5 rounded-full bg-[linear-gradient(90deg,#fff_40%,rgba(255,255,255,0.2)_40%)]" />
              </a>
            </div>
          </section>
        </main>

        {/* Circular quick menu (replaces the old side rail) */}
        <RadialMenu active={activeQuick} onSelect={setActiveQuick} />
      </div>

      {/* Mobile bottom navigation */}
      <BottomNav active={activeNav} onSelect={setActiveNav} />
      <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
}

/* ---------------- Only what Tailwind can't do cleanly ---------------- */
const css = `
/* Hero overlay (dusk): darker warm tones. RTL — text sits on the right */
.hm-overlay{
  background:
    linear-gradient(180deg,
      rgba(20,17,14,.88) 0%,
      rgba(20,17,14,.78) 30%,
      rgba(20,17,14,.5) 50%,
      rgba(20,17,14,.3) 68%,
      rgba(20,17,14,.55) 100%);
}
@media (min-width:1024px){
  .hm-overlay{
    background:
      linear-gradient(270deg,
        rgba(20,17,14,.9) 0%,
        rgba(20,17,14,.72) 28%,
        rgba(20,17,14,.35) 50%,
        rgba(20,17,14,.08) 70%),
      linear-gradient(180deg,
        rgba(20,17,14,.45) 0%,
        rgba(20,17,14,0) 25%,
        rgba(20,17,14,.4) 100%);
  }
}

/* Soft halo so the quick-menu trigger stands out on the dark photo */
.hm-glow::after{
  content:"";position:absolute;inset:-6px;border-radius:9999px;
  border:1px solid rgba(255,255,255,.28);
  box-shadow:0 0 24px rgba(232,201,164,.35);
  pointer-events:none;
}
/* Fallback when backdrop-filter is unsupported */
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){
  .hm-bottomnav{background:rgba(28,24,20,.9);}
}

@keyframes hmSearchIn{
  from{opacity:0;transform:translateY(-7px) scale(.96)}
  to{opacity:1;transform:translateY(0) scale(1)}
}
@keyframes hmDialogIn{
  from{opacity:0;transform:translateY(10px) scale(.98)}
  to{opacity:1;transform:translateY(0) scale(1)}
}
.hm-search-in{animation:hmSearchIn .2s cubic-bezier(.2,.8,.2,1) both;transform-origin:top left}
.hm-dialog-in{animation:hmDialogIn .24s cubic-bezier(.2,.8,.2,1) both}
@keyframes hmFade{ from{opacity:0} to{opacity:1} }

@media (prefers-reduced-motion:reduce){
  *{animation:none !important;transition:none !important;}
}
`;
