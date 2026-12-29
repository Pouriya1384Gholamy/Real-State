import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import heroDayImage from "../../assets/home-hero-day.jpg";
import heroImage from "../../assets/home-hero.jpg";
import visionImage from "../../assets/vision.jpg";
import consultantOneImage from "../../assets/consultant-1.jpg";
import consultantTwoImage from "../../assets/consultant-2.jpg";
import apartmentImage from "../../assets/featured-apartment.jpg";
import saadatabadImage from "../../assets/featured-saadatabad.jpg";

/* ============================================================
   Home.jsx — خانه‌نگار (React + Tailwind CSS)
   - حالت روشن / تیره با دکمه در هدر (ذخیره در localStorage)
   - تصویر پس‌زمینه با تغییر تم عوض می‌شود (روز / شب)
   - پالت گرم کرم، قهوه‌ای و برنز
   - نسخه موبایل خلوت‌تر
   - نوار ناوبری شناور موبایل با انیمیشن و دکمه منوی سریع در سمت چپش
   ============================================================ */

const IMAGES = {
  heroLight: heroDayImage,
  heroDark: heroImage,
  hero: heroImage,
  vision: visionImage,
  avatar1: consultantOneImage,
  avatar2: consultantTwoImage,
};

const NAV_LINKS = [
  { label: "خانه", mobileLabel: "خانه", icon: "home" },
  { label: "آگهی‌های املاک", mobileLabel: "املاک", icon: "building" },
  { label: "مشاوران ما", mobileLabel: "مشاوران", icon: "users" },
  { label: "مجله املاک", mobileLabel: "مجله", icon: "layers" },
  { label: "تماس با ما", mobileLabel: "تماس", icon: "mail" },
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
  { title: "آپارتمان مدرن در زعفرانیه", text: "۱۴۵ متر، ۳ خواب، نوساز و خوش‌نقشه", image: apartmentImage },
  { title: "ویلای دنج در کردان", text: "۳۲۰ متر زمین، استخر اختصاصی و چشم‌انداز باز", image: heroImage },
  { title: "واحد نورگیر در سعادت‌آباد", text: "۱۱۰ متر، ۲ خواب، دسترسی عالی و امکانات کامل", image: saadatabadImage },
];

const STATS = [
  { icon: "building", value: "۲۵۰+", label: "ملک فعال" },
  { icon: "users", value: "۱۲۰+", label: "معامله موفق" },
  { icon: "globe", value: "۱۵+", label: "سال تجربه" },
];

const HEADING = "font-['Vazirmatn',sans-serif]";

/* ---------------- Theme tokens ----------------
   Warm ivory, espresso and bronze
-------------------------------------------------- */
const THEMES = {
  light: {
    page: "bg-[#f3eee6] text-[#41372e]",
    overlay: "hm-overlay-light",
    heading: "text-[#30251d]",
    body: "text-[#51463b]",
    muted: "text-[#796a5a]",
    accentText: "text-[#9a6945]",
    glass:
      "bg-[#fbf8f2]/80 backdrop-blur-xl backdrop-saturate-150 border border-white/75 shadow-[0_10px_30px_rgba(58,42,28,0.10)]",
    card:
      "bg-[#fbf8f2]/85 backdrop-blur-xl backdrop-saturate-150 border border-white/80 shadow-[0_14px_36px_rgba(58,42,28,0.13)]",
    iconBtn: "text-[#49382a]",
    logo: "bg-[#39291f] text-[#fffaf2]",
    logoText: "text-[#39291f]",
    navActive: "bg-[#39291f] text-[#fffaf2]",
    navIdle: "text-[#51463b] hover:bg-[#9a6945]/[0.08]",
    primaryBtn: "bg-[#39291f] text-[#fffaf2] hover:bg-[#503b2b] shadow-[0_10px_24px_rgba(57,41,31,0.22)]",
    ghostRing: "border-[#76583f]/50 text-[#49382a] group-hover:bg-[#39291f] group-hover:text-white",
    ghostText: "text-[#49382a]",
    accentFill: "bg-[#a8734c] text-white",
    chip: "bg-[#fbf8f2]/90 text-[#49382a]",
    dotActive: "bg-[#a8734c]",
    dotIdle: "bg-[#624a37]/20",
    arrowIdle: "border border-[#624a37]/15 bg-[#fbf8f2] text-[#49382a] hover:bg-[#eee5d9]",
    arrowMain: "bg-[#39291f] text-[#fffaf2]",
    divide: "divide-[#624a37]/10",
    border: "border-[#624a37]/20",
    panel: "bg-[#fbf8f2] text-[#30251d] border border-[#76583f]/12 shadow-[0_20px_55px_rgba(58,42,28,0.2)]",
    field:
      "border border-[#76583f]/15 bg-[#f7f1e8] text-[#30251d] placeholder:text-[#9b8a78] focus:border-[#a8734c] focus:ring-2 focus:ring-[#a8734c]/15",
    note: "border border-[#a8734c]/15 bg-[#a8734c]/[0.07] text-[#51463b]",
    segment: "border border-[#76583f]/10 bg-[#eee6da]",
    segmentIdle: "text-[#796a5a] hover:text-[#39291f]",
    backdrop: "bg-[#211811]/45",
    bottomNav:
      "bg-[#fbf8f2]/85 backdrop-blur-xl backdrop-saturate-150 border border-white/80 shadow-[0_14px_34px_rgba(58,42,28,0.18)]",
    bottomIndicator: "bg-[#39291f] shadow-[0_8px_18px_rgba(57,41,31,0.3)]",
    bottomActive: "text-[#fffaf2]",
    bottomIdle: "text-[#796a5a]",
    bottomPill: "bg-[#a8734c]/10",
    radialDisc: "border-[#76583f]/10 bg-[#fbf8f2]/85 shadow-[0_24px_60px_rgba(58,42,28,0.18)]",
    radialRing: "border-[#76583f]/15",
    radialItem: "border border-[#76583f]/10 bg-[#fbf8f2] text-[#49382a] hover:bg-[#eee5d9]",
    radialLabel: "text-[#39291f]",
    radialTrigger: "border-white bg-[#fbf8f2]/90 text-[#49382a] shadow-[0_12px_30px_rgba(58,42,28,0.2)]",
  },
  dark: {
    page: "bg-[#17120e] text-[#e9dfd2]",
    overlay: "hm-overlay-dark",
    heading: "text-[#fff8ee]",
    body: "text-[#e1d3c3]",
    muted: "text-[#b6a48f]",
    accentText: "text-[#ddb17f]",
    glass:
      "bg-[rgba(35,27,21,0.72)] backdrop-blur-xl backdrop-saturate-150 border border-[#f1dcc2]/15 shadow-[0_10px_30px_rgba(0,0,0,0.3)]",
    card:
      "bg-[rgba(31,24,19,0.78)] backdrop-blur-2xl backdrop-saturate-150 border border-[#f1dcc2]/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_40px_rgba(0,0,0,0.4)]",
    iconBtn: "text-[#f1e4d3]",
    logo: "bg-[#c29362] text-[#21170f]",
    logoText: "text-[#fff8ee]",
    navActive: "bg-[#c29362] text-[#21170f]",
    navIdle: "text-[#e1d3c3] hover:bg-white/[0.08]",
    primaryBtn: "bg-[#c29362] text-[#21170f] hover:bg-[#d6aa7c] shadow-[0_10px_24px_rgba(194,147,98,0.2)]",
    ghostRing: "border-white/50 text-[#fff8ee] group-hover:bg-[#c29362] group-hover:text-[#21170f]",
    ghostText: "text-[#fff8ee]",
    accentFill: "bg-[#c29362] text-[#21170f]",
    chip: "bg-[#211a15]/85 text-[#f1e4d3]",
    dotActive: "bg-[#ddb17f]",
    dotIdle: "bg-white/20",
    arrowIdle: "border border-[#f1dcc2]/15 bg-white/[0.06] text-[#f1e4d3] hover:bg-white/[0.12]",
    arrowMain: "bg-[#c29362] text-[#21170f]",
    divide: "divide-white/10",
    border: "border-[#f1dcc2]/25",
    panel: "bg-[#211a15] text-[#fff8ee] border border-[#f1dcc2]/12 shadow-[0_20px_55px_rgba(0,0,0,0.55)]",
    field:
      "border border-[#f1dcc2]/12 bg-white/[0.05] text-[#fff8ee] placeholder:text-white/35 focus:border-[#c29362] focus:ring-2 focus:ring-[#c29362]/15",
    note: "border border-[#c29362]/20 bg-[#c29362]/[0.08] text-[#e1d3c3]",
    segment: "border border-[#f1dcc2]/10 bg-black/20",
    segmentIdle: "text-white/60 hover:text-white",
    backdrop: "bg-[#100b07]/75",
    bottomNav:
      "bg-[rgba(29,22,17,0.82)] backdrop-blur-xl backdrop-saturate-150 border border-[#f1dcc2]/12 shadow-[0_16px_38px_rgba(0,0,0,0.45)]",
    bottomIndicator: "bg-[#c29362] shadow-[0_8px_18px_rgba(194,147,98,0.3)]",
    bottomActive: "text-[#21170f]",
    bottomIdle: "text-[#b6a48f]",
    bottomPill: "bg-[#c29362]/15",
    radialDisc: "border-[#f1dcc2]/10 bg-[rgba(31,24,19,0.82)] shadow-[0_24px_60px_rgba(0,0,0,0.5)]",
    radialRing: "border-[#f1dcc2]/20",
    radialItem: "border border-[#f1dcc2]/15 bg-white/10 text-[#fff8ee] hover:bg-white/20",
    radialLabel: "text-[#fff8ee]",
    radialTrigger: "border-[#f1dcc2]/30 bg-[rgba(31,24,19,0.82)] text-[#fff8ee] shadow-[0_12px_30px_rgba(0,0,0,0.4)]",
  },
};

/* ---------------- Icons (inline SVG) ---------------- */
const ICONS = {
  home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  dots: (
    <>
      <circle cx="7" cy="7" r="2" />
      <circle cx="17" cy="7" r="2" />
      <circle cx="7" cy="17" r="2" />
      <circle cx="17" cy="17" r="2" />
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
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </>
  ),
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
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
function useTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    const saved = window.localStorage.getItem("khanehnegar-theme");
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  useEffect(() => {
    window.localStorage.setItem("khanehnegar-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);
  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  return [theme, toggle];
}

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

/* ---------------- Theme toggle ---------------- */
function ThemeToggle({ theme, onToggle, t }) {
  const isDark = theme === "dark";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? "فعال‌سازی حالت روشن" : "فعال‌سازی حالت تیره"}
      title={isDark ? "حالت روشن" : "حالت تیره"}
      className={`relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full transition-transform hover:scale-105 ${t.glass} ${t.iconBtn}`}
    >
      <span className={`absolute transition-all duration-500 ${isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"}`}>
        <Icon name="sun" size={18} />
      </span>
      <span className={`absolute transition-all duration-500 ${isDark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"}`}>
        <Icon name="moon" size={17} />
      </span>
    </button>
  );
}

/* ---------------- Radial (circular) menu ----------------
   Mobile: docked to the left of the floating bottom nav.
   Tablet & desktop: left edge, vertically centred.
---------------------------------------------------------- */
function RadialMenu({ active, onSelect, t }) {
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
      {open && (
        <button
          aria-label="بستن منوی سریع"
          onClick={() => setOpen(false)}
          className={`hm-fade-in fixed inset-0 z-40 cursor-default backdrop-blur-[3px] md:bg-transparent md:backdrop-blur-none ${t.backdrop}`}
        />
      )}

      <div className="fixed bottom-[calc(12px+env(safe-area-inset-bottom))] left-3 z-50 md:absolute md:bottom-auto md:left-6 md:top-1/2 md:-translate-y-1/2">
        <div
          className="relative h-[64px] w-[64px] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] md:h-[56px] md:w-[56px]"
          style={{ transform: open ? `translate(${shift.x}px, ${shift.y}px)` : "translate(0,0)" }}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border backdrop-blur-2xl transition-all duration-500 ${t.radialDisc} ${
              open ? "h-[250px] w-[250px] opacity-100" : "h-[56px] w-[56px] opacity-0"
            }`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 top-1/2 h-[184px] w-[184px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed transition-all duration-500 ${t.radialRing} ${
              open ? "scale-100 opacity-100" : "scale-50 opacity-0"
            }`}
          />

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
                      isActive ? `${t.accentFill} shadow-lg` : t.radialItem
                    }`}
                  >
                    <Icon name={item.icon} size={18} />
                    <span className={`pointer-events-none absolute -bottom-5 whitespace-nowrap text-[10px] font-medium opacity-0 transition-opacity group-hover:opacity-100 ${t.radialLabel}`}>
                      {item.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <button
            aria-label={open ? "بستن منوی سریع" : "باز کردن منوی سریع"}
            aria-expanded={open}
            aria-controls="radial-items"
            onClick={() => setOpen((o) => !o)}
            className={`relative z-10 grid h-[64px] w-[64px] place-items-center rounded-[22px] border backdrop-blur-xl transition-all duration-300 active:scale-95 md:h-[56px] md:w-[56px] md:rounded-full md:hover:scale-105 ${t.radialTrigger}`}
          >
            <span className={`transition-transform duration-500 ${open ? "rotate-90" : "rotate-0"}`}>
              <Icon name={open ? "close" : "dots"} size={20} strokeWidth={1.9} />
            </span>
          </button>
        </div>
      </div>
    </>
  );
}

/* ---------------- Mobile bottom navigation ----------------
   Floating rounded bar with side margins; the quick-menu button
   sits on its left. A pill slides to the tapped item, whose icon
   pops and whose label animates in.
------------------------------------------------------------ */
function BottomNav({ active, onSelect, t }) {
  const index = Math.max(0, NAV_LINKS.findIndex((l) => l.label === active));
  const [tapped, setTapped] = useState(null);
  const width = 100 / NAV_LINKS.length;

  return (
    <nav
      aria-label="منوی اصلی"
      className={`fixed bottom-[calc(12px+env(safe-area-inset-bottom))] left-[88px] right-3 z-40 h-[72px] rounded-[24px] p-1.5 md:hidden ${t.bottomNav}`}
    >
      <div className="relative flex h-full items-stretch">
        {/* sliding indicator (RTL: first item is on the right) */}
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 rounded-[16px] transition-[right] duration-500 ease-[cubic-bezier(.34,1.4,.5,1)] ${t.bottomIndicator}`}
          style={{ width: `${width}%`, right: `${index * width}%` }}
        />
        {NAV_LINKS.map((link, i) => {
          const isActive = i === index;
          const isPropertiesLink = link.label === "آگهی‌های املاک";
          const className = `relative z-10 flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[18px] transition-colors duration-300 active:scale-95 ${
            isActive ? t.bottomActive : t.bottomIdle
          }`;

          if (isPropertiesLink) {
            return (
              <Link
                key={link.label}
                to="/properties"
                aria-current={isActive ? "page" : undefined}
                aria-label={link.label}
                title={link.label}
                onClick={() => {
                  onSelect(link.label);
                  setTapped(link.label + Date.now());
                }}
                className={className}
              >
                <span
                  key={isActive ? tapped || "active" : "idle"}
                  className={`grid h-7 w-10 place-items-center rounded-full transition-colors duration-300 ${isActive ? `hm-pop ${t.bottomPill}` : ""}`}
                >
                  <Icon name={link.icon} size={20} strokeWidth={isActive ? 2 : 1.6} />
                </span>
                <span
                  className={`max-w-full truncate px-0.5 text-[9px] leading-4 sm:text-[10px] ${
                    isActive ? "font-bold" : "font-medium opacity-85"
                  }`}
                >
                  {link.mobileLabel}
                </span>
              </Link>
            );
          }

          return (
            <a
              key={link.label}
              href="#"
              aria-current={isActive ? "page" : undefined}
              aria-label={link.label}
              onClick={(e) => {
                e.preventDefault();
                onSelect(link.label);
                setTapped(link.label + Date.now());
              }}
              title={link.label}
              className={`relative z-10 flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[18px] transition-colors duration-300 active:scale-95 ${
                isActive ? t.bottomActive : t.bottomIdle
              }`}
            >
              <span
                key={isActive ? tapped || "active" : "idle"}
                className={`grid h-7 w-10 place-items-center rounded-full transition-colors duration-300 ${isActive ? `hm-pop ${t.bottomPill}` : ""}`}
              >
                <Icon name={link.icon} size={20} strokeWidth={isActive ? 2 : 1.6} />
              </span>
              <span
                className={`max-w-full truncate px-0.5 text-[9px] leading-4 sm:text-[10px] ${
                  isActive ? "font-bold" : "font-medium opacity-85"
                }`}
              >
                {link.mobileLabel}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}

/* ---------------- Login dialog ---------------- */
function LoginDialog({ open, onClose, t }) {
  const [mode, setMode] = useState("login");
  const [submitted, setSubmitted] = useState(false);
  const fieldClass = `mt-1.5 w-full rounded-2xl px-4 py-3 text-sm outline-none transition-colors ${t.field}`;

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const tab = (value, label) => (
    <button
      type="button"
      onClick={() => {
        setMode(value);
        setSubmitted(false);
      }}
      className={`rounded-full py-2 transition-colors ${mode === value ? `${t.primaryBtn} font-semibold` : t.segmentIdle}`}
    >
      {label}
    </button>
  );

  return (
    <div className={`fixed inset-0 z-[70] grid place-items-center p-4 backdrop-blur-md ${t.backdrop}`}>
      <button className="absolute inset-0 cursor-default" aria-label="بستن پنجره ورود" onClick={onClose} />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-dialog-title"
        className={`hm-dialog-in relative z-10 w-full max-w-[420px] rounded-[28px] p-6 sm:p-8 ${t.panel}`}
        dir="rtl"
      >
        <button
          onClick={onClose}
          aria-label="بستن"
          className={`absolute left-4 top-4 grid h-9 w-9 place-items-center rounded-full transition-colors ${t.arrowIdle}`}
        >
          <Icon name="close" size={17} />
        </button>
        <p className={`mb-2 text-xs font-medium ${t.accentText}`}>خانه‌نگار</p>
        <h2 id="account-dialog-title" className={`${HEADING} mb-5 text-2xl font-semibold`}>
          {mode === "login" ? "ورود به حساب کاربری" : "ساخت حساب کاربری"}
        </h2>
        <div className={`mb-5 grid grid-cols-2 rounded-full p-1 text-sm ${t.segment}`}>
          {tab("login", "ورود")}
          {tab("register", "ثبت‌نام")}
        </div>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
          }}
        >
          {mode === "register" && (
            <label className={`block text-xs ${t.muted}`}>
              نام و نام خانوادگی
              <input required autoComplete="name" className={fieldClass} placeholder="نام شما" />
            </label>
          )}
          <label className={`block text-xs ${t.muted}`}>
            شماره موبایل
            <input required type="tel" autoComplete="tel" dir="ltr" className={`${fieldClass} text-left`} placeholder="0912 000 0000" />
          </label>
          <label className={`block text-xs ${t.muted}`}>
            رمز عبور
            <input
              required
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              className={fieldClass}
              placeholder="رمز عبور"
            />
          </label>
          <button type="submit" className={`w-full rounded-full py-3 text-sm font-bold transition-all hover:-translate-y-0.5 ${t.primaryBtn}`}>
            {mode === "login" ? "ورود به حساب" : "ایجاد حساب"}
          </button>
        </form>
        <p role="status" className={`mt-4 rounded-2xl p-3 text-xs leading-6 ${t.note}`}>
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
  const [theme, toggleTheme] = useTheme();
  const t = THEMES[theme];
  const isDark = theme === "dark";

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
    <div
      dir="rtl"
      className={`relative isolate min-h-screen w-full overflow-x-hidden pb-[96px] font-['Vazirmatn',system-ui,sans-serif] antialiased transition-colors duration-500 md:pb-0 ${t.page}`}
    >
      <style>{css}</style>

      {/* Separate day and night images cross-fade with the selected theme. */}
      <div aria-hidden="true" className="fixed inset-0 -z-20">
        <div
          className={`hm-hero-light absolute inset-0 bg-cover bg-[position:30%_center] transition-opacity duration-700 md:bg-center ${isDark ? "opacity-0" : "opacity-100"}`}
          style={{ backgroundImage: `url(${IMAGES.heroLight})` }}
        />
        <div
          className={`hm-hero-dark absolute inset-0 bg-cover bg-[position:30%_center] transition-opacity duration-700 md:bg-center ${isDark ? "opacity-100" : "opacity-0"}`}
          style={{ backgroundImage: `url(${IMAGES.heroDark})` }}
        />
      </div>
      <div aria-hidden="true" className={`fixed inset-0 -z-10 transition-opacity duration-700 ${t.overlay}`} />

      <div className="relative min-h-screen w-full">
        <main className="relative z-10 flex min-h-[calc(100svh-96px)] w-full flex-col md:min-h-screen lg:h-screen">
          {/* ---------- Header ---------- */}
          <header className="flex items-center justify-between gap-3 px-4 pt-[max(14px,env(safe-area-inset-top))] md:grid md:grid-cols-[1fr_auto_1fr] md:px-6 md:pt-5">
            <a href="#" aria-label="خانه‌نگار، صفحه اصلی" className="flex items-center gap-2.5">
              <span className={`grid h-10 w-10 place-items-center rounded-2xl shadow-md transition-colors ${t.logo}`}>
                <Icon name="building" size={20} />
              </span>
              <span className={`whitespace-nowrap text-base font-bold ${t.logoText}`}>خانه‌نگار</span>
            </a>

            <nav aria-label="منوی اصلی" className={`hidden gap-1 rounded-full p-1.5 md:flex ${t.glass}`}>
              {NAV_LINKS.map((link) => (
                link.label === "آگهی‌های املاک" ? (
                  <Link
                    key={link.label}
                    to="/properties"
                    aria-current={activeNav === link.label ? "page" : undefined}
                    onClick={() => setActiveNav(link.label)}
                    className={`rounded-full px-3.5 py-2 text-[13px] transition-colors duration-300 lg:px-5 ${
                      activeNav === link.label ? t.navActive : t.navIdle
                    }`}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    key={link.label}
                    href="#"
                    aria-current={activeNav === link.label ? "page" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveNav(link.label);
                    }}
                    className={`rounded-full px-3.5 py-2 text-[13px] transition-colors duration-300 lg:px-5 ${
                      activeNav === link.label ? t.navActive : t.navIdle
                    }`}
                  >
                    {link.label}
                  </a>
                )
              ))}
            </nav>

            <div className="relative flex items-center justify-end gap-2">
              <ThemeToggle theme={theme} onToggle={toggleTheme} t={t} />
              <button
                type="button"
                aria-label="جستجو"
                title="جستجوی ملک"
                aria-expanded={searchOpen}
                aria-controls="property-search-panel"
                onClick={() => {
                  setSearchOpen((o) => !o);
                  setLoginOpen(false);
                  setSearchFeedback("");
                }}
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-transform hover:scale-105 ${t.glass} ${t.iconBtn}`}
              >
                <Icon name="search" size={17} />
              </button>
              {searchOpen && (
                <form
                  id="property-search-panel"
                  role="search"
                  onSubmit={handleSearch}
                  className={`hm-search-in absolute left-0 top-full z-[60] mt-3 w-[min(290px,calc(100vw-32px))] rounded-[22px] p-3 ${t.panel}`}
                >
                  <label htmlFor="property-search-input" className={`mb-2 block px-1 text-[11px] font-medium ${t.accentText}`}>
                    جستجوی ملک
                  </label>
                  <div className={`flex items-center gap-2 rounded-full p-1.5 ${t.field}`}>
                    <input
                      id="property-search-input"
                      type="search"
                      autoFocus
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setSearchFeedback("");
                      }}
                      onKeyDown={(e) => e.key === "Escape" && setSearchOpen(false)}
                      placeholder="مثلاً زعفرانیه، ویلا..."
                      className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-xs outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="اجرای جستجو"
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-transform hover:scale-105 ${t.accentFill}`}
                    >
                      <Icon name="search" size={15} />
                    </button>
                  </div>
                  <p aria-live="polite" className={`px-1 pt-2 text-[10px] leading-5 ${searchFeedback ? t.accentText : t.muted}`}>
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
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-transform hover:scale-105 ${t.glass} ${t.iconBtn}`}
              >
                <Icon name="user" size={18} />
              </button>
            </div>
          </header>

          {/* ---------- Content ---------- */}
          <section className="flex flex-1 flex-col justify-between gap-6 pt-10 md:pt-8 lg:gap-4 lg:pt-6">
            {/* Hero */}
            <div className="flex flex-col gap-5 px-5 sm:flex-row sm:items-start sm:justify-between md:pl-[104px] md:pr-6">
              <div className="max-w-[520px]">
                <p className={`mb-3 hidden text-[11px] sm:block ${t.muted}`}>
                  خرید و فروش <span className="mx-1.5">—</span> اجاره ملک <span className="mx-1.5">—</span> مشاوره تخصصی
                </p>
                <h1
                  className={`${HEADING} mb-4 font-light leading-[1.15] ${t.heading} [font-size:clamp(2.2rem,min(10.5vw,8vh),4.5rem)] sm:[font-size:clamp(2.5rem,min(5.6vw,9vh),4.5rem)]`}
                >
                  خانه‌ی دلخواهتان
                  <br />
                  را <span className={`font-semibold ${t.accentText}`}>پیدا کنید</span>
                </h1>
                <p className={`mb-6 max-w-[330px] text-sm leading-7 ${t.body}`}>
                  خرید، فروش یا اجاره‌ی ملک با اطلاعات شفاف و همراهی مشاوران ما.
                </p>
                <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                  <Link
                    to="/properties"
                    className={`inline-flex items-center gap-3 rounded-full px-6 py-3.5 text-[13px] font-medium transition-all duration-300 hover:-translate-y-0.5 ${t.primaryBtn}`}
                  >
                    جستجوی ملک <Icon name="arrowLeft" size={15} />
                  </Link>
                  <button className={`group inline-flex items-center gap-3 text-[13px] font-medium ${t.ghostText}`}>
                    <span className={`grid h-10 w-10 place-items-center rounded-full border-[1.5px] transition-colors duration-300 ${t.ghostRing}`}>
                      <Icon name="message" size={18} />
                    </span>
                    مشاوره با کارشناس
                  </button>
                </div>
              </div>

              <ul className={`hidden border-r pr-3 text-[11px] leading-[2] md:block ${t.border} ${t.body}`}>
                <li>قیمت‌گذاری شفاف</li>
                <li>بازدید حضوری</li>
                <li>مشاور اختصاصی</li>
                <li>معامله مطمئن</li>
              </ul>
            </div>

            {/* ---------- Bottom cards ---------- */}
            <div className="grid grid-cols-1 gap-3 px-4 pb-4 md:grid-cols-2 md:gap-4 md:px-6 md:pb-6 lg:grid-cols-[1.3fr_1.25fr_0.6fr] lg:items-end lg:pb-5">
              {/* Featured property */}
              <article className={`grid grid-cols-[38%_1fr] gap-3 rounded-[22px] p-2.5 md:col-span-2 lg:col-span-1 ${t.card}`}>
                <div className="relative min-h-[130px] overflow-hidden rounded-[16px] sm:min-h-[150px]">
                  <img
                    key={project.image}
                    src={project.image}
                    alt={project.title}
                    className="absolute inset-0 h-full w-full animate-[hmFade_0.5s_ease] object-cover"
                  />
                  <span className={`absolute right-2 top-2 rounded-full px-2.5 py-1 text-[9px] font-medium ${t.chip}`}>ملک ویژه</span>
                  <div className={`absolute bottom-2 left-2 hidden rounded-full p-0.5 backdrop-blur-md sm:flex ${t.chip}`}>
                    <img src={IMAGES.avatar1} alt="مشاور فروش" className="h-7 w-7 rounded-full border-2 border-white object-cover" />
                    <img src={IMAGES.avatar2} alt="مشاور فروش" className="-ml-2 h-7 w-7 rounded-full border-2 border-white object-cover" />
                    <button aria-label="دریافت اطلاعات ملک" className={`-ml-2 grid h-7 w-7 place-items-center rounded-full border-2 border-white ${t.accentFill}`}>
                      <Icon name="plus" size={13} />
                    </button>
                  </div>
                </div>

                <div className="flex min-w-0 flex-col py-1 pl-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 key={project.title} className={`${HEADING} animate-[hmFade_0.5s_ease] text-[15px] font-semibold leading-snug sm:text-lg ${t.heading}`}>
                      {project.title}
                    </h2>
                    <span className={`whitespace-nowrap text-[11px] ${t.muted}`}>
                      {pad(slide + 1)} / {pad(PROJECTS.length)}
                    </span>
                  </div>
                  <p className={`my-2 text-xs leading-relaxed ${t.body}`}>{project.text}</p>
                  <a href="#" className={`inline-flex w-fit items-center gap-2 text-xs font-semibold ${t.accentText}`}>
                    مشاهده جزئیات <Icon name="arrowLeft" size={13} />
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
                          className={`h-[3px] rounded-full transition-all duration-300 ${i === slide ? `w-6 ${t.dotActive}` : `w-3.5 ${t.dotIdle}`}`}
                        />
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={prev} aria-label="ملک قبلی" className={`grid h-8 w-8 place-items-center rounded-full transition-all hover:scale-105 ${t.arrowIdle}`}>
                        <Icon name="arrowRight" size={14} />
                      </button>
                      <button onClick={next} aria-label="ملک بعدی" className={`grid h-8 w-8 place-items-center rounded-full transition-transform hover:scale-105 ${t.arrowMain}`}>
                        <Icon name="arrowLeft" size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>

              {/* Stats */}
              <div className={`grid grid-cols-3 divide-x divide-x-reverse rounded-[22px] py-4 lg:py-6 ${t.card} ${t.divide}`}>
                {STATS.map((s) => (
                  <div key={s.label} className="flex flex-col items-center gap-1 px-2 text-center sm:items-start sm:px-5 sm:text-right">
                    <Icon name={s.icon} size={20} strokeWidth={1.5} className={`hidden sm:block ${t.accentText}`} />
                    <strong className={`${HEADING} text-lg font-semibold sm:mt-2 sm:text-xl ${t.heading}`}>{s.value}</strong>
                    <span className={`text-[11px] ${t.muted}`}>{s.label}</span>
                  </div>
                ))}
              </div>

              {/* Vision CTA — hidden on mobile to keep it clean */}
              <a
                href="#"
                className={`hidden min-h-[170px] flex-col rounded-[22px] p-4 transition-transform duration-300 hover:-translate-y-1 md:flex md:min-h-full lg:min-h-[180px] ${t.card}`}
              >
                <div className="mb-auto flex items-start justify-between">
                  <img src={IMAGES.vision} alt="" loading="lazy" className="h-11 w-11 rounded-full border-2 border-white/60 object-cover" />
                  <span className={`grid h-8 w-8 place-items-center rounded-full ${t.accentFill}`}>
                    <Icon name="arrowUpRight" size={15} />
                  </span>
                </div>
                <h3 className={`${HEADING} mb-1.5 mt-5 text-base font-semibold leading-tight ${t.heading}`}>
                  برای خرید یا فروش
                  <br />
                  روی ما حساب کنید
                </h3>
                <p className={`text-[11px] leading-normal ${t.muted}`}>از اولین بازدید تا انجام معامله همراه شما هستیم.</p>
              </a>
            </div>
          </section>
        </main>

        <RadialMenu active={activeQuick} onSelect={setActiveQuick} t={t} />
      </div>

      <BottomNav active={activeNav} onSelect={setActiveNav} t={t} />
      <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} t={t} />
    </div>
  );
}

/* ---------------- Only what Tailwind can't do cleanly ---------------- */
const css = `
/* Warm overlays preserve text contrast while keeping the property photos visible. */
.hm-hero-light{filter:saturate(.78) sepia(.18) brightness(1.02)}
.hm-hero-dark{filter:saturate(.72) sepia(.22) brightness(.66) contrast(1.04)}
.hm-overlay-light{
  background:linear-gradient(180deg,
    rgba(247,241,232,.94) 0%, rgba(247,241,232,.83) 35%,
    rgba(247,241,232,.35) 60%, rgba(247,241,232,.58) 100%);
}
/* Dark overlay — warm charcoal, not blue-black. */
.hm-overlay-dark{
  background:linear-gradient(180deg,
    rgba(28,20,14,.86) 0%, rgba(28,20,14,.72) 35%,
    rgba(28,20,14,.36) 60%, rgba(28,20,14,.66) 100%);
}
@media (min-width:1024px){
  .hm-overlay-light{
    background:
      linear-gradient(270deg, rgba(247,241,232,.95) 0%, rgba(247,241,232,.78) 30%, rgba(247,241,232,.2) 55%, rgba(247,241,232,0) 72%),
      linear-gradient(180deg, rgba(247,241,232,0) 60%, rgba(247,241,232,.48) 100%);
  }
  .hm-overlay-dark{
    background:
      linear-gradient(270deg, rgba(28,20,14,.9) 0%, rgba(28,20,14,.72) 30%, rgba(28,20,14,.28) 55%, rgba(28,20,14,.08) 72%),
      linear-gradient(180deg, rgba(28,20,14,.38) 0%, rgba(28,20,14,0) 25%, rgba(28,20,14,.52) 100%);
  }
}

@keyframes hmSearchIn{from{opacity:0;transform:translateY(-7px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes hmDialogIn{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
.hm-search-in{animation:hmSearchIn .2s cubic-bezier(.2,.8,.2,1) both;transform-origin:top left}
.hm-dialog-in{animation:hmDialogIn .24s cubic-bezier(.2,.8,.2,1) both}
@keyframes hmFade{from{opacity:0}to{opacity:1}}
.hm-fade-in{animation:hmFade .25s ease both}
@keyframes hmPop{0%{transform:translateY(4px) scale(.7)}55%{transform:translateY(-3px) scale(1.18)}100%{transform:translateY(-1px) scale(1)}}
.hm-pop{animation:hmPop .45s cubic-bezier(.34,1.4,.5,1) both}

@media (prefers-reduced-motion:reduce){
  *{animation:none !important;transition:none !important;}
}
`;
