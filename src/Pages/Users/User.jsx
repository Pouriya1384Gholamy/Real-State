import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import heroImage from "../../assets/home-hero.jpg";
import heroDayImage from "../../assets/home-hero-day.jpg";
import visionImage from "../../assets/vision.jpg";
import apartmentImage from "../../assets/featured-apartment.jpg";
import saadatabadImage from "../../assets/featured-saadatabad.jpg";
import consultantOneImage from "../../assets/consultant-1.jpg";
import consultantTwoImage from "../../assets/consultant-2.jpg";

/* ============================================================
   User.jsx — خانه‌نگار | پنل کاربری (React + Tailwind CSS)

   پیش‌نیاز (همان پکیج‌های Listings.jsx):
     npm i leaflet react-leaflet@4   (React 18)
     npm i leaflet react-leaflet@5   (React 19)

   بخش‌ها:
   - داشبورد: اسلایدر خوش‌آمد، آمار، پیشنهادهای ویژه، فعالیت‌ها، تور ۳۶۰ و قرارها
   - ثبت آگهی ۶ مرحله‌ای: نوع ملک، آدرس + انتخاب موقعیت روی نقشه، مشخصات،
     قیمت، تصاویر (با فشرده‌سازی)، تماس و پیش‌نمایش — با ذخیره خودکار پیش‌نویس
   - آگهی‌های من (ویرایش، توقف/فعال‌سازی، ویژه کردن، حذف)
   - علاقه‌مندی‌ها، بازدیدها (رزرو، تغییر زمان، لغو)، تاریخچه، جستجوهای ذخیره‌شده
   - پیام‌ها (گفتگو با مشاور)، اعلان‌ها، اطلاعات شخصی، تنظیمات و خروج
   - حالت روشن/تیره مشترک با Home.jsx، منوی کشویی و نوار پایین در موبایل
   - همه داده‌ها فعلاً در localStorage ذخیره می‌شوند
   ============================================================ */

/* ---------------- اتصال به سرور ----------------
   آدرس API را بگذارید تا آگهی‌ها به سرور ارسال شوند (POST با JSON).
   تا وقتی خالی است، همه چیز فقط در همین مرورگر ذخیره می‌شود.
------------------------------------------------- */
const LISTINGS_API_URL = "";
/* فقط برای نمایش: آگهی «در انتظار تأیید» بعد از چند ثانیه تأیید می‌شود.
   وقتی سرور واقعی وصل شد، false کنید. */
const DEMO_AUTO_APPROVE = true;
const LISTINGS_PAGE = "/listings";
const HOME_PAGE = "/";

const STORE = "khanehnegar-user";
const THEME_KEY = "khanehnegar-theme";
const DRAFT_KEY = "khanehnegar-listing-draft";

/* ---------------- Utils ---------------- */
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const toFa = (v) => String(v ?? "").replace(/\d/g, (d) => FA_DIGITS[d]);
const toEn = (v) =>
  String(v ?? "")
    .replace(/[۰-۹]/g, (d) => FA_DIGITS.indexOf(d))
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
const onlyDigits = (v) => toEn(v).replace(/[^\d]/g, "");
const fmt = (n) => toFa(Number(n || 0).toLocaleString("en-US"));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

function priceWords(n) {
  n = Number(n || 0);
  if (!n) return "";
  const b = Math.floor(n / 1e9);
  const m = Math.floor((n % 1e9) / 1e6);
  const k = Math.floor((n % 1e6) / 1e3);
  const parts = [];
  if (b) parts.push(`${toFa(b)} میلیارد`);
  if (m) parts.push(`${toFa(m)} میلیون`);
  if (k && !b) parts.push(`${toFa(k)} هزار`);
  return parts.length ? parts.join(" و ") + " تومان" : `${fmt(n)} تومان`;
}

function priceLabel(p) {
  if (p.deal === "rent") {
    const dep = p.deposit ? `رهن ${priceWords(p.deposit).replace(" تومان", "")}` : "";
    const rent = p.rent ? `اجاره ${priceWords(p.rent).replace(" تومان", "")}` : "";
    return [dep, rent].filter(Boolean).join(" / ") + " تومان" || "توافقی";
  }
  return p.price ? `${fmt(p.price)} تومان` : "توافقی";
}

const faDate = (d, opts = { year: "numeric", month: "2-digit", day: "2-digit" }) => {
  try {
    return new Intl.DateTimeFormat("fa-IR", opts).format(new Date(d));
  } catch {
    return toFa(new Date(d).toLocaleDateString());
  }
};

function timeAgo(ts) {
  const diff = Math.max(0, Date.now() - ts) / 1000;
  if (diff < 60) return "همین الان";
  if (diff < 3600) return `${toFa(Math.floor(diff / 60))} دقیقه پیش`;
  if (diff < 86400) return `${toFa(Math.floor(diff / 3600))} ساعت پیش`;
  if (diff < 86400 * 2) return "دیروز";
  if (diff < 86400 * 30) return `${toFa(Math.floor(diff / 86400))} روز پیش`;
  return faDate(ts);
}

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "شب بخیر";
  if (h < 12) return "صبح بخیر";
  if (h < 17) return "ظهر بخیر";
  return "عصر بخیر";
}

/* resize an uploaded photo so localStorage stays small */
function compressImage(file, maxW = 1280, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function readStore() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(STORE) || "{}");
  } catch {
    return {};
  }
}

/* state persisted under one localStorage object */
function usePersisted(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = readStore()[key];
    return saved !== undefined ? saved : typeof initial === "function" ? initial() : initial;
  });
  useEffect(() => {
    try {
      const all = readStore();
      all[key] = value;
      window.localStorage.setItem(STORE, JSON.stringify(all));
    } catch {
      /* storage full — keep in memory */
    }
  }, [key, value]);
  return [value, setValue];
}

function useTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return "dark";
  });
  useEffect(() => {
    window.localStorage.setItem(THEME_KEY, theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
  return [theme, setTheme];
}

function useEscape(open, onClose) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
}

function useClickOutside(ref, onOutside, active = true) {
  useEffect(() => {
    if (!active) return;
    const handler = (e) => ref.current && !ref.current.contains(e.target) && onOutside();
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [ref, onOutside, active]);
}

/* ---------------- Data ---------------- */
const CITIES = {
  مشهد: { center: [36.2972, 59.6067], districts: ["قاسم‌آباد", "وکیل‌آباد", "سجاد", "احمدآباد", "هاشمیه", "الهیه", "فرامرز", "کوهسنگی", "سناباد", "بلوار پیروزی", "رضاشهر", "امام رضا"] },
  طرقبه: { center: [36.3109, 59.3743], districts: ["مرکز شهر", "جاغرق", "نوچاه", "بلوار امام", "حصار"] },
  شاندیز: { center: [36.3963, 59.2959], districts: ["ویلاشهر", "مرکز شهر", "زشک", "ابرده", "بلوار ولیعصر"] },
  گلبهار: { center: [36.5196, 59.2163], districts: ["فاز ۱", "فاز ۲", "فاز ۳", "فاز ۴", "مرکز"] },
  چناران: { center: [36.6455, 59.1213], districts: ["مرکز شهر", "بلوار امام", "رادکان", "بلوار جانبازان"] },
};

const DEALS = [
  { id: "sale", label: "فروش", icon: "tag" },
  { id: "rent", label: "رهن و اجاره", icon: "key" },
];

const PROPERTY_TYPES = [
  { id: "apartment", label: "آپارتمان", icon: "building" },
  { id: "villa", label: "ویلا", icon: "home" },
  { id: "house", label: "خانه ویلایی", icon: "house" },
  { id: "land", label: "زمین و کلنگی", icon: "map" },
  { id: "shop", label: "مغازه / تجاری", icon: "store" },
  { id: "office", label: "دفتر اداری", icon: "briefcase" },
];

const AMENITIES = [
  { id: "parking", label: "پارکینگ" },
  { id: "elevator", label: "آسانسور" },
  { id: "storage", label: "انباری" },
  { id: "balcony", label: "بالکن" },
  { id: "pool", label: "استخر" },
  { id: "sauna", label: "سونا و جکوزی" },
  { id: "lobby", label: "لابی" },
  { id: "guard", label: "نگهبان" },
  { id: "gym", label: "سالن ورزش" },
  { id: "roof", label: "روف گاردن" },
  { id: "yard", label: "حیاط" },
  { id: "heating", label: "گرمایش از کف" },
];

const DOCS = ["سند تک‌برگ", "سند منگوله‌دار", "قولنامه‌ای", "وقفی", "در دست اقدام"];

const ago = (h) => Date.now() - h * 3600 * 1000;
const inDays = (d, hour = 10) => {
  const x = new Date();
  x.setDate(x.getDate() + d);
  x.setHours(hour, 0, 0, 0);
  return x.getTime();
};

const PROPERTIES = [
  { id: "p1", title: "خانه ویلایی در ویلاشهر", deal: "sale", type: "villa", city: "شاندیز", district: "ویلاشهر", price: 18500000000, area: 280, rooms: 3, baths: 3, year: 1401, amenities: ["parking", "pool", "yard"], images: [heroImage, heroDayImage, visionImage], advisor: "a1", lat: 36.3962, lng: 59.2987, featured: true },
  { id: "p2", title: "ویلای مدرن با استخر در طرقبه", deal: "sale", type: "villa", city: "طرقبه", district: "جاغرق", price: 28000000000, area: 300, rooms: 4, baths: 3, year: 1402, amenities: ["parking", "pool", "sauna", "yard"], images: [heroDayImage, heroImage, visionImage], advisor: "a2", lat: 36.3109, lng: 59.3743 },
  { id: "p3", title: "آپارتمان لوکس در الهیه", deal: "rent", type: "apartment", city: "مشهد", district: "الهیه", deposit: 2000000000, rent: 45000000, area: 120, rooms: 2, baths: 2, year: 1400, amenities: ["parking", "elevator", "lobby", "storage"], images: [apartmentImage, saadatabadImage], advisor: "a1", lat: 36.3402, lng: 59.5372 },
  { id: "p4", title: "آپارتمان نورگیر در قاسم‌آباد", deal: "sale", type: "apartment", city: "مشهد", district: "قاسم‌آباد", price: 9800000000, area: 135, rooms: 3, baths: 2, year: 1402, amenities: ["parking", "elevator", "storage", "balcony"], images: [saadatabadImage, apartmentImage], advisor: "a2", lat: 36.3552, lng: 59.5296 },
  { id: "p5", title: "ویلای باغ در گلبهار", deal: "sale", type: "villa", city: "گلبهار", district: "فاز ۲", price: 14200000000, area: 220, rooms: 3, baths: 2, year: 1399, amenities: ["parking", "yard", "heating"], images: [visionImage, heroDayImage], advisor: "a1", lat: 36.5196, lng: 59.2163 },
  { id: "p6", title: "پنت‌هاوس با روف گاردن در وکیل‌آباد", deal: "rent", type: "apartment", city: "مشهد", district: "وکیل‌آباد", deposit: 5000000000, rent: 80000000, area: 210, rooms: 3, baths: 3, year: 1403, amenities: ["parking", "elevator", "roof", "gym", "guard"], images: [apartmentImage, heroImage], advisor: "a2", lat: 36.3301, lng: 59.4853 },
];

const ADVISORS = {
  a1: { id: "a1", name: "سارا محمدی", role: "مشاور ارشد املاک", avatar: consultantOneImage, phone: "09150000001" },
  a2: { id: "a2", name: "علی رضایی", role: "مشاور فروش ویلا", avatar: consultantTwoImage, phone: "09150000002" },
};

const SEED = {
  profile: { name: "پوریا غلامی", phone: "09150000000", email: "pouriya@example.com", city: "مشهد", bio: "", avatar: "", member: "مشتری ویژه" },
  favorites: ["p1", "p2", "p3", "p5", "p6"],
  visits: [
    { id: "v1", propertyId: "p1", at: inDays(2, 16), status: "confirmed", note: "" },
    { id: "v2", propertyId: "p4", at: inDays(5, 11), status: "pending", note: "" },
    { id: "v3", propertyId: "p3", at: inDays(-6, 17), status: "done", note: "" },
  ],
  history: [
    { id: "h1", propertyId: "p3", at: ago(2) },
    { id: "h2", propertyId: "p2", at: ago(20) },
    { id: "h3", propertyId: "p6", at: ago(30) },
    { id: "h4", propertyId: "p1", at: ago(52) },
    { id: "h5", propertyId: "p5", at: ago(75) },
  ],
  searches: [
    { id: "s1", title: "ویلا شمال مشهد", query: "ویلا", city: "شاندیز", deal: "sale", maxPrice: 30000000000, alerts: true, at: ago(26) },
    { id: "s2", title: "آپارتمان ۲ خواب الهیه", query: "آپارتمان", city: "مشهد", deal: "rent", maxPrice: 0, alerts: false, at: ago(120) },
  ],
  notifications: [
    { id: "n1", type: "success", title: "درخواست بازدید شما تأیید شد", text: "بازدید خانه ویلایی ویلاشهر تأیید شد.", at: ago(2), read: false, view: "visits" },
    { id: "n2", type: "home", title: "ملک جدیدی در الهیه ثبت شد", text: "مطابق جستجوی ذخیره‌شده شما", at: ago(3), read: false, view: "searches" },
    { id: "n3", type: "price", title: "قیمت یکی از املاک موردعلاقه شما تغییر کرد", text: "ویلای باغ در گلبهار ۵٪ کاهش قیمت داشت.", at: ago(5), read: false, view: "favorites" },
    { id: "n4", type: "message", title: "پاسخ جدید از مشاور دریافت کردید", text: "سارا محمدی به پیام شما پاسخ داد.", at: ago(24), read: false, view: "messages" },
    { id: "n5", type: "calendar", title: "زمان بازدید شما تغییر کرد", text: "آپارتمان قاسم‌آباد", at: ago(48), read: false, view: "visits" },
  ],
  conversations: [
    {
      id: "c1", advisor: "a1", propertyId: "p3", unread: 2,
      messages: [
        { id: "m1", from: "me", text: "سلام، آپارتمان الهیه هنوز موجوده؟", at: ago(26) },
        { id: "m2", from: "them", text: "سلام پوریا جان، بله موجوده 🌿", at: ago(25) },
        { id: "m3", from: "them", text: "اگه بخواید برای فردا عصر هماهنگ کنم بازدید کنید.", at: ago(24) },
      ],
    },
    {
      id: "c2", advisor: "a2", propertyId: "p2", unread: 1,
      messages: [
        { id: "m4", from: "me", text: "قیمت ویلای طرقبه قابل مذاکره است؟", at: ago(60) },
        { id: "m5", from: "them", text: "مالک برای خرید نقدی تخفیف می‌دهد.", at: ago(50) },
      ],
    },
  ],
  listings: [
    {
      id: "l1", status: "active", deal: "sale", type: "apartment", title: "آپارتمان ۱۰۰ متری سجاد", city: "مشهد", district: "سجاد",
      address: "بلوار سجاد، بهارستان ۵", plaque: "۲۴", unit: "۸", postal: "", lat: 36.3218, lng: 59.5602, area: 100, rooms: 2, baths: 1, floor: 3,
      totalFloors: 5, year: 1398, doc: "سند تک‌برگ", amenities: ["parking", "elevator", "storage"], price: 7400000000, deposit: 0, rent: 0,
      negotiable: true, description: "آپارتمان نورگیر، دو نبش، دسترسی عالی به مترو و مراکز خرید.", images: [saadatabadImage],
      contactName: "پوریا غلامی", phone: "09150000000", showPhone: true, allowChat: true, views: 184, featured: false, createdAt: ago(240),
    },
  ],
  settings: { sms: true, email: false, push: true, priceAlerts: true, newsletter: false },
  rating: 4.8,
};

const ACCENT = {
  success: "bg-emerald-500/15 text-emerald-500",
  home: "bg-rose-500/15 text-rose-500",
  price: "bg-amber-500/15 text-amber-500",
  message: "bg-sky-500/15 text-sky-500",
  calendar: "bg-violet-500/15 text-violet-400",
};
const NOTIF_ICON = { success: "check", home: "home", price: "trend", message: "message", calendar: "calendar" };

const VISIT_STATUS = {
  pending: { label: "در انتظار تأیید", cls: "bg-amber-500/15 text-amber-500" },
  confirmed: { label: "تأیید شده", cls: "bg-emerald-500/15 text-emerald-500" },
  done: { label: "انجام شد", cls: "bg-sky-500/15 text-sky-400" },
  cancelled: { label: "لغو شد", cls: "bg-rose-500/15 text-rose-400" },
};

const LISTING_STATUS = {
  active: { label: "فعال", cls: "bg-emerald-500/15 text-emerald-500" },
  pending: { label: "در انتظار تأیید", cls: "bg-amber-500/15 text-amber-500" },
  paused: { label: "متوقف", cls: "bg-zinc-500/20 text-zinc-400" },
  rejected: { label: "رد شده", cls: "bg-rose-500/15 text-rose-400" },
};

/* ---------------- Theme tokens ----------------
   Dark: espresso black + champagne gold (as in the mockup)
   Light: warm ivory + bronze (same palette as Home.jsx)
-------------------------------------------------- */
const THEMES = {
  dark: {
    page: "bg-[#0f0c0a] text-[#e9dfd2]",
    sidebar: "bg-[#14100d] border-l border-[#f1dcc2]/[0.07]",
    card: "bg-[#1a1511] border border-[#f1dcc2]/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.03),0_14px_34px_rgba(0,0,0,0.35)]",
    cardSoft: "bg-white/[0.035] border border-[#f1dcc2]/[0.07]",
    lightCard: "bg-[#f7f1e8] text-[#2a1f17] border border-white/60",
    heading: "text-[#fff8ee]",
    body: "text-[#e1d3c3]",
    muted: "text-[#a8977f]",
    accent: "text-[#e2b27a]",
    accentBg: "bg-[#e2b27a]/12 text-[#e2b27a]",
    primary: "bg-gradient-to-l from-[#e8bd86] to-[#c99560] text-[#21170f] hover:brightness-110 shadow-[0_10px_26px_rgba(214,165,110,0.25)]",
    secondary: "bg-white/[0.06] text-[#f1e4d3] hover:bg-white/[0.11] border border-[#f1dcc2]/10",
    danger: "bg-rose-500/15 text-rose-300 hover:bg-rose-500/25",
    field: "bg-white/[0.04] border border-[#f1dcc2]/12 text-[#fff8ee] placeholder:text-white/30 focus:border-[#e2b27a] focus:ring-2 focus:ring-[#e2b27a]/15",
    fieldError: "border-rose-400/70 focus:border-rose-400 focus:ring-rose-400/15",
    navActive: "bg-gradient-to-l from-[#3a2c20] to-[#2a2019] text-[#fff8ee] shadow-[inset_-3px_0_0_#e2b27a]",
    navIdle: "text-[#cdbfae] hover:bg-white/[0.05] hover:text-white",
    panel: "bg-[#1a1511] text-[#fff8ee] border border-[#f1dcc2]/10 shadow-[0_30px_80px_rgba(0,0,0,0.6)]",
    backdrop: "bg-[#060403]/75",
    divide: "divide-[#f1dcc2]/[0.07]",
    border: "border-[#f1dcc2]/[0.08]",
    chip: "bg-black/55 text-white backdrop-blur",
    iconWrap: "bg-white/[0.05]",
    hover: "hover:bg-white/[0.04]",
    topbar: "bg-[#0f0c0a]/85 backdrop-blur-xl",
    bottomNav: "bg-[#17120e]/92 backdrop-blur-xl border border-[#f1dcc2]/10 shadow-[0_16px_40px_rgba(0,0,0,0.5)]",
    selected: "border-[#e2b27a] bg-[#e2b27a]/10 text-[#fff8ee]",
    unselected: "border-[#f1dcc2]/10 bg-white/[0.03] text-[#cdbfae] hover:border-[#f1dcc2]/25",
    bubbleMe: "bg-gradient-to-l from-[#e8bd86] to-[#c99560] text-[#21170f]",
    bubbleThem: "bg-white/[0.07] text-[#f1e4d3]",
    skyline: "opacity-40",
  },
  light: {
    page: "bg-[#f3eee6] text-[#41372e]",
    sidebar: "bg-[#211a14] border-l border-[#c99560]/15",
    card: "bg-white border border-[#76583f]/[0.08] shadow-[0_10px_30px_rgba(58,42,28,0.07)]",
    cardSoft: "bg-[#f7f1e8] border border-[#76583f]/[0.08]",
    lightCard: "bg-white text-[#2a1f17] border border-[#76583f]/10",
    heading: "text-[#2a1f17]",
    body: "text-[#51463b]",
    muted: "text-[#857563]",
    accent: "text-[#a8703f]",
    accentBg: "bg-[#c99560]/15 text-[#a8703f]",
    primary: "bg-gradient-to-l from-[#e8bd86] to-[#c99560] text-[#21170f] hover:brightness-105 shadow-[0_10px_24px_rgba(168,112,63,0.25)]",
    secondary: "bg-[#efe7db] text-[#3c2e23] hover:bg-[#e7dccd] border border-[#76583f]/10",
    danger: "bg-rose-500/10 text-rose-600 hover:bg-rose-500/20",
    field: "bg-[#faf7f2] border border-[#76583f]/15 text-[#2a1f17] placeholder:text-[#a89886] focus:border-[#c99560] focus:ring-2 focus:ring-[#c99560]/20",
    fieldError: "border-rose-400 focus:border-rose-500 focus:ring-rose-400/15",
    navActive: "bg-white/[0.1] text-white shadow-[inset_-3px_0_0_#e2b27a]",
    navIdle: "text-white/70 hover:bg-white/[0.06] hover:text-white",
    panel: "bg-[#fffdf9] text-[#2a1f17] border border-[#76583f]/10 shadow-[0_30px_80px_rgba(58,42,28,0.25)]",
    backdrop: "bg-[#211811]/45",
    divide: "divide-[#76583f]/10",
    border: "border-[#76583f]/10",
    chip: "bg-black/55 text-white backdrop-blur",
    iconWrap: "bg-[#c99560]/12",
    hover: "hover:bg-[#c99560]/[0.06]",
    topbar: "bg-[#f3eee6]/85 backdrop-blur-xl",
    bottomNav: "bg-white/92 backdrop-blur-xl border border-[#76583f]/10 shadow-[0_14px_34px_rgba(58,42,28,0.18)]",
    selected: "border-[#c99560] bg-[#c99560]/10 text-[#2a1f17]",
    unselected: "border-[#76583f]/12 bg-white text-[#51463b] hover:border-[#76583f]/30",
    bubbleMe: "bg-gradient-to-l from-[#e8bd86] to-[#c99560] text-[#21170f]",
    bubbleThem: "bg-[#efe7db] text-[#3c2e23]",
    skyline: "opacity-60",
  },
};

/* sidebar is always dark (as in both mockups) */
const SIDE = {
  heading: "text-white",
  muted: "text-white/50",
};

/* ---------------- Icons ---------------- */
const ICONS = {
  home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  house: (<><path d="M3 21h18M5 21V10l7-6 7 6v11" /><path d="M10 21v-5h4v5" /></>),
  building: (<><rect x="4" y="3" width="16" height="18" rx="1.5" /><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3" /></>),
  store: (<><path d="M4 9h16l-1.5-5h-13z" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>),
  briefcase: (<><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></>),
  map: (<><path d="m9 4-6 2v14l6-2 6 2 6-2V4l-6 2z" /><path d="M9 4v14M15 6v14" /></>),
  pin: (<><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>),
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  heart: <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />,
  calendar: (<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18M8 14h2M14 14h2M8 17h2" /></>),
  clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  history: (<><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></>),
  search: (<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>),
  message: (<><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /><path d="M8 8.5h8M8 12.5h5" /></>),
  bell: (<><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>),
  settings: (<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></>),
  logout: (<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5M21 12H9" /></>),
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  checkCircle: (<><circle cx="12" cy="12" r="9" /><path d="m8 12.5 3 3 5-6" /></>),
  x: <path d="M6 6l12 12M18 6 6 18" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  chevronLeft: <path d="m15 6-6 6 6 6" />,
  chevronRight: <path d="m9 6 6 6-6 6" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  eye: (<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>),
  eyeOff: (<><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>),
  bed: (<><path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5" /><circle cx="7" cy="11" r="1.5" /></>),
  bath: (<><path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M6 12V6a2 2 0 0 1 3.5-1.3M6 20l-1 1.5M18 20l1 1.5" /></>),
  area: (<><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></>),
  image: (<><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></>),
  upload: (<><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></>),
  trash: (<><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></>),
  edit: (<><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></>),
  pause: <path d="M9 5v14M15 5v14" />,
  play: <path d="m7 4 13 8-13 8z" />,
  send: <path d="M21 3 10 14M21 3l-7 18-4-7-7-4z" />,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />,
  share: (<><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" /></>),
  sun: (<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>),
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
  tag: (<><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" /><circle cx="7.5" cy="7.5" r="1.5" /></>),
  key: (<><circle cx="7.5" cy="15.5" r="4.5" /><path d="m10.7 12.3 9.3-9.3M17 6l3 3M15 8l2 2" /></>),
  crown: <path d="m3 7 4.5 4L12 4l4.5 7L21 7l-2 12H5z" />,
  sparkle: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />,
  trend: (<><path d="m3 17 6-6 4 4 8-8" /><path d="M14 7h7v7" /></>),
  rotate: (<><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></>),
  target: (<><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></>),
  camera: (<><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13.5" r="3.5" /></>),
  lock: (<><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>),
  shield: <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />,
  filter: <path d="M4 5h16l-6 8v6l-4-2v-4z" />,
  dots: (<><circle cx="5" cy="12" r="1.3" /><circle cx="12" cy="12" r="1.3" /><circle cx="19" cy="12" r="1.3" /></>),
  grid: (<><rect x="4" y="4" width="6" height="6" rx="1.5" /><rect x="14" y="4" width="6" height="6" rx="1.5" /><rect x="4" y="14" width="6" height="6" rx="1.5" /><rect x="14" y="14" width="6" height="6" rx="1.5" /></>),
  info: (<><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.01" /></>),
  layers: (<><path d="m12 3 9 4.5-9 4.5-9-4.5z" /><path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" /></>),
};

const Icon = ({ name, size = 18, strokeWidth = 1.7, className = "", fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={strokeWidth}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
    {ICONS[name]}
  </svg>
);

/* ---------------- Primitives ---------------- */
const HEADING = "font-['Vazirmatn',sans-serif]";

function Btn({ variant = "primary", t, className = "", size = "md", children, ...rest }) {
  const sizes = { sm: "h-9 px-3.5 text-xs", md: "h-11 px-5 text-sm", lg: "h-12 px-6 text-sm" };
  const v = { primary: t.primary, secondary: t.secondary, danger: t.danger, ghost: `${t.hover} ${t.body}` }[variant];
  return (
    <button type="button" {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl font-bold transition-all duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2b27a]/60 ${sizes[size]} ${v} ${className}`}>
      {children}
    </button>
  );
}

function IconBtn({ icon, label, onClick, t, badge, active, className = "", size = 20 }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label}
      className={`relative grid h-10 w-10 place-items-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2b27a]/60 ${active ? t.accentBg : `${t.body} ${t.hover}`} ${className}`}>
      <Icon name={icon} size={size} />
      {badge > 0 && (
        <span className="absolute right-1.5 top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-current/0">
          {toFa(badge > 9 ? "9+" : badge)}
        </span>
      )}
    </button>
  );
}

function Pill({ className = "", children }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${className}`}>{children}</span>;
}

function Card({ t, className = "", children, as: As = "section", ...rest }) {
  return <As {...rest} className={`rounded-[22px] ${t.card} ${className}`}>{children}</As>;
}

function SectionHead({ t, title, icon, action, onAction }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className={`${HEADING} flex items-center gap-2 text-[15px] font-extrabold sm:text-base ${t.heading}`}>
        {icon && <span className={t.accent}><Icon name={icon} size={18} /></span>}
        {title}
      </h2>
      {action && (
        <button type="button" onClick={onAction} className={`flex items-center gap-1 rounded-xl px-2 py-1 text-xs font-bold transition-opacity hover:opacity-75 ${t.accent}`}>
          {action}
          <Icon name="arrowLeft" size={14} />
        </button>
      )}
    </div>
  );
}

function Field({ t, label, error, hint, required, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      {label && (
        <span className={`mb-1.5 flex items-center gap-1 text-xs font-bold ${t.body}`}>
          {label}
          {required && <span className="text-rose-400">*</span>}
        </span>
      )}
      {children}
      {error ? <span className="mt-1.5 block text-[11px] font-semibold text-rose-400">{error}</span>
        : hint ? <span className={`mt-1.5 block text-[11px] ${t.muted}`}>{hint}</span> : null}
    </label>
  );
}

const inputCls = (t, error) => `w-full rounded-2xl px-4 py-3 text-sm outline-none transition-colors ${t.field} ${error ? t.fieldError : ""}`;

function Toggle({ checked, onChange, label, t }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? "bg-[#d6a56e]" : "bg-zinc-500/40"}`}>
      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "right-6" : "right-1"}`} />
    </button>
  );
}

function Empty({ t, icon, title, text, action, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className={`mb-4 grid h-16 w-16 place-items-center rounded-3xl ${t.accentBg}`}><Icon name={icon} size={28} /></span>
      <h3 className={`${HEADING} text-base font-extrabold ${t.heading}`}>{title}</h3>
      {text && <p className={`mt-1.5 max-w-sm text-sm leading-7 ${t.muted}`}>{text}</p>}
      {action && <Btn t={t} className="mt-5" onClick={onAction}>{action}</Btn>}
    </div>
  );
}

function Modal({ open, onClose, t, title, children, size = "md", footer, bare }) {
  const close = useCallback(() => onClose?.(), [onClose]);
  useEscape(open, close);
  if (!open) return null;
  const widths = { sm: "sm:max-w-md", md: "sm:max-w-xl", lg: "sm:max-w-3xl", xl: "sm:max-w-5xl" };
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`un-fade absolute inset-0 backdrop-blur-sm ${t.backdrop}`} onClick={close} />
      <div className={`un-sheet relative flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[30px] sm:rounded-[30px] ${widths[size]} ${t.panel}`}>
        {!bare && (
          <div className={`flex items-center justify-between gap-3 border-b px-5 py-4 sm:px-6 ${t.border}`}>
            <h2 className={`${HEADING} text-base font-extrabold`}>{title}</h2>
            <IconBtn t={t} icon="x" label="بستن" onClick={close} />
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <div className={`border-t px-5 py-4 pb-[calc(16px+env(safe-area-inset-bottom))] sm:px-6 sm:pb-4 ${t.border}`}>{footer}</div>}
      </div>
    </div>
  );
}

function Confirm({ state, onClose, t }) {
  return (
    <Modal open={!!state} onClose={onClose} t={t} title={state?.title || ""} size="sm"
      footer={
        <div className="flex gap-2">
          <Btn t={t} variant={state?.danger ? "danger" : "primary"} className="flex-1"
            onClick={() => { state?.onConfirm?.(); onClose(); }}>{state?.confirm || "تأیید"}</Btn>
          <Btn t={t} variant="secondary" className="flex-1" onClick={onClose}>انصراف</Btn>
        </div>
      }>
      <p className={`px-6 py-5 text-sm leading-7 ${t.body}`}>{state?.text}</p>
    </Modal>
  );
}

function Toasts({ items, onDismiss }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4" aria-live="polite">
      {items.map((x) => (
        <div key={x.id} className="un-toast pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl bg-[#221a14] px-4 py-3 text-sm text-white shadow-[0_18px_40px_rgba(0,0,0,0.4)] ring-1 ring-white/10">
          <span className={`grid h-8 w-8 place-items-center rounded-xl ${x.type === "error" ? "bg-rose-500/20 text-rose-300" : "bg-emerald-500/20 text-emerald-300"}`}>
            <Icon name={x.type === "error" ? "info" : "check"} size={16} strokeWidth={2.2} />
          </span>
          <span className="flex-1 leading-6">{x.text}</span>
          {x.action && (
            <button type="button" onClick={() => { x.action.onClick(); onDismiss(x.id); }} className="text-xs font-bold text-[#e2b27a]">{x.action.label}</button>
          )}
          <button type="button" aria-label="بستن" onClick={() => onDismiss(x.id)} className="text-white/50 hover:text-white"><Icon name="x" size={16} /></button>
        </div>
      ))}
    </div>
  );
}

function Avatar({ profile, size = 96, ring = true, onUpload }) {
  const inputRef = useRef(null);
  const initials = (profile.name || "ک").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("‌");
  return (
    <div className="relative inline-block" style={{ width: size, height: size }}>
      <div className={`h-full w-full overflow-hidden rounded-full ${ring ? "p-[3px] bg-gradient-to-br from-[#f0c992] via-[#a8703f] to-[#f0c992]" : ""}`}>
        {profile.avatar ? (
          <img src={profile.avatar} alt={profile.name} className="h-full w-full rounded-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center rounded-full bg-gradient-to-br from-[#3a2c20] to-[#1a1511] font-extrabold text-[#f0c992]" style={{ fontSize: size / 3 }}>
            {initials}
          </div>
        )}
      </div>
      <span className="absolute bottom-0.5 left-0.5 grid h-6 w-6 place-items-center rounded-full bg-[#e2b27a] text-[#21170f] ring-[3px] ring-[#14100d]">
        <Icon name="check" size={13} strokeWidth={3} />
      </span>
      {onUpload && (
        <>
          <button type="button" aria-label="تغییر عکس پروفایل" onClick={() => inputRef.current?.click()}
            className="absolute inset-0 grid place-items-center rounded-full bg-black/0 text-white opacity-0 transition hover:bg-black/45 hover:opacity-100 focus-visible:opacity-100">
            <Icon name="camera" size={22} />
          </button>
          <input ref={inputRef} type="file" accept="image/*" className="hidden"
            onChange={async (e) => { const f = e.target.files?.[0]; if (f) onUpload(await compressImage(f, 400, 0.8)); e.target.value = ""; }} />
        </>
      )}
    </div>
  );
}

function Logo({ compact }) {
  return (
    <a href={HOME_PAGE} className="flex items-center gap-2.5" aria-label="خانه‌نگار — صفحه اصلی">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#f0c992] to-[#b07b48] text-[#21170f] shadow-[0_6px_16px_rgba(214,165,110,0.24)]">
        <Icon name="home" size={19} strokeWidth={2} />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className={`${HEADING} block text-lg font-black text-[#f0c992]`}>خانه‌نگار</span>
          <span className="block text-[9px] tracking-[0.26em] text-white/45">KHANEHNEGAR</span>
        </span>
      )}
    </a>
  );
}

/* ---------------- Navigation ---------------- */
const NAV = [
  { id: "dashboard", label: "داشبورد", icon: "home" },
  { id: "profile", label: "اطلاعات شخصی", icon: "user" },
  { id: "listings", label: "آگهی‌های من", icon: "layers" },
  { id: "favorites", label: "املاک موردعلاقه", icon: "heart" },
  { id: "visits", label: "بازدیدهای من", icon: "calendar" },
  { id: "history", label: "تاریخچه بازدید", icon: "history" },
  { id: "searches", label: "جستجوهای ذخیره‌شده", icon: "search" },
  { id: "messages", label: "پیام‌ها", icon: "message", badge: "messages" },
  { id: "notifications", label: "اعلان‌ها", icon: "bell", badge: "notifications" },
  { id: "settings", label: "تنظیمات حساب", icon: "settings" },
];
const VIEW_TITLES = Object.fromEntries(NAV.map((n) => [n.id, n.label]));

function NavList({ view, onNavigate, badges, onLogout, onItem }) {
  const lightSidebar = { navActive: THEMES.dark.navActive, navIdle: THEMES.dark.navIdle };
  return (
    <nav aria-label="منوی پنل کاربری" className="space-y-0.5">
      {NAV.map((item) => {
        const active = view === item.id;
        const count = item.badge ? badges[item.badge] : 0;
        return (
          <button key={item.id} type="button" aria-current={active ? "page" : undefined}
            onClick={() => { onNavigate(item.id); onItem?.(); }}
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-right text-xs font-semibold transition-all ${active ? lightSidebar.navActive : lightSidebar.navIdle}`}>
            <Icon name={item.icon} size={17} className={active ? "text-[#e2b27a]" : ""} fill={active && item.icon === "home" ? "currentColor" : "none"} />
            <span className="flex-1">{item.label}</span>
            {count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-rose-600 px-1.5 text-[10px] font-bold text-white">{toFa(count)}</span>}
          </button>
        );
      })}
      <button type="button" onClick={() => { onLogout(); onItem?.(); }}
        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-right text-xs font-semibold text-white/60 transition-colors hover:bg-rose-500/10 hover:text-rose-300">
        <Icon name="logout" size={17} />
        <span>خروج از حساب</span>
      </button>
    </nav>
  );
}

function SidebarProfile({ profile, onNavigate }) {
  return (
    <button type="button" onClick={() => onNavigate("profile")} className="group flex w-full flex-col items-center gap-1 rounded-2xl py-1 text-center">
      <Avatar profile={profile} size={64} />
      <span className={`${HEADING} text-sm font-bold text-white group-hover:text-[#f0c992]`}>{profile.name || "کاربر خانه‌نگار"}</span>
      <span className="flex items-center gap-1 text-[10px] font-semibold text-[#e2b27a]"><Icon name="crown" size={11} fill="currentColor" />{profile.member}</span>
    </button>
  );
}

function AdCTA({ onAdd, compact }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-[#e2b27a]/15 bg-gradient-to-b from-[#30231a] to-[#1a1511] text-center ${compact ? "p-3" : "p-4"}`}>
      <div className="pointer-events-none absolute -top-10 left-1/2 h-28 w-28 -translate-x-1/2 rounded-full bg-[#e2b27a]/15 blur-3xl" />
      <span className={`relative mx-auto grid place-items-center rounded-xl bg-[#e2b27a]/15 text-[#f0c992] ${compact ? "mb-2 h-9 w-9" : "mb-3 h-12 w-12"}`}><Icon name="house" size={compact ? 20 : 24} /></span>
      <h3 className={`${HEADING} relative text-sm font-bold text-white`}>ملک خود را آگهی کنید</h3>
      {!compact && <p className="relative mt-1.5 text-[11px] leading-5 text-white/60">فروش یا اجاره ملک خود را به هزاران نفر معرفی کنید</p>}
      <button type="button" onClick={onAdd}
        className={`relative inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#e8bd86] to-[#c99560] px-4 text-xs font-bold text-[#21170f] shadow-[0_8px_18px_rgba(214,165,110,0.2)] transition hover:brightness-110 active:scale-95 ${compact ? "mt-2 h-8" : "mt-3 h-9"}`}>
        <Icon name="plus" size={14} strokeWidth={2.4} />ثبت ملک
      </button>
    </div>
  );
}

function Sidebar({ t, view, onNavigate, badges, profile, onLogout, onAdd }) {
  return (
    <aside className={`un-sidebar fixed inset-y-0 right-0 z-30 hidden w-[248px] flex-col overflow-hidden px-3 py-3 lg:flex ${t.sidebar}`}>
      <div className="mb-3 px-1"><Logo /></div>
      <SidebarProfile profile={profile} onNavigate={onNavigate} />
      <div className="my-3 h-px shrink-0 bg-white/[0.07]" />
      <NavList view={view} onNavigate={onNavigate} badges={badges} onLogout={onLogout} />
      <div className="un-sidebar-promo mt-3 shrink-0"><AdCTA onAdd={onAdd} compact /></div>
      <Skyline className="un-sidebar-skyline mt-auto h-8 shrink-0 opacity-40" />
    </aside>
  );
}

function Skyline({ className = "" }) {
  return (
    <svg viewBox="0 0 240 70" className={`w-full text-[#e2b27a] ${className}`} aria-hidden="true">
      <path fill="currentColor" opacity=".18" d="M0 70V48h12v-8h10v14h8V36h14v18h6V44h10v26h8V30h4V12l3-8 3 8v18h4v40h8V40h12v30h6V46h14v24h8V34h12v36h10V50h10v20h8V42h14v28h10V54h14v16z" />
      {[[20, 50], [40, 42], [58, 52], [80, 38], [104, 46], [130, 50], [150, 40], [176, 56], [200, 48], [222, 58]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="2" height="2" fill="currentColor" opacity=".7" />
      ))}
    </svg>
  );
}

function MobileDrawer({ open, onClose, t, ...rest }) {
  useEscape(open, onClose);
  return (
    <div className={`fixed inset-0 z-[70] overflow-hidden lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={onClose} />
      <aside className={`absolute inset-y-0 right-0 flex w-[86%] max-w-[320px] flex-col overflow-hidden bg-[#211a14] px-4 pb-5 pt-4 transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="mb-3 flex items-center justify-between">
          <Logo />
          <button type="button" aria-label="بستن منو" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-2xl text-white/70 hover:bg-white/10"><Icon name="x" /></button>
        </div>
        <div className="un-mobile-drawer-profile">
          <SidebarProfile profile={rest.profile} onNavigate={(v) => { rest.onNavigate(v); onClose(); }} />
        </div>
        <div className="my-3 h-px shrink-0 bg-white/[0.07]" />
        <NavList {...rest} onItem={onClose} />
      </aside>
    </div>
  );
}

function BottomNav({ t, view, onNavigate, onAdd, badges }) {
  const items = [
    { id: "dashboard", label: "خانه", icon: "home" },
    { id: "favorites", label: "علاقه‌مندی‌ها", icon: "heart" },
    { id: "add" },
    { id: "messages", label: "پیام‌ها", icon: "message", badge: badges.messages },
    { id: "profile", label: "پروفایل", icon: "user" },
  ];
  return (
    <nav aria-label="منوی پایین" className={`fixed inset-x-3 bottom-[calc(10px+env(safe-area-inset-bottom))] z-40 flex h-[66px] items-center rounded-[24px] px-1 lg:hidden ${t.bottomNav}`}>
      {items.map((it) =>
        it.id === "add" ? (
          <div key="add" className="flex flex-1 justify-center">
            <button type="button" onClick={onAdd} aria-label="ثبت آگهی ملک"
              className="-mt-8 grid h-14 w-14 place-items-center rounded-[20px] bg-gradient-to-br from-[#f0c992] to-[#b07b48] text-[#21170f] shadow-[0_12px_26px_rgba(214,165,110,0.45)] ring-4 ring-[#0f0c0a]/0 transition active:scale-90">
              <Icon name="plus" size={26} strokeWidth={2.4} />
            </button>
          </div>
        ) : (
          <button key={it.id} type="button" onClick={() => onNavigate(it.id)} aria-current={view === it.id ? "page" : undefined}
            className={`relative flex flex-1 flex-col items-center justify-center gap-1 text-[10px] font-bold transition-colors ${view === it.id ? t.accent : t.muted}`}>
            <span className="relative">
              <Icon name={it.icon} size={21} strokeWidth={view === it.id ? 2.1 : 1.7} fill={view === it.id && it.icon !== "user" && it.icon !== "message" ? "currentColor" : "none"} />
              {it.badge > 0 && <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-600 px-1 text-[9px] text-white">{toFa(it.badge)}</span>}
            </span>
            {it.label}
            {view === it.id && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-current" />}
          </button>
        )
      )}
    </nav>
  );
}

/* ---------------- Top bar ---------------- */
function Topbar({ t, theme, setTheme, view, onNavigate, onMenu, notifications, onReadNotif, onReadAll, allProperties, onOpenProperty }) {
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const searchRef = useRef(null);
  const bellRef = useRef(null);
  useClickOutside(searchRef, () => setSearchOpen(false), searchOpen);
  useClickOutside(bellRef, () => setBellOpen(false), bellOpen);
  const unread = notifications.filter((n) => !n.read).length;

  const results = useMemo(() => {
    const s = q.trim();
    if (!s) return [];
    return allProperties.filter((p) => [p.title, p.city, p.district, p.id].join(" ").includes(s)).slice(0, 6);
  }, [q, allProperties]);

  const submit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    window.location.href = `${LISTINGS_PAGE}?q=${encodeURIComponent(q.trim())}`;
  };

  const searchBox = (
    <form onSubmit={submit} ref={searchRef} className="relative w-full" role="search">
      <Icon name="search" size={18} className={`absolute right-4 top-1/2 -translate-y-1/2 ${t.muted}`} />
      <input value={q} onChange={(e) => { setQ(e.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)}
        placeholder="جستجوی ملک، منطقه یا کد ملک..." aria-label="جستجو در میان املاک"
        className={`h-10 w-full rounded-xl pl-4 pr-11 text-[13px] outline-none ${t.field}`} />
      {searchOpen && q.trim() && (
        <div className={`un-pop absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl ${t.panel}`}>
          {results.length ? (
            <ul className={`divide-y ${t.divide}`}>
              {results.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => { onOpenProperty(p); setSearchOpen(false); setMobileSearch(false); }}
                    className={`flex w-full items-center gap-3 px-3 py-2.5 text-right ${t.hover}`}>
                    <img src={p.images[0]} alt="" className="h-11 w-14 rounded-xl object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">{p.title}</span>
                      <span className={`block text-[11px] ${t.muted}`}>{p.city}، {p.district}</span>
                    </span>
                    <span className={`text-[11px] font-bold ${t.accent}`}>{p.deal === "sale" ? "فروش" : "اجاره"}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className={`px-4 py-5 text-center text-sm ${t.muted}`}>ملکی با «{q}» پیدا نشد</p>
          )}
          <button type="submit" className={`flex w-full items-center justify-center gap-1 border-t py-3 text-xs font-bold ${t.border} ${t.accent}`}>
            جستجو در همه املاک <Icon name="arrowLeft" size={14} />
          </button>
        </div>
      )}
    </form>
  );

  return (
    <header className={`sticky top-0 z-30 ${t.topbar}`}>
      <div className="flex h-16 items-center gap-2 px-4 sm:px-5 lg:h-[72px] lg:px-7">
        <IconBtn t={t} icon="menu" label="باز کردن منو" onClick={onMenu} className="lg:hidden" />
        <div className="lg:hidden"><span className={`${HEADING} text-lg font-black ${t.accent}`}>خانه‌نگار</span></div>
        <div className="hidden max-w-2xl flex-1 md:block">{searchBox}</div>
        <div className="flex-1 md:hidden" />
        <div className="flex items-center gap-1 sm:gap-1.5">
          <IconBtn t={t} icon="search" label="جستجو" onClick={() => setMobileSearch((v) => !v)} className="md:hidden" />
          <IconBtn t={t} icon={theme === "dark" ? "sun" : "moon"} label={theme === "dark" ? "حالت روشن" : "حالت تیره"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")} />
          <IconBtn t={t} icon="heart" label="املاک موردعلاقه" onClick={() => onNavigate("favorites")} active={view === "favorites"} className="hidden sm:grid" badge={0} />
          <div className="relative" ref={bellRef}>
            <IconBtn t={t} icon="bell" label="اعلان‌ها" onClick={() => setBellOpen((v) => !v)} badge={unread} active={bellOpen} />
            {bellOpen && (
              <div className={`un-pop absolute left-0 top-[calc(100%+10px)] z-50 w-[min(92vw,360px)] overflow-hidden rounded-3xl ${t.panel}`}>
                <div className={`flex items-center justify-between border-b px-4 py-3 ${t.border}`}>
                  <span className="text-sm font-extrabold">اعلان‌ها {unread > 0 && <span className={t.accent}>({toFa(unread)} جدید)</span>}</span>
                  {unread > 0 && <button type="button" onClick={onReadAll} className={`text-[11px] font-bold ${t.accent}`}>خواندن همه</button>}
                </div>
                <ul className={`max-h-80 divide-y overflow-y-auto ${t.divide}`}>
                  {notifications.slice(0, 5).map((n) => (
                    <li key={n.id}>
                      <button type="button" onClick={() => { onReadNotif(n.id); setBellOpen(false); if (n.view) onNavigate(n.view); }}
                        className={`flex w-full items-start gap-3 px-4 py-3 text-right ${t.hover}`}>
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${ACCENT[n.type]}`}><Icon name={NOTIF_ICON[n.type]} size={16} /></span>
                        <span className="min-w-0 flex-1">
                          <span className={`block text-[13px] leading-6 ${n.read ? t.muted : "font-bold"}`}>{n.title}</span>
                          <span className={`text-[11px] ${t.muted}`}>{timeAgo(n.at)}</span>
                        </span>
                        {!n.read && <span className="mt-2 h-2 w-2 rounded-full bg-[#e2b27a]" />}
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => { setBellOpen(false); onNavigate("notifications"); }} className={`w-full border-t py-3 text-xs font-bold ${t.border} ${t.accent}`}>مشاهده همه اعلان‌ها</button>
              </div>
            )}
          </div>
        </div>
      </div>
      {mobileSearch && <div className="un-pop px-4 pb-3 md:hidden">{searchBox}</div>}
    </header>
  );
}

/* ---------------- Property card ---------------- */
function PropertyCard({ p, t, fav, onFav, onOpen, compact }) {
  return (
    <article className={`group flex flex-col overflow-hidden rounded-[22px] transition-transform duration-300 hover:-translate-y-1 ${t.cardSoft}`}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <button type="button" onClick={() => onOpen(p)} className="block h-full w-full" aria-label={`مشاهده ${p.title}`}>
          <img src={p.images[0]} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        </button>
        <Pill className={`absolute right-3 top-3 ${p.deal === "sale" ? "bg-[#1b1410]/80 text-[#f0c992]" : "bg-[#e2b27a] text-[#21170f]"} backdrop-blur`}>{p.deal === "sale" ? "فروش" : "اجاره"}</Pill>
        {p.featured && <Pill className="absolute right-3 top-11 bg-rose-600/90 text-white"><Icon name="sparkle" size={11} />ویژه</Pill>}
        <button type="button" onClick={() => onFav(p.id)} aria-pressed={fav} aria-label={fav ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
          className={`absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-full backdrop-blur transition active:scale-75 ${fav ? "bg-white text-rose-600" : "bg-black/40 text-white hover:bg-black/60"}`}>
          <Icon name="heart" size={17} fill={fav ? "currentColor" : "none"} />
        </button>
      </div>
      <button type="button" onClick={() => onOpen(p)} className="flex flex-1 flex-col p-3.5 text-right">
        <h3 className={`${HEADING} line-clamp-1 text-[14px] font-extrabold ${t.heading}`}>{p.title}</h3>
        <p className={`mt-1 flex items-center gap-1 text-[11px] ${t.muted}`}><Icon name="pin" size={12} />{p.city}، {p.district}</p>
        <p className={`mt-2.5 text-[13px] font-extrabold ${t.accent}`}>{priceLabel(p)}</p>
        {!compact && (
          <div className={`mt-3 flex items-center justify-between border-t pt-2.5 text-[11px] ${t.border} ${t.muted}`}>
            <span className="flex items-center gap-1"><Icon name="area" size={13} />{toFa(p.area)} متر</span>
            <span className="flex items-center gap-1"><Icon name="bed" size={13} />{toFa(p.rooms)} خواب</span>
            <span className="flex items-center gap-1"><Icon name="bath" size={13} />{toFa(p.baths)} سرویس</span>
          </div>
        )}
      </button>
    </article>
  );
}

/* ---------------- Property details ---------------- */
function PropertyModal({ p, t, onClose, fav, onFav, onBook, onMessage, onTour, toast }) {
  const [img, setImg] = useState(0);
  useEffect(() => setImg(0), [p?.id]);
  if (!p) return null;
  const advisor = ADVISORS[p.advisor];
  const share = async () => {
    const url = `${window.location.origin}${LISTINGS_PAGE}?id=${p.id}`;
    try {
      if (navigator.share) await navigator.share({ title: p.title, url });
      else { await navigator.clipboard.writeText(url); toast("لینک ملک کپی شد"); }
    } catch { /* user cancelled */ }
  };
  return (
    <Modal open={!!p} onClose={onClose} t={t} title={p.title} size="lg"
      footer={
        <div className="flex flex-wrap gap-2">
          <Btn t={t} className="flex-1" onClick={() => onBook(p)}><Icon name="calendar" size={17} />درخواست بازدید</Btn>
          {advisor && <Btn t={t} variant="secondary" className="flex-1" onClick={() => onMessage(p)}><Icon name="message" size={17} />گفتگو با مشاور</Btn>}
        </div>
      }>
      <div className="relative aspect-[16/9] bg-black">
        <img src={p.images[img]} alt={p.title} className="h-full w-full object-cover" />
        {p.images.length > 1 && (
          <>
            <button type="button" aria-label="تصویر قبلی" onClick={() => setImg((i) => (i - 1 + p.images.length) % p.images.length)} className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white backdrop-blur hover:bg-black/65"><Icon name="chevronRight" /></button>
            <button type="button" aria-label="تصویر بعدی" onClick={() => setImg((i) => (i + 1) % p.images.length)} className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white backdrop-blur hover:bg-black/65"><Icon name="chevronLeft" /></button>
            <span className={`absolute bottom-3 right-3 rounded-full px-3 py-1 text-xs ${t.chip}`}>{toFa(img + 1)} / {toFa(p.images.length)}</span>
          </>
        )}
        <div className="absolute bottom-3 left-3 flex gap-2">
          <button type="button" onClick={() => onTour(p)} className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold ${t.chip}`}><Icon name="rotate" size={15} />تور ۳۶۰</button>
          <button type="button" onClick={share} aria-label="اشتراک‌گذاری" className={`grid h-9 w-9 place-items-center rounded-full ${t.chip}`}><Icon name="share" size={15} /></button>
          <button type="button" onClick={() => onFav(p.id)} aria-label="علاقه‌مندی" className={`grid h-9 w-9 place-items-center rounded-full ${fav ? "bg-white text-rose-600" : t.chip}`}><Icon name="heart" size={16} fill={fav ? "currentColor" : "none"} /></button>
        </div>
      </div>
      {p.images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto px-5 pt-4 sm:px-6">
          {p.images.map((src, i) => (
            <button key={i} type="button" onClick={() => setImg(i)} className={`h-14 w-20 shrink-0 overflow-hidden rounded-xl ring-2 transition ${i === img ? "ring-[#e2b27a]" : "ring-transparent opacity-60 hover:opacity-100"}`}>
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="space-y-5 px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className={`flex items-center gap-1 text-xs ${t.muted}`}><Icon name="pin" size={13} />{p.city}، {p.district}{p.address ? `، ${p.address}` : ""}</p>
            <p className={`${HEADING} mt-2 text-xl font-black ${t.accent}`}>{priceLabel(p)}</p>
            {p.deal === "sale" && p.price > 0 && p.area > 0 && <p className={`mt-1 text-[11px] ${t.muted}`}>هر متر {priceWords(Math.round(p.price / p.area))}</p>}
          </div>
          {p.negotiable && <Pill className={t.accentBg}>قابل مذاکره</Pill>}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[["area", "متراژ", `${toFa(p.area)} متر`], ["bed", "اتاق خواب", toFa(p.rooms)], ["bath", "سرویس", toFa(p.baths)], ["calendar", "سال ساخت", toFa(p.year || "—")]].map(([ic, l, v]) => (
            <div key={l} className={`rounded-2xl p-3 ${t.cardSoft}`}>
              <span className={`flex items-center gap-1 text-[11px] ${t.muted}`}><Icon name={ic} size={13} />{l}</span>
              <span className="mt-1 block text-sm font-extrabold">{v}</span>
            </div>
          ))}
        </div>
        {p.amenities?.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-extrabold">امکانات</h4>
            <div className="flex flex-wrap gap-2">
              {p.amenities.map((a) => <Pill key={a} className={t.cardSoft}><Icon name="check" size={12} className={t.accent} />{AMENITIES.find((x) => x.id === a)?.label || a}</Pill>)}
            </div>
          </div>
        )}
        {p.description && <p className={`text-sm leading-8 ${t.body}`}>{p.description}</p>}
        {advisor && (
          <div className={`flex items-center gap-3 rounded-2xl p-3 ${t.cardSoft}`}>
            <img src={advisor.avatar} alt={advisor.name} className="h-12 w-12 rounded-full object-cover" />
            <div className="flex-1">
              <p className="text-sm font-extrabold">{advisor.name}</p>
              <p className={`text-[11px] ${t.muted}`}>{advisor.role}</p>
            </div>
            <a href={`tel:${advisor.phone}`} aria-label="تماس با مشاور" className={`grid h-11 w-11 place-items-center rounded-2xl ${t.accentBg}`}><Icon name="phone" size={18} /></a>
          </div>
        )}
      </div>
    </Modal>
  );
}

/* ---------------- Book / reschedule a visit ---------------- */
const SLOTS = [9, 10, 11, 12, 14, 15, 16, 17, 18, 19];

function BookVisitModal({ state, onClose, onSubmit, t }) {
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => inDays(i + 1, 0)), []);
  const [day, setDay] = useState(days[0]);
  const [hour, setHour] = useState(null);
  const [note, setNote] = useState("");
  useEffect(() => {
    if (!state) return;
    if (state.visit) {
      const d = new Date(state.visit.at);
      const start = new Date(d); start.setHours(0, 0, 0, 0);
      setDay(days.find((x) => x === start.getTime()) ?? days[0]);
      setHour(d.getHours());
      setNote(state.visit.note || "");
    } else { setDay(days[0]); setHour(null); setNote(""); }
  }, [state, days]);
  const p = state?.property;
  return (
    <Modal open={!!state} onClose={onClose} t={t} title={state?.visit ? "تغییر زمان بازدید" : "درخواست بازدید"} size="md"
      footer={
        <Btn t={t} className="w-full" disabled={hour == null}
          onClick={() => { const at = new Date(day); at.setHours(hour, 0, 0, 0); onSubmit({ property: p, visit: state.visit, at: at.getTime(), note }); }}>
          <Icon name="check" size={17} />{state?.visit ? "ثبت زمان جدید" : "ثبت درخواست بازدید"}
        </Btn>
      }>
      {p && (
        <div className="space-y-5 px-5 py-5 sm:px-6">
          <div className={`flex items-center gap-3 rounded-2xl p-3 ${t.cardSoft}`}>
            <img src={p.images[0]} alt="" className="h-14 w-20 rounded-xl object-cover" />
            <div><p className="text-sm font-extrabold">{p.title}</p><p className={`text-[11px] ${t.muted}`}>{p.city}، {p.district}</p></div>
          </div>
          <div>
            <p className="mb-2 text-sm font-extrabold">انتخاب روز</p>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {days.map((d) => (
                <button key={d} type="button" onClick={() => setDay(d)}
                  className={`flex w-[68px] shrink-0 flex-col items-center rounded-2xl border py-2.5 transition ${day === d ? t.selected : t.unselected}`}>
                  <span className="text-[11px]">{faDate(d, { weekday: "short" })}</span>
                  <span className="mt-0.5 text-lg font-black">{faDate(d, { day: "numeric" })}</span>
                  <span className="text-[10px] opacity-70">{faDate(d, { month: "short" })}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-extrabold">انتخاب ساعت</p>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
              {SLOTS.map((h) => (
                <button key={h} type="button" onClick={() => setHour(h)}
                  className={`rounded-xl border py-2.5 text-sm font-bold transition ${hour === h ? t.selected : t.unselected}`}>{toFa(`${h}:00`)}</button>
              ))}
            </div>
          </div>
          <Field t={t} label="توضیحات (اختیاری)">
            <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="مثلاً با خانواده می‌آیم" className={inputCls(t)} />
          </Field>
        </div>
      )}
    </Modal>
  );
}

/* ---------------- 360° tour (drag to look around) ---------------- */
function TourModal({ property, onClose, t }) {
  const rooms = property?.images?.length ? property.images : [heroImage, apartmentImage, saadatabadImage];
  const [room, setRoom] = useState(0);
  const [pos, setPos] = useState(0);
  const [auto, setAuto] = useState(true);
  const drag = useRef(null);
  useEffect(() => { setRoom(0); setPos(0); setAuto(true); }, [property]);
  useEffect(() => {
    if (!property || !auto) return;
    const id = setInterval(() => setPos((x) => x - 0.6), 30);
    return () => clearInterval(id);
  }, [property, auto]);
  const names = ["پذیرایی", "آشپزخانه", "اتاق خواب", "حیاط", "نمای بیرونی"];
  return (
    <Modal open={!!property} onClose={onClose} t={t} title={`تور مجازی ۳۶۰ — ${property?.title || ""}`} size="xl">
      <div
        className="relative h-[58dvh] cursor-grab touch-none select-none bg-black active:cursor-grabbing"
        style={{ backgroundImage: `url(${rooms[room]})`, backgroundSize: "auto 100%", backgroundRepeat: "repeat-x", backgroundPositionX: `${pos}px` }}
        onPointerDown={(e) => { setAuto(false); drag.current = { x: e.clientX, pos }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => drag.current && setPos(drag.current.pos + (e.clientX - drag.current.x))}
        onPointerUp={() => (drag.current = null)}
        role="img" aria-label="نمای ۳۶۰ درجه — برای چرخش بکشید">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
        <span className="pointer-events-none absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1.5 text-xs text-white backdrop-blur">
          <Icon name="rotate" size={14} />برای چرخش، تصویر را بکشید
        </span>
        <button type="button" onClick={() => setAuto((a) => !a)} className="absolute left-4 top-4 flex h-9 items-center gap-1.5 rounded-full bg-black/50 px-3 text-xs text-white backdrop-blur">
          <Icon name={auto ? "pause" : "play"} size={14} />{auto ? "توقف چرخش" : "چرخش خودکار"}
        </button>
        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2 overflow-x-auto px-4">
          {rooms.map((_, i) => (
            <button key={i} type="button" onClick={() => { setRoom(i); setPos(0); }}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold backdrop-blur transition ${i === room ? "bg-[#e2b27a] text-[#21170f]" : "bg-black/50 text-white hover:bg-black/70"}`}>
              {names[i] || `فضای ${toFa(i + 1)}`}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- Location picker (react-leaflet) ---------------- */
const PIN = L.divIcon({
  className: "",
  html: `<div style="transform:translate(-50%,-100%);width:38px;height:48px;filter:drop-shadow(0 8px 10px rgba(0,0,0,.35))">
    <svg viewBox="0 0 24 30" width="38" height="48"><path d="M12 29s10-9 10-17A10 10 0 0 0 2 12c0 8 10 17 10 17z" fill="#d6a56e" stroke="#21170f" stroke-width="1.4"/><circle cx="12" cy="12" r="4" fill="#21170f"/></svg></div>`,
  iconSize: [0, 0],
});

function MapClicks({ onPick }) {
  useMapEvents({ click: (e) => onPick([e.latlng.lat, e.latlng.lng]) });
  return null;
}
function MapFly({ center, zoom }) {
  const map = useMap();
  useEffect(() => { map.flyTo(center, zoom, { duration: 0.8 }); }, [center[0], center[1]]); // eslint-disable-line
  useEffect(() => { const id = setTimeout(() => map.invalidateSize(), 250); return () => clearTimeout(id); }, [map]);
  return null;
}

function LocationPicker({ value, center, onChange, t, theme, error }) {
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");
  const pos = value ? [value.lat, value.lng] : null;
  const locate = () => {
    if (!navigator.geolocation) return setGeoError("مرورگر شما از موقعیت‌یابی پشتیبانی نمی‌کند.");
    setLocating(true); setGeoError("");
    navigator.geolocation.getCurrentPosition(
      (g) => { onChange({ lat: g.coords.latitude, lng: g.coords.longitude }); setLocating(false); },
      () => { setGeoError("دسترسی به موقعیت داده نشد. روی نقشه کلیک کنید."); setLocating(false); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };
  return (
    <div>
      <div className={`relative h-[260px] overflow-hidden rounded-3xl border sm:h-[300px] ${error ? "border-rose-400/70" : t.border} ${theme === "dark" ? "un-map-dark" : "un-map-light"}`}>
        <MapContainer center={pos || center} zoom={pos ? 16 : 13} className="h-full w-full" scrollWheelZoom>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" maxZoom={19} />
          <MapClicks onPick={([lat, lng]) => onChange({ lat, lng })} />
          <MapFly center={pos || center} zoom={pos ? 16 : 13} />
          {pos && (
            <Marker position={pos} icon={PIN} draggable
              eventHandlers={{ dragend: (e) => { const ll = e.target.getLatLng(); onChange({ lat: ll.lat, lng: ll.lng }); } }} />
          )}
        </MapContainer>
        <button type="button" onClick={locate} disabled={locating}
          className="absolute bottom-3 left-3 z-[500] flex h-10 items-center gap-1.5 rounded-2xl bg-[#1a1511]/90 px-3.5 text-xs font-bold text-white shadow-lg backdrop-blur hover:bg-[#1a1511] disabled:opacity-60">
          <Icon name="target" size={16} className={locating ? "animate-spin" : ""} />{locating ? "در حال یافتن..." : "موقعیت فعلی من"}
        </button>
        {!pos && (
          <span className="pointer-events-none absolute right-3 top-3 z-[500] rounded-2xl bg-[#1a1511]/85 px-3 py-2 text-[11px] font-bold text-white backdrop-blur">
            روی محل دقیق ملک کلیک کنید
          </span>
        )}
      </div>
      <p className={`mt-2 text-[11px] ${error || geoError ? "text-rose-400" : t.muted}`}>
        {error || geoError || (pos ? `موقعیت ثبت شد: ${toFa(pos[0].toFixed(5))}، ${toFa(pos[1].toFixed(5))} — برای جابجایی، پین را بکشید.` : "موقعیت دقیق فقط برای مشاور نمایش داده می‌شود.")}
      </p>
    </div>
  );
}

/* ---------------- Add / edit listing wizard ---------------- */
const STEPS = [
  { id: "type", label: "نوع ملک", icon: "home" },
  { id: "address", label: "آدرس", icon: "pin" },
  { id: "specs", label: "مشخصات", icon: "area" },
  { id: "price", label: "قیمت", icon: "tag" },
  { id: "photos", label: "تصاویر", icon: "image" },
  { id: "contact", label: "انتشار", icon: "send" },
];

const emptyListing = (profile) => ({
  deal: "sale", type: "apartment", city: "مشهد", district: "", address: "", plaque: "", unit: "", postal: "", lat: null, lng: null,
  area: "", land: "", rooms: "2", baths: "1", floor: "", totalFloors: "", year: "", doc: "سند تک‌برگ", amenities: [],
  price: "", deposit: "", rent: "", negotiable: false, convertible: false, title: "", description: "",
  images: [], contactName: profile?.name || "", phone: profile?.phone || "", showPhone: true, allowChat: true, agree: false,
});

function validate(step, d) {
  const e = {};
  if (step === "address") {
    if (!d.city) e.city = "شهر را انتخاب کنید";
    if (!d.district) e.district = "منطقه یا محله را انتخاب کنید";
    if (d.address.trim().length < 8) e.address = "آدرس را کامل‌تر بنویسید (خیابان، کوچه)";
    if (d.postal && onlyDigits(d.postal).length !== 10) e.postal = "کد پستی باید ۱۰ رقم باشد";
    if (d.lat == null) e.location = "موقعیت ملک را روی نقشه مشخص کنید";
  }
  if (step === "specs") {
    const a = Number(onlyDigits(d.area));
    if (!a || a < 10) e.area = "متراژ معتبر وارد کنید";
    if (a > 100000) e.area = "متراژ بیش از حد است";
    const y = Number(onlyDigits(d.year));
    if (d.year && (y < 1300 || y > 1410)) e.year = "سال ساخت شمسی، مثلاً ۱۴۰۰";
    if (d.floor && d.totalFloors && Number(onlyDigits(d.floor)) > Number(onlyDigits(d.totalFloors))) e.floor = "طبقه از تعداد کل طبقات بیشتر است";
  }
  if (step === "price") {
    if (d.deal === "sale" && !d.negotiable && !Number(onlyDigits(d.price))) e.price = "قیمت را وارد کنید یا «توافقی» را بزنید";
    if (d.deal === "rent" && !Number(onlyDigits(d.deposit)) && !Number(onlyDigits(d.rent))) e.deposit = "مبلغ رهن یا اجاره را وارد کنید";
    if (d.title.trim().length < 10) e.title = "عنوان حداقل ۱۰ حرف باشد";
    if (d.description.trim().length < 30) e.description = `توضیحات حداقل ۳۰ حرف (${toFa(d.description.trim().length)}/۳۰)`;
  }
  if (step === "photos" && d.images.length < 1) e.images = "حداقل یک تصویر اضافه کنید";
  if (step === "contact") {
    if (d.contactName.trim().length < 2) e.contactName = "نام را وارد کنید";
    if (!/^09\d{9}$/.test(onlyDigits(d.phone))) e.phone = "شماره موبایل معتبر نیست (مثلاً ۰۹۱۵۱۲۳۴۵۶۷)";
    if (!d.agree) e.agree = "پذیرش قوانین لازم است";
  }
  return e;
}

function MoneyInput({ t, value, onChange, error, placeholder, ...rest }) {
  const n = Number(onlyDigits(value));
  return (
    <div>
      <div className="relative">
        <input inputMode="numeric" dir="ltr" value={n ? fmt(n) : ""} placeholder={placeholder}
          onChange={(e) => onChange(onlyDigits(e.target.value).slice(0, 15))} className={`${inputCls(t, error)} pl-16 text-left`} {...rest} />
        <span className={`absolute left-4 top-1/2 -translate-y-1/2 text-xs ${t.muted}`}>تومان</span>
      </div>
      {n > 0 && <p className={`mt-1.5 text-[11px] font-bold ${t.accent}`}>{priceWords(n)}</p>}
    </div>
  );
}

function Counter({ t, value, onChange, min = 0, max = 10, label }) {
  const v = Number(value || 0);
  return (
    <div className={`flex items-center justify-between rounded-2xl px-2 py-1.5 ${t.field}`}>
      <button type="button" aria-label={`افزایش ${label}`} onClick={() => onChange(String(Math.min(max, v + 1)))} className={`grid h-9 w-9 place-items-center rounded-xl ${t.secondary}`}><Icon name="plus" size={16} /></button>
      <span className="text-base font-black">{v >= max ? `${toFa(max)}+` : toFa(v)}</span>
      <button type="button" aria-label={`کاهش ${label}`} onClick={() => onChange(String(Math.max(min, v - 1)))} className={`grid h-9 w-9 place-items-center rounded-xl ${t.secondary}`}><span className="h-0.5 w-3.5 rounded bg-current" /></button>
    </div>
  );
}

function ListingWizard({ open, editing, onClose, onSave, profile, t, theme, toast }) {
  const [step, setStep] = useState(0);
  const [d, setD] = useState(() => emptyListing(profile));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);
  const bodyRef = useRef(null);

  // load draft or the listing being edited
  useEffect(() => {
    if (!open) return;
    setStep(0); setErrors({});
    if (editing) {
      setD({ ...emptyListing(profile), ...editing, price: String(editing.price || ""), deposit: String(editing.deposit || ""), rent: String(editing.rent || ""), area: String(editing.area || ""), rooms: String(editing.rooms ?? ""), baths: String(editing.baths ?? ""), floor: String(editing.floor || ""), totalFloors: String(editing.totalFloors || ""), year: String(editing.year || ""), agree: true });
    } else {
      try {
        const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
        if (draft) { setD({ ...emptyListing(profile), ...draft }); toast("پیش‌نویس قبلی شما بازیابی شد"); }
        else setD(emptyListing(profile));
      } catch { setD(emptyListing(profile)); }
    }
  }, [open]); // eslint-disable-line

  // autosave draft (new listings only)
  useEffect(() => {
    if (!open || editing) return;
    const id = setTimeout(() => { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch { /* full */ } }, 400);
    return () => clearTimeout(id);
  }, [d, open, editing]);

  useEffect(() => { bodyRef.current?.parentElement?.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);

  const set = (k, v) => { setD((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined, ...(k === "lat" ? { location: undefined } : {}) })); };
  const cur = STEPS[step].id;

  const next = () => {
    const e = validate(cur, d);
    setErrors(e);
    if (Object.keys(e).length) { toast("لطفاً موارد مشخص‌شده را کامل کنید", "error"); return; }
    if (step < STEPS.length - 1) setStep(step + 1);
    else submit();
  };
  const goTo = (i) => {
    if (i <= step) return setStep(i);
    for (let s = step; s < i; s++) {
      const e = validate(STEPS[s].id, d);
      if (Object.keys(e).length) { setStep(s); setErrors(e); return; }
    }
    setStep(i);
  };

  const addFiles = async (files) => {
    const list = Array.from(files || []).filter((f) => f.type.startsWith("image/"));
    const room = 10 - d.images.length;
    if (!list.length) return;
    if (room <= 0) return toast("حداکثر ۱۰ تصویر می‌توانید اضافه کنید", "error");
    const tooBig = list.filter((f) => f.size > 10 * 1024 * 1024);
    if (tooBig.length) toast("تصاویر بیشتر از ۱۰ مگابایت حذف شدند", "error");
    setBusy(true);
    try {
      const out = await Promise.all(list.filter((f) => f.size <= 10 * 1024 * 1024).slice(0, room).map((f) => compressImage(f)));
      setD((x) => ({ ...x, images: [...x.images, ...out] }));
      setErrors((e) => ({ ...e, images: undefined }));
    } catch { toast("خواندن تصویر ناموفق بود", "error"); }
    setBusy(false);
  };

  const submit = async () => {
    setBusy(true);
    const listing = {
      ...d,
      id: editing?.id || uid(),
      status: editing ? (editing.status === "rejected" ? "pending" : editing.status) : "pending",
      area: Number(onlyDigits(d.area)), land: Number(onlyDigits(d.land)) || 0, rooms: Number(d.rooms || 0), baths: Number(d.baths || 0),
      floor: Number(onlyDigits(d.floor)) || 0, totalFloors: Number(onlyDigits(d.totalFloors)) || 0, year: Number(onlyDigits(d.year)) || 0,
      price: Number(onlyDigits(d.price)) || 0, deposit: Number(onlyDigits(d.deposit)) || 0, rent: Number(onlyDigits(d.rent)) || 0,
      postal: onlyDigits(d.postal), phone: onlyDigits(d.phone),
      views: editing?.views || 0, featured: editing?.featured || false, createdAt: editing?.createdAt || Date.now(), updatedAt: Date.now(),
    };
    delete listing.agree;
    try {
      if (LISTINGS_API_URL) {
        const res = await fetch(`${LISTINGS_API_URL}${editing ? `/${listing.id}` : ""}`, {
          method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(listing),
        });
        if (!res.ok) throw new Error(String(res.status));
      }
      if (!editing) localStorage.removeItem(DRAFT_KEY);
      onSave(listing, !!editing);
    } catch {
      toast("ارسال آگهی ناموفق بود. اتصال اینترنت را بررسی کنید.", "error");
    }
    setBusy(false);
  };

  const discardDraft = () => { localStorage.removeItem(DRAFT_KEY); setD(emptyListing(profile)); setStep(0); setErrors({}); toast("پیش‌نویس پاک شد"); };

  const city = CITIES[d.city] || CITIES["مشهد"];
  const preview = { ...d, id: "preview", area: Number(onlyDigits(d.area)) || 0, rooms: Number(d.rooms || 0), baths: Number(d.baths || 0), price: Number(onlyDigits(d.price)), deposit: Number(onlyDigits(d.deposit)), rent: Number(onlyDigits(d.rent)), images: d.images.length ? d.images : [heroImage] };
  const isLand = d.type === "land";

  return (
    <Modal open={open} onClose={onClose} t={t} size="lg" bare title={editing ? "ویرایش آگهی" : "ثبت آگهی ملک"}
      footer={
        <div className="flex items-center gap-2">
          {step > 0 && <Btn t={t} variant="secondary" onClick={() => setStep(step - 1)}><Icon name="chevronRight" size={17} />قبلی</Btn>}
          <Btn t={t} className="flex-1" onClick={next} disabled={busy}>
            {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : null}
            {step === STEPS.length - 1 ? (editing ? "ذخیره تغییرات" : "ثبت و انتشار آگهی") : "مرحله بعد"}
            {step < STEPS.length - 1 && <Icon name="chevronLeft" size={17} />}
          </Btn>
        </div>
      }>
      {/* header */}
      <div className={`sticky top-0 z-10 border-b px-5 pb-4 pt-5 sm:px-6 ${t.border} ${t.panel.split(" ")[0]}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className={`${HEADING} text-lg font-black`}>{editing ? "ویرایش آگهی" : "ثبت آگهی ملک"}</h2>
            <p className={`mt-0.5 text-xs ${t.muted}`}>مرحله {toFa(step + 1)} از {toFa(STEPS.length)} — {STEPS[step].label}{!editing && " · ذخیره خودکار"}</p>
          </div>
          <div className="flex items-center gap-1">
            {!editing && step === 0 && <button type="button" onClick={discardDraft} className={`rounded-xl px-2 py-1 text-[11px] font-bold ${t.muted} hover:text-rose-400`}>شروع از نو</button>}
            <IconBtn t={t} icon="x" label="بستن" onClick={onClose} />
          </div>
        </div>
        <ol className="mt-4 flex gap-1.5">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex-1">
              <button type="button" onClick={() => goTo(i)} className="group block w-full text-right" aria-label={s.label} aria-current={i === step ? "step" : undefined}>
                <span className={`block h-1.5 rounded-full transition-colors ${i <= step ? "bg-gradient-to-l from-[#e8bd86] to-[#c99560]" : "bg-zinc-500/25"}`} />
                <span className={`mt-1.5 hidden items-center gap-1 text-[11px] font-bold sm:flex ${i === step ? t.accent : t.muted}`}><Icon name={i < step ? "checkCircle" : s.icon} size={13} />{s.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div ref={bodyRef} className="space-y-6 px-5 py-6 sm:px-6">
        {cur === "type" && (
          <>
            <div>
              <p className="mb-3 text-sm font-extrabold">نوع معامله</p>
              <div className="grid grid-cols-2 gap-3">
                {DEALS.map((x) => (
                  <button key={x.id} type="button" onClick={() => set("deal", x.id)} aria-pressed={d.deal === x.id}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-right transition ${d.deal === x.id ? t.selected : t.unselected}`}>
                    <span className={`grid h-11 w-11 place-items-center rounded-xl ${t.accentBg}`}><Icon name={x.icon} size={20} /></span>
                    <span className="text-sm font-extrabold">{x.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-3 text-sm font-extrabold">نوع ملک</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {PROPERTY_TYPES.map((x) => (
                  <button key={x.id} type="button" onClick={() => set("type", x.id)} aria-pressed={d.type === x.id}
                    className={`flex flex-col items-center gap-2 rounded-2xl border px-3 py-5 transition ${d.type === x.id ? t.selected : t.unselected}`}>
                    <Icon name={x.icon} size={26} className={d.type === x.id ? t.accent : ""} />
                    <span className="text-[13px] font-bold">{x.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {cur === "address" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field t={t} label="شهر" required error={errors.city}>
                <select value={d.city} onChange={(e) => { set("city", e.target.value); set("district", ""); }} className={inputCls(t, errors.city)}>
                  {Object.keys(CITIES).map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field t={t} label="منطقه / محله" required error={errors.district}>
                <input list="un-districts" value={d.district} onChange={(e) => set("district", e.target.value)} placeholder="انتخاب یا تایپ کنید" className={inputCls(t, errors.district)} />
                <datalist id="un-districts">{city.districts.map((x) => <option key={x} value={x} />)}</datalist>
              </Field>
            </div>
            <Field t={t} label="آدرس کامل" required error={errors.address} hint="خیابان اصلی، فرعی، کوچه — آدرس کامل فقط برای مشاور نمایش داده می‌شود">
              <textarea rows={2} value={d.address} onChange={(e) => set("address", e.target.value)} placeholder="مثلاً: بلوار سجاد، بهارستان ۵، نبش کوچه دوم" className={inputCls(t, errors.address)} />
            </Field>
            <div className="grid grid-cols-3 gap-3">
              <Field t={t} label="پلاک"><input value={d.plaque} onChange={(e) => set("plaque", e.target.value)} className={inputCls(t)} /></Field>
              <Field t={t} label="واحد"><input value={d.unit} onChange={(e) => set("unit", e.target.value)} className={inputCls(t)} /></Field>
              <Field t={t} label="کد پستی" error={errors.postal}>
                <input inputMode="numeric" dir="ltr" maxLength={10} value={toFa(onlyDigits(d.postal))} onChange={(e) => set("postal", onlyDigits(e.target.value).slice(0, 10))} className={`${inputCls(t, errors.postal)} text-left`} />
              </Field>
            </div>
            <div>
              <p className="mb-2 flex items-center gap-1 text-xs font-bold">موقعیت روی نقشه <span className="text-rose-400">*</span></p>
              <LocationPicker t={t} theme={theme} center={city.center} error={errors.location}
                value={d.lat != null ? { lat: d.lat, lng: d.lng } : null}
                onChange={({ lat, lng }) => { set("lat", lat); set("lng", lng); }} />
            </div>
          </>
        )}

        {cur === "specs" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field t={t} label={isLand ? "متراژ زمین" : "متراژ بنا"} required error={errors.area}>
                <div className="relative">
                  <input inputMode="numeric" value={toFa(d.area)} onChange={(e) => set("area", onlyDigits(e.target.value).slice(0, 6))} className={`${inputCls(t, errors.area)} pl-14`} placeholder="۱۲۰" />
                  <span className={`absolute left-4 top-1/2 -translate-y-1/2 text-xs ${t.muted}`}>متر</span>
                </div>
              </Field>
              {(d.type === "villa" || d.type === "house") && (
                <Field t={t} label="متراژ زمین">
                  <input inputMode="numeric" value={toFa(d.land)} onChange={(e) => set("land", onlyDigits(e.target.value).slice(0, 6))} className={inputCls(t)} placeholder="۳۰۰" />
                </Field>
              )}
            </div>
            {!isLand && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <Field t={t} label="اتاق خواب"><Counter t={t} label="اتاق" value={d.rooms} onChange={(v) => set("rooms", v)} max={8} /></Field>
                  <Field t={t} label="سرویس بهداشتی"><Counter t={t} label="سرویس" value={d.baths} onChange={(v) => set("baths", v)} max={6} /></Field>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <Field t={t} label="طبقه" error={errors.floor}><input inputMode="numeric" value={toFa(d.floor)} onChange={(e) => set("floor", onlyDigits(e.target.value).slice(0, 3))} className={inputCls(t, errors.floor)} /></Field>
                  <Field t={t} label="تعداد طبقات"><input inputMode="numeric" value={toFa(d.totalFloors)} onChange={(e) => set("totalFloors", onlyDigits(e.target.value).slice(0, 3))} className={inputCls(t)} /></Field>
                  <Field t={t} label="سال ساخت" error={errors.year}><input inputMode="numeric" value={toFa(d.year)} onChange={(e) => set("year", onlyDigits(e.target.value).slice(0, 4))} placeholder="۱۴۰۲" className={inputCls(t, errors.year)} /></Field>
                </div>
              </>
            )}
            <Field t={t} label="وضعیت سند">
              <div className="flex flex-wrap gap-2">
                {DOCS.map((x) => (
                  <button key={x} type="button" onClick={() => set("doc", x)} className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${d.doc === x ? t.selected : t.unselected}`}>{x}</button>
                ))}
              </div>
            </Field>
            {!isLand && (
              <div>
                <p className="mb-2 text-xs font-bold">امکانات</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {AMENITIES.map((a) => {
                    const on = d.amenities.includes(a.id);
                    return (
                      <button key={a.id} type="button" aria-pressed={on} onClick={() => set("amenities", on ? d.amenities.filter((x) => x !== a.id) : [...d.amenities, a.id])}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-[13px] font-semibold transition ${on ? t.selected : t.unselected}`}>
                        <span className={`grid h-5 w-5 place-items-center rounded-md border ${on ? "border-[#d6a56e] bg-[#d6a56e] text-[#21170f]" : "border-current opacity-40"}`}>{on && <Icon name="check" size={12} strokeWidth={3} />}</span>
                        {a.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {cur === "price" && (
          <>
            {d.deal === "sale" ? (
              <Field t={t} label="قیمت کل" required={!d.negotiable} error={errors.price}>
                <MoneyInput t={t} value={d.price} onChange={(v) => set("price", v)} error={errors.price} placeholder="۰" />
                {Number(onlyDigits(d.price)) > 0 && Number(onlyDigits(d.area)) > 0 && (
                  <p className={`mt-1 text-[11px] ${t.muted}`}>قیمت هر متر: {priceWords(Math.round(Number(onlyDigits(d.price)) / Number(onlyDigits(d.area))))}</p>
                )}
              </Field>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field t={t} label="ودیعه (رهن)" error={errors.deposit}><MoneyInput t={t} value={d.deposit} onChange={(v) => set("deposit", v)} error={errors.deposit} placeholder="۰" /></Field>
                <Field t={t} label="اجاره ماهانه"><MoneyInput t={t} value={d.rent} onChange={(v) => set("rent", v)} placeholder="۰" /></Field>
              </div>
            )}
            <div className={`space-y-3 rounded-2xl p-4 ${t.cardSoft}`}>
              <div className="flex items-center justify-between gap-3"><span className="text-sm font-semibold">قیمت توافقی / قابل مذاکره</span><Toggle t={t} label="توافقی" checked={d.negotiable} onChange={(v) => set("negotiable", v)} /></div>
              {d.deal === "rent" && <div className="flex items-center justify-between gap-3"><span className="text-sm font-semibold">رهن و اجاره قابل تبدیل است</span><Toggle t={t} label="قابل تبدیل" checked={d.convertible} onChange={(v) => set("convertible", v)} /></div>}
            </div>
            <Field t={t} label="عنوان آگهی" required error={errors.title} hint={`${toFa(d.title.length)}/۶۰ — مثلاً «آپارتمان ۱۲۰ متری نوساز در الهیه»`}>
              <input maxLength={60} value={d.title} onChange={(e) => set("title", e.target.value)} className={inputCls(t, errors.title)}
                placeholder={`${PROPERTY_TYPES.find((x) => x.id === d.type)?.label} ${d.area ? toFa(d.area) + " متری" : ""} در ${d.district || d.city}`} />
            </Field>
            {!d.title && (
              <button type="button" onClick={() => set("title", `${PROPERTY_TYPES.find((x) => x.id === d.type)?.label} ${d.area ? toFa(d.area) + " متری " : ""}در ${d.district || d.city}`.replace(/\s+/g, " ").trim())}
                className={`-mt-3 flex items-center gap-1 text-[11px] font-bold ${t.accent}`}><Icon name="sparkle" size={13} />پیشنهاد عنوان</button>
            )}
            <Field t={t} label="توضیحات" required error={errors.description} hint={`${toFa(d.description.length)}/۱۰۰۰ — نورگیری، دسترسی‌ها، شرایط مالک و ...`}>
              <textarea rows={5} maxLength={1000} value={d.description} onChange={(e) => set("description", e.target.value)} className={inputCls(t, errors.description)}
                placeholder="ملک چه ویژگی‌هایی دارد؟ وضعیت بازسازی، دسترسی به مترو و مدرسه، چشم‌انداز..." />
            </Field>
          </>
        )}

        {cur === "photos" && (
          <>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
              className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-10 text-center transition ${dragOver ? "border-[#e2b27a] bg-[#e2b27a]/10" : errors.images ? "border-rose-400/70" : t.border}`}>
              <span className={`mb-3 grid h-14 w-14 place-items-center rounded-2xl ${t.accentBg}`}>{busy ? <span className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <Icon name="upload" size={26} />}</span>
              <p className="text-sm font-extrabold">تصاویر را اینجا رها کنید</p>
              <p className={`mt-1 text-xs ${t.muted}`}>یا از گالری انتخاب کنید — حداکثر ۱۰ تصویر، هر کدام تا ۱۰ مگابایت</p>
              <Btn t={t} variant="secondary" size="sm" className="mt-4" onClick={() => fileRef.current?.click()}><Icon name="image" size={15} />انتخاب تصاویر</Btn>
              <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            </div>
            {errors.images && <p className="-mt-3 text-[11px] font-semibold text-rose-400">{errors.images}</p>}
            {d.images.length > 0 && (
              <div>
                <p className={`mb-2 text-xs ${t.muted}`}>{toFa(d.images.length)} تصویر — اولین تصویر، تصویر اصلی آگهی است.</p>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                  {d.images.map((src, i) => (
                    <div key={i} className="group relative aspect-square overflow-hidden rounded-2xl">
                      <img src={src} alt={`تصویر ${toFa(i + 1)}`} className="h-full w-full object-cover" />
                      {i === 0 && <Pill className="absolute right-2 top-2 bg-[#e2b27a] text-[#21170f]">اصلی</Pill>}
                      <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-black/70 to-transparent p-1.5">
                        {i !== 0 ? (
                          <button type="button" onClick={() => set("images", [src, ...d.images.filter((_, j) => j !== i)])} className="rounded-lg bg-white/20 px-2 py-1 text-[10px] font-bold text-white backdrop-blur hover:bg-white/35">اصلی شود</button>
                        ) : <span />}
                        <button type="button" aria-label="حذف تصویر" onClick={() => set("images", d.images.filter((_, j) => j !== i))} className="grid h-7 w-7 place-items-center rounded-lg bg-rose-600/90 text-white"><Icon name="trash" size={13} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className={`flex gap-3 rounded-2xl p-4 text-xs leading-6 ${t.cardSoft} ${t.body}`}>
              <Icon name="info" size={18} className={t.accent} />
              آگهی‌های با تصاویر واضح و نورگیر تا ۵ برابر بیشتر دیده می‌شوند. از نمای بیرونی، پذیرایی، آشپزخانه و اتاق‌ها عکس بگذارید.
            </div>
          </>
        )}

        {cur === "contact" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field t={t} label="نام نمایش داده‌شده" required error={errors.contactName}><input value={d.contactName} onChange={(e) => set("contactName", e.target.value)} className={inputCls(t, errors.contactName)} /></Field>
              <Field t={t} label="شماره موبایل" required error={errors.phone}>
                <input inputMode="tel" dir="ltr" value={toFa(onlyDigits(d.phone))} onChange={(e) => set("phone", onlyDigits(e.target.value).slice(0, 11))} placeholder="۰۹۱۵۱۲۳۴۵۶۷" className={`${inputCls(t, errors.phone)} text-left`} />
              </Field>
            </div>
            <div className={`space-y-3 rounded-2xl p-4 ${t.cardSoft}`}>
              <div className="flex items-center justify-between gap-3"><span className="text-sm font-semibold">نمایش شماره تماس در آگهی</span><Toggle t={t} label="نمایش شماره" checked={d.showPhone} onChange={(v) => set("showPhone", v)} /></div>
              <div className="flex items-center justify-between gap-3"><span className="text-sm font-semibold">دریافت پیام در چت خانه‌نگار</span><Toggle t={t} label="چت" checked={d.allowChat} onChange={(v) => set("allowChat", v)} /></div>
            </div>
            <div>
              <p className="mb-3 text-sm font-extrabold">پیش‌نمایش آگهی</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-[240px_minmax(0,1fr)]">
                <PropertyCard p={preview} t={t} fav={false} onFav={() => {}} onOpen={() => {}} />
                <dl className={`grid grid-cols-2 content-start gap-x-4 gap-y-3 rounded-2xl p-4 text-xs ${t.cardSoft}`}>
                  {[["نوع", `${PROPERTY_TYPES.find((x) => x.id === d.type)?.label} · ${DEALS.find((x) => x.id === d.deal)?.label}`], ["آدرس", `${d.city}، ${d.district}`], ["متراژ", `${toFa(d.area)} متر`], ["سند", d.doc], ["تصاویر", `${toFa(d.images.length)} عدد`], ["امکانات", d.amenities.length ? `${toFa(d.amenities.length)} مورد` : "—"]].map(([k, v]) => (
                    <div key={k}><dt className={t.muted}>{k}</dt><dd className="mt-0.5 font-bold">{v}</dd></div>
                  ))}
                </dl>
              </div>
            </div>
            <label className={`flex cursor-pointer items-start gap-3 rounded-2xl p-3 text-sm ${errors.agree ? "ring-1 ring-rose-400/70" : ""}`}>
              <input type="checkbox" checked={d.agree} onChange={(e) => set("agree", e.target.checked)} className="mt-1 h-4 w-4 accent-[#d6a56e]" />
              <span className={`leading-7 ${t.body}`}>اطلاعات آگهی را درست وارد کرده‌ام و <a href="/rules" target="_blank" rel="noreferrer" className={`font-bold underline ${t.accent}`}>قوانین ثبت آگهی</a> خانه‌نگار را می‌پذیرم.</span>
            </label>
            {errors.agree && <p className="-mt-4 text-[11px] font-semibold text-rose-400">{errors.agree}</p>}
          </>
        )}
      </div>
    </Modal>
  );
}

/* ================= Views ================= */
const HERO_SLIDES = [
  { image: heroImage, title: "خانه ایده‌آل خود را پیدا کنید", text: "تجربه‌ای متفاوت در جستجوی ملک با خانه‌نگار" },
  { image: heroDayImage, title: "ملک خود را آگهی کنید", text: "در چند دقیقه آگهی بگذارید و به هزاران خریدار معرفی شوید", cta: "add" },
  { image: visionImage, title: "تور مجازی ۳۶۰ درجه", text: "قبل از بازدید، خانه را از هر زاویه ببینید", cta: "tour" },
];

function Hero({ t, profile, onAdd, onTour }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef(null);
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setI((x) => (x + 1) % HERO_SLIDES.length), 6000);
    return () => clearInterval(id);
  }, [paused]);
  const s = HERO_SLIDES[i];
  const firstName = (profile.name || "").split(" ")[0] || "دوست من";
  const cta = s.cta === "add"
    ? { label: "ثبت آگهی رایگان", icon: "plus", onClick: onAdd }
    : s.cta === "tour"
      ? { label: "مشاهده تور مجازی", icon: "rotate", onClick: onTour }
      : { label: "جستجوی پیشرفته", icon: "search", onClick: () => (window.location.href = LISTINGS_PAGE) };
  return (
    <section className="relative h-[220px] overflow-hidden rounded-[24px] sm:h-[245px] lg:h-[265px]"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 40) setI((x) => (x + (dx > 0 ? 1 : -1) + HERO_SLIDES.length) % HERO_SLIDES.length);
        touch.current = null;
      }}
      aria-roledescription="carousel" aria-label="اسلایدر خوش‌آمد">
      {HERO_SLIDES.map((x, k) => (
        <img key={k} src={x.image} alt="" className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ${k === i ? "scale-100 opacity-100" : "scale-105 opacity-0"}`} />
      ))}
      <div className="absolute inset-0 bg-gradient-to-l from-black/85 via-black/45 to-black/5" />
      <div key={i} className="un-rise relative flex h-full max-w-lg flex-col justify-center gap-2 px-5 sm:px-8">
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white ring-1 ring-white/15 backdrop-blur">
          {greeting()}، {firstName} <span aria-hidden="true">👋</span>
        </span>
        <h1 className={`${HEADING} text-xl font-bold leading-tight text-white sm:text-[28px]`}>{s.title}</h1>
        <p className="text-[13px] leading-6 text-white/75">{s.text}</p>
        <button type="button" onClick={cta.onClick}
          className="mt-1 inline-flex h-10 w-fit items-center gap-2 rounded-xl bg-gradient-to-l from-[#e8bd86] to-[#c99560] px-5 text-xs font-bold text-[#21170f] shadow-[0_8px_20px_rgba(214,165,110,0.28)] transition hover:brightness-110 active:scale-95">
          <Icon name={cta.icon} size={18} strokeWidth={2.2} />{cta.label}
        </button>
      </div>
      <div className="absolute bottom-4 left-4 flex items-center gap-1 rounded-full bg-black/45 p-1 text-white backdrop-blur">
        <button type="button" aria-label="اسلاید قبلی" onClick={() => setI((x) => (x - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/15"><Icon name="chevronRight" size={16} /></button>
        <span className="px-1 text-xs font-bold tabular-nums">{toFa(i + 1)} / {toFa(HERO_SLIDES.length)}</span>
        <button type="button" aria-label="اسلاید بعدی" onClick={() => setI((x) => (x + 1) % HERO_SLIDES.length)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/15"><Icon name="chevronLeft" size={16} /></button>
      </div>
      <div className="absolute bottom-6 right-6 flex gap-1.5 sm:right-10">
        {HERO_SLIDES.map((_, k) => (
          <button key={k} type="button" aria-label={`اسلاید ${toFa(k + 1)}`} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-[#e2b27a]" : "w-1.5 bg-white/40"}`} />
        ))}
      </div>
    </section>
  );
}

function Stats({ t, items }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
      {items.map((s) => (
        <button key={s.label} type="button" onClick={s.onClick}
          className={`group flex items-center gap-2.5 rounded-[20px] p-3 text-right transition hover:-translate-y-0.5 sm:p-4 ${t.card}`}>
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-transform group-hover:scale-105 sm:h-11 sm:w-11 ${s.tone}`}>
            <Icon name={s.icon} size={20} fill={s.fill ? "currentColor" : "none"} />
          </span>
          <span className="min-w-0">
            <span className={`${HEADING} block text-xl font-bold ${t.heading}`}>{s.value}</span>
            <span className={`block truncate text-[11px] ${t.muted}`}>{s.label}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function DashboardView(props) {
  const { t, profile, favorites, toggleFav, openProperty, visits, history, conversations, notifications, rating, onNavigate, onAdd, onTour, listings, onManageVisit } = props;
  const upcoming = visits.filter((v) => v.at > Date.now() && v.status !== "cancelled").sort((a, b) => a.at - b.at);
  const recommended = PROPERTIES.filter((p) => !favorites.includes(p.id)).concat(PROPERTIES.filter((p) => favorites.includes(p.id))).slice(0, 3);
  const activity = useMemo(() => {
    const a = [
      ...history.map((h) => ({ id: h.id, icon: "eye", tone: "bg-[#e2b27a]/15 text-[#e2b27a]", text: `بازدید از ${getProperty(h.propertyId, listings)?.title || "ملک"}`, at: h.at, view: "history" })),
      ...notifications.filter((n) => n.type === "message").map((n) => ({ id: n.id, icon: "message", tone: "bg-sky-500/15 text-sky-400", text: n.title, at: n.at, view: "messages" })),
      ...listings.map((l) => ({ id: l.id, icon: "layers", tone: "bg-emerald-500/15 text-emerald-400", text: `ثبت آگهی «${l.title}»`, at: l.createdAt, view: "listings" })),
    ];
    return a.sort((x, y) => y.at - x.at).slice(0, 5);
  }, [history, notifications, listings]);
  const unreadMsgs = conversations.reduce((s, c) => s + c.unread, 0);

  return (
    <div className="space-y-4 sm:space-y-5">
      <Hero t={t} profile={profile} onAdd={onAdd} onTour={() => onTour(PROPERTIES[0])} />
      <Stats t={t} items={[
        { label: "املاک موردعلاقه", value: toFa(favorites.length), icon: "heart", fill: true, tone: "bg-rose-500/15 text-rose-500", onClick: () => onNavigate("favorites") },
        { label: "بازدید رزروشده", value: toFa(upcoming.length), icon: "calendar", tone: "bg-[#e2b27a]/15 text-[#e2b27a]", onClick: () => onNavigate("visits") },
        { label: "بازدید اخیر", value: toFa(history.length), icon: "eye", tone: "bg-[#e2b27a]/15 text-[#e2b27a]", onClick: () => onNavigate("history") },
        { label: "امتیاز شما", value: toFa(rating), icon: "star", fill: true, tone: "bg-amber-400/15 text-amber-400", onClick: () => onNavigate("profile") },
      ]} />

      {/* mobile CTA */}
      <button type="button" onClick={onAdd} className="relative flex w-full items-center gap-3 overflow-hidden rounded-[20px] border border-[#e2b27a]/20 bg-gradient-to-l from-[#30231a] to-[#17110e] p-3 text-right lg:hidden">
        <img src={heroDayImage} alt="" className="h-16 w-20 rounded-xl object-cover" />
        <span className="flex-1">
          <span className={`${HEADING} block text-sm font-bold text-white`}>ملک خود را آگهی کنید</span>
          <span className="mt-1 block text-[10px] leading-5 text-white/60">فروش یا اجاره ملک خود را به هزاران نفر معرفی کنید</span>
        </span>
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#e2b27a] text-[#21170f]"><Icon name="plus" size={20} strokeWidth={2.4} /></span>
      </button>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Card t={t} className="min-w-0 p-4 sm:p-5">
          <SectionHead t={t} title="پیشنهادهای ویژه برای شما" icon="sparkle" action="مشاهده همه" onAction={() => (window.location.href = LISTINGS_PAGE)} />
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
            {recommended.map((p) => (
              <div key={p.id} className="w-[72%] shrink-0 snap-start sm:w-auto">
                <PropertyCard p={p} t={t} fav={favorites.includes(p.id)} onFav={toggleFav} onOpen={openProperty} />
              </div>
            ))}
          </div>
        </Card>

        <Card t={t} className="p-4 sm:p-5">
          <SectionHead t={t} title="آخرین فعالیت‌های شما" icon="clock" action="مشاهده همه" onAction={() => onNavigate("history")} />
          {activity.length ? (
            <ul className={`divide-y ${t.divide}`}>
              {activity.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => onNavigate(a.view)} className={`-mx-2 flex w-[calc(100%+16px)] items-center gap-3 rounded-2xl px-2 py-3 text-right ${t.hover}`}>
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${a.tone}`}><Icon name={a.icon} size={17} /></span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-[13px] font-semibold ${t.heading}`}>{a.text}</span>
                      <span className={`text-[11px] ${t.muted}`}>{faDate(a.at, { hour: "2-digit", minute: "2-digit" })}</span>
                    </span>
                    <span className={`shrink-0 text-[11px] ${t.muted}`}>{timeAgo(a.at)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <Empty t={t} icon="clock" title="هنوز فعالیتی ندارید" />}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <section className="relative flex min-h-[180px] overflow-hidden rounded-[24px] bg-[#17110e]">
          <img src={visionImage} alt="" className="absolute inset-y-0 left-0 h-full w-full object-cover opacity-60 sm:w-[55%] sm:opacity-100" />
          <div className="absolute inset-0 bg-gradient-to-l from-[#17110e] via-[#17110e]/85 to-transparent sm:via-[#17110e]/90 sm:to-transparent" />
          <span className="absolute bottom-5 left-6 hidden items-center gap-1 text-4xl font-black text-white/90 drop-shadow sm:flex">360<Icon name="rotate" size={30} /></span>
          <div className="relative flex max-w-sm flex-col justify-center gap-2.5 p-5 sm:p-6">
            <h3 className={`${HEADING} text-lg font-bold text-white`}>تور مجازی ۳۶۰ درجه</h3>
            <p className="text-[13px] leading-6 text-white/70">قبل از بازدید، خانه را تجربه کنید! با تور مجازی و نمای سه‌بعدی، در هر زمان و مکان.</p>
            <button type="button" onClick={() => onTour(PROPERTIES[0])} className="inline-flex h-10 w-fit items-center gap-2 rounded-xl bg-gradient-to-l from-[#e8bd86] to-[#c99560] px-4 text-xs font-bold text-[#21170f] transition hover:brightness-110 active:scale-95">
              <Icon name="arrowLeft" size={16} />مشاهده تور مجازی
            </button>
          </div>
        </section>

        <section className={`rounded-[28px] p-4 sm:p-5 ${t.lightCard}`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className={`${HEADING} text-base font-extrabold`}>قرارهای من</h2>
            <button type="button" onClick={() => onNavigate("visits")} className="flex items-center gap-1 text-xs font-bold text-[#a8703f]">مشاهده همه <Icon name="arrowLeft" size={14} /></button>
          </div>
          {upcoming.length ? (
            <div className="space-y-2.5">
              {upcoming.slice(0, 2).map((v) => {
                const p = getProperty(v.propertyId, listings);
                return (
                  <div key={v.id} className="flex items-center gap-3 rounded-2xl bg-[#f3ece2] p-2.5">
                    <img src={p?.images[0]} alt="" className="h-16 w-20 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-extrabold">بازدید از {p?.title}</p>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-[#7a6a58]"><Icon name="calendar" size={12} />{faDate(v.at)} · ساعت {toFa(new Date(v.at).getHours())}:۰۰</p>
                    </div>
                    <Pill className={VISIT_STATUS[v.status].cls}>{VISIT_STATUS[v.status].label}</Pill>
                  </div>
                );
              })}
              <button type="button" onClick={() => onManageVisit(upcoming[0])} className="mt-1 inline-flex h-10 items-center gap-1.5 rounded-2xl border border-[#76583f]/15 px-4 text-xs font-bold hover:bg-[#f3ece2]">
                <Icon name="arrowLeft" size={14} />مدیریت قرار
              </button>
            </div>
          ) : (
            <div className="py-6 text-center">
              <p className="text-sm text-[#7a6a58]">قرار بازدیدی ندارید</p>
              <button type="button" onClick={() => (window.location.href = LISTINGS_PAGE)} className="mt-3 text-xs font-bold text-[#a8703f]">پیدا کردن ملک برای بازدید</button>
            </div>
          )}
          {unreadMsgs > 0 && (
            <button type="button" onClick={() => onNavigate("messages")} className="mt-3 flex w-full items-center gap-2 rounded-2xl bg-sky-500/10 px-3 py-2.5 text-xs font-bold text-sky-700">
              <Icon name="message" size={15} />{toFa(unreadMsgs)} پیام خوانده‌نشده از مشاوران
            </button>
          )}
        </section>
      </div>
    </div>
  );
}

function getProperty(id, listings = []) {
  return PROPERTIES.find((p) => p.id === id) || listings.find((l) => l.id === id);
}

function PageHead({ t, title, text, children }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className={`${HEADING} text-xl font-black sm:text-2xl ${t.heading}`}>{title}</h1>
        {text && <p className={`mt-1 text-sm ${t.muted}`}>{text}</p>}
      </div>
      {children}
    </div>
  );
}

function Tabs({ t, value, onChange, items }) {
  return (
    <div className={`mb-5 flex gap-1 overflow-x-auto rounded-2xl p-1 ${t.cardSoft}`} role="tablist">
      {items.map((x) => (
        <button key={x.id} type="button" role="tab" aria-selected={value === x.id} onClick={() => onChange(x.id)}
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${value === x.id ? t.primary : `${t.muted} ${t.hover}`}`}>
          {x.label}{x.count != null && <span className="opacity-70">({toFa(x.count)})</span>}
        </button>
      ))}
    </div>
  );
}

function FavoritesView({ t, favorites, toggleFav, openProperty, listings }) {
  const [sort, setSort] = useState("recent");
  const items = favorites.map((id) => getProperty(id, listings)).filter(Boolean);
  const val = (p) => p.price || p.deposit || 0;
  const sorted = sort === "cheap" ? [...items].sort((a, b) => val(a) - val(b)) : sort === "expensive" ? [...items].sort((a, b) => val(b) - val(a)) : items;
  return (
    <>
      <PageHead t={t} title="املاک موردعلاقه" text={`${toFa(items.length)} ملک ذخیره کرده‌اید`}>
        {items.length > 1 && (
          <select value={sort} onChange={(e) => setSort(e.target.value)} className={`h-11 rounded-2xl px-4 text-sm outline-none ${t.field}`} aria-label="مرتب‌سازی">
            <option value="recent">جدیدترین</option><option value="cheap">ارزان‌ترین</option><option value="expensive">گران‌ترین</option>
          </select>
        )}
      </PageHead>
      {sorted.length ? (
        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {sorted.map((p) => <PropertyCard key={p.id} p={p} t={t} fav onFav={toggleFav} onOpen={openProperty} />)}
        </div>
      ) : (
        <Card t={t}><Empty t={t} icon="heart" title="هنوز ملکی را نپسندیده‌اید" text="روی قلب هر ملک بزنید تا اینجا ذخیره شود." action="جستجوی املاک" onAction={() => (window.location.href = LISTINGS_PAGE)} /></Card>
      )}
    </>
  );
}

function MyListingsView({ t, listings, onAdd, onEdit, onDelete, onToggle, onFeature, openProperty }) {
  const [tab, setTab] = useState("all");
  const list = tab === "all" ? listings : listings.filter((l) => l.status === tab);
  const count = (s) => listings.filter((l) => l.status === s).length;
  return (
    <>
      <PageHead t={t} title="آگهی‌های من" text="آگهی‌های فروش و اجاره خود را مدیریت کنید">
        <Btn t={t} onClick={onAdd}><Icon name="plus" size={18} strokeWidth={2.4} />ثبت آگهی جدید</Btn>
      </PageHead>
      <Tabs t={t} value={tab} onChange={setTab} items={[
        { id: "all", label: "همه", count: listings.length }, { id: "active", label: "فعال", count: count("active") },
        { id: "pending", label: "در انتظار تأیید", count: count("pending") }, { id: "paused", label: "متوقف", count: count("paused") },
      ]} />
      {list.length ? (
        <div className="space-y-3">
          {list.map((l) => (
            <Card key={l.id} t={t} as="article" className="flex flex-col gap-4 p-3 sm:flex-row sm:items-center sm:p-4">
              <button type="button" onClick={() => openProperty(l)} className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-2xl sm:aspect-[4/3] sm:w-40">
                <img src={l.images[0] || heroImage} alt={l.title} className="h-full w-full object-cover" />
                {l.featured && <Pill className="absolute right-2 top-2 bg-rose-600 text-white"><Icon name="sparkle" size={11} />ویژه</Pill>}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Pill className={LISTING_STATUS[l.status].cls}>{l.status === "pending" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}{LISTING_STATUS[l.status].label}</Pill>
                  <Pill className={t.cardSoft}>{DEALS.find((x) => x.id === l.deal)?.label}</Pill>
                </div>
                <h3 className={`${HEADING} mt-2 truncate text-[15px] font-extrabold ${t.heading}`}>{l.title}</h3>
                <p className={`mt-1 flex items-center gap-1 text-xs ${t.muted}`}><Icon name="pin" size={12} />{l.city}، {l.district} · {toFa(l.area)} متر</p>
                <p className={`mt-2 text-sm font-extrabold ${t.accent}`}>{l.negotiable && !l.price && !l.deposit ? "توافقی" : priceLabel(l)}</p>
                <div className={`mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] ${t.muted}`}>
                  <span className="flex items-center gap-1"><Icon name="eye" size={13} />{toFa(l.views)} بازدید</span>
                  <span className="flex items-center gap-1"><Icon name="clock" size={13} />{timeAgo(l.updatedAt || l.createdAt)}</span>
                  <span className="flex items-center gap-1"><Icon name="image" size={13} />{toFa(l.images.length)} تصویر</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:w-32 sm:flex-col">
                <Btn t={t} variant="secondary" size="sm" onClick={() => onEdit(l)}><Icon name="edit" size={14} /><span>ویرایش</span></Btn>
                <Btn t={t} variant="secondary" size="sm" disabled={l.status === "pending"} onClick={() => onToggle(l)}>
                  <Icon name={l.status === "paused" ? "play" : "pause"} size={14} /><span>{l.status === "paused" ? "فعال‌سازی" : "توقف"}</span>
                </Btn>
                <Btn t={t} variant="secondary" size="sm" disabled={l.status !== "active" || l.featured} onClick={() => onFeature(l)}><Icon name="sparkle" size={14} /><span>{l.featured ? "ویژه است" : "ویژه کن"}</span></Btn>
                <Btn t={t} variant="danger" size="sm" onClick={() => onDelete(l)}><Icon name="trash" size={14} /><span>حذف</span></Btn>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card t={t}><Empty t={t} icon="layers" title={tab === "all" ? "هنوز آگهی ثبت نکرده‌اید" : "آگهی‌ای در این بخش نیست"} text="آدرس و مشخصات ملک را وارد کنید تا آگهی شما برای هزاران خریدار و مستأجر نمایش داده شود." action="ثبت اولین آگهی" onAction={onAdd} /></Card>
      )}
    </>
  );
}

function VisitsView({ t, visits, listings, onReschedule, onCancel, openProperty }) {
  const [tab, setTab] = useState("upcoming");
  const now = Date.now();
  const up = visits.filter((v) => v.at > now && v.status !== "cancelled").sort((a, b) => a.at - b.at);
  const past = visits.filter((v) => v.at <= now || v.status === "cancelled").sort((a, b) => b.at - a.at);
  const list = tab === "upcoming" ? up : past;
  return (
    <>
      <PageHead t={t} title="بازدیدهای من" text="قرارهای بازدید حضوری با مشاوران" />
      <Tabs t={t} value={tab} onChange={setTab} items={[{ id: "upcoming", label: "پیش رو", count: up.length }, { id: "past", label: "گذشته و لغوشده", count: past.length }]} />
      {list.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((v) => {
            const p = getProperty(v.propertyId, listings);
            if (!p) return null;
            const d = new Date(v.at);
            const canEdit = tab === "upcoming";
            return (
              <Card key={v.id} t={t} as="article" className="p-4">
                <div className="flex gap-3">
                  <div className={`flex w-16 shrink-0 flex-col items-center justify-center rounded-2xl py-2 ${t.accentBg}`}>
                    <span className="text-[11px]">{faDate(v.at, { weekday: "short" })}</span>
                    <span className="text-xl font-black">{faDate(v.at, { day: "numeric" })}</span>
                    <span className="text-[10px]">{faDate(v.at, { month: "short" })}</span>
                  </div>
                  <button type="button" onClick={() => openProperty(p)} className="min-w-0 flex-1 text-right">
                    <Pill className={VISIT_STATUS[v.status].cls}>{VISIT_STATUS[v.status].label}</Pill>
                    <h3 className={`mt-1.5 truncate text-sm font-extrabold ${t.heading}`}>{p.title}</h3>
                    <p className={`mt-1 flex items-center gap-1 text-[11px] ${t.muted}`}><Icon name="clock" size={12} />ساعت {toFa(`${d.getHours()}:00`)} · <Icon name="pin" size={12} />{p.district}</p>
                    {v.note && <p className={`mt-1 truncate text-[11px] ${t.muted}`}>«{v.note}»</p>}
                  </button>
                </div>
                {canEdit && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <Btn t={t} variant="secondary" size="sm" onClick={() => onReschedule(v)}><Icon name="calendar" size={14} />تغییر زمان</Btn>
                    <a href={`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`} target="_blank" rel="noreferrer"
                      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-2xl text-xs font-bold ${t.secondary}`}><Icon name="map" size={14} />مسیریابی</a>
                    <Btn t={t} variant="danger" size="sm" onClick={() => onCancel(v)}><Icon name="x" size={14} />لغو</Btn>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <Card t={t}><Empty t={t} icon="calendar" title={tab === "upcoming" ? "بازدید پیش رویی ندارید" : "سابقه‌ای وجود ندارد"} text="از صفحه هر ملک «درخواست بازدید» بزنید." action="جستجوی املاک" onAction={() => (window.location.href = LISTINGS_PAGE)} /></Card>
      )}
    </>
  );
}

function HistoryView({ t, history, listings, openProperty, onClear, onRemove, favorites, toggleFav }) {
  const groups = useMemo(() => {
    const g = {};
    [...history].sort((a, b) => b.at - a.at).forEach((h) => {
      const diff = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(h.at).setHours(0, 0, 0, 0)) / 86400000);
      const k = diff <= 0 ? "امروز" : diff === 1 ? "دیروز" : diff < 7 ? "این هفته" : "قدیمی‌تر";
      (g[k] = g[k] || []).push(h);
    });
    return Object.entries(g);
  }, [history]);
  return (
    <>
      <PageHead t={t} title="تاریخچه بازدید" text="املاکی که اخیراً دیده‌اید">
        {history.length > 0 && <Btn t={t} variant="danger" size="sm" onClick={onClear}><Icon name="trash" size={14} />پاک کردن تاریخچه</Btn>}
      </PageHead>
      {groups.length ? groups.map(([label, items]) => (
        <section key={label} className="mb-6">
          <h2 className={`mb-3 text-xs font-extrabold ${t.muted}`}>{label}</h2>
          <Card t={t} className={`divide-y overflow-hidden ${t.divide}`}>
            {items.map((h) => {
              const p = getProperty(h.propertyId, listings);
              if (!p) return null;
              return (
                <div key={h.id} className={`flex items-center gap-3 p-3 ${t.hover}`}>
                  <button type="button" onClick={() => openProperty(p)} className="flex min-w-0 flex-1 items-center gap-3 text-right">
                    <img src={p.images[0]} alt="" className="h-14 w-20 rounded-xl object-cover" />
                    <span className="min-w-0">
                      <span className={`block truncate text-sm font-bold ${t.heading}`}>{p.title}</span>
                      <span className={`block text-[11px] ${t.muted}`}>{p.city}، {p.district} · {timeAgo(h.at)}</span>
                      <span className={`block text-xs font-bold ${t.accent}`}>{priceLabel(p)}</span>
                    </span>
                  </button>
                  <IconBtn t={t} icon="heart" label="علاقه‌مندی" onClick={() => toggleFav(p.id)} active={favorites.includes(p.id)} size={17} />
                  <IconBtn t={t} icon="x" label="حذف از تاریخچه" onClick={() => onRemove(h.id)} size={17} />
                </div>
              );
            })}
          </Card>
        </section>
      )) : <Card t={t}><Empty t={t} icon="history" title="تاریخچه خالی است" text="املاکی که مشاهده می‌کنید اینجا نمایش داده می‌شوند." /></Card>}
    </>
  );
}

function SavedSearchesView({ t, searches, setSearches, toast, confirm }) {
  const [form, setForm] = useState(null);
  const run = (s) => {
    const qs = new URLSearchParams({ q: s.query || "", city: s.city || "", deal: s.deal || "", ...(s.maxPrice ? { max: String(s.maxPrice) } : {}) });
    window.location.href = `${LISTINGS_PAGE}?${qs}`;
  };
  const save = () => {
    if (!form.title.trim()) return toast("یک نام برای جستجو بنویسید", "error");
    setSearches((x) => form.id ? x.map((s) => (s.id === form.id ? form : s)) : [{ ...form, id: uid(), at: Date.now() }, ...x]);
    setForm(null); toast("جستجو ذخیره شد");
  };
  return (
    <>
      <PageHead t={t} title="جستجوهای ذخیره‌شده" text="با روشن کردن هشدار، از ملک‌های جدید باخبر شوید">
        <Btn t={t} onClick={() => setForm({ title: "", query: "", city: "مشهد", deal: "sale", maxPrice: "", alerts: true })}><Icon name="plus" size={17} />جستجوی جدید</Btn>
      </PageHead>
      {searches.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {searches.map((s) => (
            <Card key={s.id} t={t} as="article" className="p-4">
              <div className="flex items-start gap-3">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${t.accentBg}`}><Icon name="search" size={19} /></span>
                <div className="min-w-0 flex-1">
                  <h3 className={`truncate text-sm font-extrabold ${t.heading}`}>{s.title}</h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {s.city && <Pill className={t.cardSoft}>{s.city}</Pill>}
                    <Pill className={t.cardSoft}>{DEALS.find((x) => x.id === s.deal)?.label}</Pill>
                    {s.query && <Pill className={t.cardSoft}>{s.query}</Pill>}
                    {Number(s.maxPrice) > 0 && <Pill className={t.cardSoft}>تا {priceWords(s.maxPrice)}</Pill>}
                  </div>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Toggle t={t} label="هشدار ملک جدید" checked={s.alerts} onChange={(v) => { setSearches((x) => x.map((y) => (y.id === s.id ? { ...y, alerts: v } : y))); toast(v ? "هشدار فعال شد" : "هشدار غیرفعال شد"); }} />
                  <span className={`text-[10px] ${t.muted}`}>هشدار</span>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <Btn t={t} size="sm" onClick={() => run(s)}><Icon name="search" size={14} />اجرا</Btn>
                <Btn t={t} variant="secondary" size="sm" onClick={() => setForm({ ...s })}><Icon name="edit" size={14} />ویرایش</Btn>
                <Btn t={t} variant="danger" size="sm" onClick={() => confirm({ title: "حذف جستجو", text: `«${s.title}» حذف شود؟`, confirm: "حذف", danger: true, onConfirm: () => setSearches((x) => x.filter((y) => y.id !== s.id)) })}><Icon name="trash" size={14} />حذف</Btn>
              </div>
            </Card>
          ))}
        </div>
      ) : <Card t={t}><Empty t={t} icon="search" title="جستجوی ذخیره‌شده‌ای ندارید" text="جستجوهای پرتکرار را ذخیره کنید تا با یک کلیک اجرا شوند." /></Card>}

      <Modal open={!!form} onClose={() => setForm(null)} t={t} title={form?.id ? "ویرایش جستجو" : "جستجوی جدید"} size="sm"
        footer={<Btn t={t} className="w-full" onClick={save}>ذخیره جستجو</Btn>}>
        {form && (
          <div className="space-y-4 px-5 py-5 sm:px-6">
            <Field t={t} label="نام جستجو" required><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="مثلاً ویلای شاندیز" className={inputCls(t)} /></Field>
            <Field t={t} label="عبارت"><input value={form.query} onChange={(e) => setForm({ ...form, query: e.target.value })} placeholder="آپارتمان، استخر..." className={inputCls(t)} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field t={t} label="شهر"><select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputCls(t)}>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></Field>
              <Field t={t} label="نوع معامله"><select value={form.deal} onChange={(e) => setForm({ ...form, deal: e.target.value })} className={inputCls(t)}>{DEALS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select></Field>
            </div>
            <Field t={t} label="حداکثر قیمت"><MoneyInput t={t} value={String(form.maxPrice || "")} onChange={(v) => setForm({ ...form, maxPrice: Number(v) || "" })} placeholder="بدون محدودیت" /></Field>
            <div className="flex items-center justify-between"><span className="text-sm font-semibold">هشدار ملک جدید</span><Toggle t={t} label="هشدار" checked={form.alerts} onChange={(v) => setForm({ ...form, alerts: v })} /></div>
          </div>
        )}
      </Modal>
    </>
  );
}

function MessagesView({ t, conversations, setConversations, listings, openProperty, activeId, setActiveId }) {
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [filter, setFilter] = useState("");
  const endRef = useRef(null);
  const active = conversations.find((c) => c.id === activeId);

  useEffect(() => {
    if (!activeId) return;
    setConversations((cs) => cs.map((c) => (c.id === activeId && c.unread ? { ...c, unread: 0 } : c)));
  }, [activeId, setConversations]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [active?.messages.length, typing]);

  const send = (e) => {
    e.preventDefault();
    const msg = text.trim();
    if (!msg || !active) return;
    const id = active.id;
    setConversations((cs) => cs.map((c) => (c.id === id ? { ...c, messages: [...c.messages, { id: uid(), from: "me", text: msg, at: Date.now() }] } : c)));
    setText("");
    // demo auto-reply — replace with your chat backend
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setConversations((cs) => cs.map((c) => (c.id === id ? { ...c, messages: [...c.messages, { id: uid(), from: "them", text: "پیام شما دریافت شد. به‌زودی با شما تماس می‌گیرم 🙏", at: Date.now() }] } : c)));
    }, 1600);
  };

  const list = conversations
    .filter((c) => !filter || ADVISORS[c.advisor]?.name.includes(filter) || getProperty(c.propertyId, listings)?.title.includes(filter))
    .sort((a, b) => (b.messages.at(-1)?.at || 0) - (a.messages.at(-1)?.at || 0));

  return (
    <>
      <PageHead t={t} title="پیام‌ها" text="گفتگو با مشاوران خانه‌نگار" />
      <Card t={t} className="grid h-[calc(100dvh-250px)] min-h-[440px] grid-cols-1 overflow-hidden md:grid-cols-[300px_minmax(0,1fr)] lg:h-[calc(100dvh-210px)]">
        <div className={`flex min-h-0 flex-col border-l ${t.border} ${active ? "hidden md:flex" : "flex"}`}>
          <div className="p-3">
            <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="جستجو در گفتگوها" className={`h-11 w-full rounded-2xl px-4 text-sm outline-none ${t.field}`} />
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {list.map((c) => {
              const a = ADVISORS[c.advisor];
              const last = c.messages.at(-1);
              return (
                <li key={c.id}>
                  <button type="button" onClick={() => setActiveId(c.id)}
                    className={`flex w-full items-center gap-3 px-3 py-3 text-right transition ${c.id === activeId ? t.accentBg : t.hover}`}>
                    <img src={a.avatar} alt="" className="h-12 w-12 rounded-full object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className={`truncate text-sm font-extrabold ${t.heading}`}>{a.name}</span>
                        <span className={`shrink-0 text-[10px] ${t.muted}`}>{last && timeAgo(last.at)}</span>
                      </span>
                      <span className={`block truncate text-[11px] ${t.muted}`}>{getProperty(c.propertyId, listings)?.title}</span>
                      <span className="flex items-center justify-between gap-2">
                        <span className={`truncate text-xs ${c.unread ? `font-bold ${t.heading}` : t.muted}`}>{last?.from === "me" ? "شما: " : ""}{last?.text}</span>
                        {c.unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">{toFa(c.unread)}</span>}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
            {!list.length && <li className={`p-6 text-center text-sm ${t.muted}`}>گفتگویی پیدا نشد</li>}
          </ul>
        </div>

        {active ? (
          <div className="flex min-h-0 flex-col">
            <div className={`flex items-center gap-3 border-b px-3 py-3 ${t.border}`}>
              <IconBtn t={t} icon="chevronRight" label="بازگشت" onClick={() => setActiveId(null)} className="md:hidden" />
              <img src={ADVISORS[active.advisor].avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-extrabold ${t.heading}`}>{ADVISORS[active.advisor].name}</p>
                <p className="text-[11px] text-emerald-500">{typing ? "در حال نوشتن..." : "آنلاین"}</p>
              </div>
              <a href={`tel:${ADVISORS[active.advisor].phone}`} aria-label="تماس" className={`grid h-11 w-11 place-items-center rounded-2xl ${t.accentBg}`}><Icon name="phone" size={18} /></a>
            </div>
            {getProperty(active.propertyId, listings) && (
              <button type="button" onClick={() => openProperty(getProperty(active.propertyId, listings))} className={`mx-3 mt-3 flex items-center gap-2 rounded-2xl p-2 text-right ${t.cardSoft}`}>
                <img src={getProperty(active.propertyId, listings).images[0]} alt="" className="h-10 w-14 rounded-lg object-cover" />
                <span className="min-w-0 flex-1 truncate text-xs font-bold">{getProperty(active.propertyId, listings).title}</span>
                <Icon name="chevronLeft" size={16} className={t.muted} />
              </button>
            )}
            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4">
              {active.messages.map((m) => (
                <div key={m.id} className={`flex ${m.from === "me" ? "justify-start" : "justify-end"}`}>
                  <div className={`max-w-[80%] rounded-3xl px-4 py-2.5 text-sm leading-7 ${m.from === "me" ? `${t.bubbleMe} rounded-br-md` : `${t.bubbleThem} rounded-bl-md`}`}>
                    {m.text}
                    <span className="mt-0.5 block text-[10px] opacity-60">{faDate(m.at, { hour: "2-digit", minute: "2-digit" })}</span>
                  </div>
                </div>
              ))}
              {typing && <div className="flex justify-end"><div className={`flex gap-1 rounded-3xl px-4 py-3 ${t.bubbleThem}`}>{[0, 1, 2].map((i) => <span key={i} className="un-dot h-2 w-2 rounded-full bg-current" style={{ animationDelay: `${i * 0.15}s` }} />)}</div></div>}
              <div ref={endRef} />
            </div>
            <form onSubmit={send} className={`flex items-center gap-2 border-t p-3 ${t.border}`}>
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="پیام خود را بنویسید..." aria-label="متن پیام" className={`h-12 flex-1 rounded-2xl px-4 text-sm outline-none ${t.field}`} />
              <button type="submit" disabled={!text.trim()} aria-label="ارسال" className={`grid h-12 w-12 place-items-center rounded-2xl transition disabled:opacity-40 ${t.primary}`}><Icon name="send" size={19} className="-scale-x-100" /></button>
            </form>
          </div>
        ) : (
          <div className="hidden items-center justify-center md:flex"><Empty t={t} icon="message" title="یک گفتگو را انتخاب کنید" text="از صفحه هر ملک می‌توانید با مشاور آن گفتگو کنید." /></div>
        )}
      </Card>
    </>
  );
}

function NotificationsView({ t, notifications, setNotifications, onNavigate }) {
  const [tab, setTab] = useState("all");
  const list = tab === "unread" ? notifications.filter((n) => !n.read) : notifications;
  const unread = notifications.filter((n) => !n.read).length;
  return (
    <>
      <PageHead t={t} title="اعلان‌ها" text={unread ? `${toFa(unread)} اعلان خوانده‌نشده` : "همه اعلان‌ها خوانده شده‌اند"}>
        <div className="flex gap-2">
          {unread > 0 && <Btn t={t} variant="secondary" size="sm" onClick={() => setNotifications((x) => x.map((n) => ({ ...n, read: true })))}><Icon name="check" size={14} />خواندن همه</Btn>}
          {notifications.length > 0 && <Btn t={t} variant="danger" size="sm" onClick={() => setNotifications([])}><Icon name="trash" size={14} />پاک کردن</Btn>}
        </div>
      </PageHead>
      <Tabs t={t} value={tab} onChange={setTab} items={[{ id: "all", label: "همه", count: notifications.length }, { id: "unread", label: "خوانده‌نشده", count: unread }]} />
      {list.length ? (
        <Card t={t} className={`divide-y overflow-hidden ${t.divide}`}>
          {list.map((n) => (
            <div key={n.id} className={`flex items-start gap-3 p-4 ${t.hover} ${n.read ? "" : "bg-[#e2b27a]/[0.04]"}`}>
              <button type="button" onClick={() => { setNotifications((x) => x.map((y) => (y.id === n.id ? { ...y, read: true } : y))); n.view && onNavigate(n.view); }} className="flex min-w-0 flex-1 items-start gap-3 text-right">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${ACCENT[n.type]}`}><Icon name={NOTIF_ICON[n.type]} size={19} /></span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm leading-6 ${n.read ? t.body : `font-extrabold ${t.heading}`}`}>{n.title}</span>
                  {n.text && <span className={`block text-xs leading-6 ${t.muted}`}>{n.text}</span>}
                  <span className={`text-[11px] ${t.muted}`}>{timeAgo(n.at)}</span>
                </span>
              </button>
              {!n.read && <span className="mt-2 h-2.5 w-2.5 rounded-full bg-[#e2b27a]" aria-label="جدید" />}
              <IconBtn t={t} icon="x" label="حذف اعلان" size={16} onClick={() => setNotifications((x) => x.filter((y) => y.id !== n.id))} />
            </div>
          ))}
        </Card>
      ) : <Card t={t}><Empty t={t} icon="bell" title="اعلانی ندارید" /></Card>}
    </>
  );
}

function ProfileView({ t, profile, setProfile, toast, stats }) {
  const [f, setF] = useState(profile);
  const [errors, setErrors] = useState({});
  useEffect(() => setF(profile), [profile]);
  const dirty = JSON.stringify(f) !== JSON.stringify(profile);
  const save = (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 3) er.name = "نام و نام خانوادگی را وارد کنید";
    if (!/^09\d{9}$/.test(onlyDigits(f.phone))) er.phone = "شماره موبایل معتبر نیست";
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) er.email = "ایمیل معتبر نیست";
    setErrors(er);
    if (Object.keys(er).length) return;
    setProfile({ ...f, phone: onlyDigits(f.phone) });
    toast("اطلاعات شما ذخیره شد");
  };
  return (
    <>
      <PageHead t={t} title="اطلاعات شخصی" text="این اطلاعات برای مشاوران و در آگهی‌های شما استفاده می‌شود" />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
        <Card t={t} className="flex flex-col items-center p-6 text-center">
          <Avatar profile={f} size={120} onUpload={(src) => { setF((x) => ({ ...x, avatar: src })); setProfile((p) => ({ ...p, avatar: src })); toast("عکس پروفایل به‌روز شد"); }} />
          <p className={`mt-2 text-[11px] ${t.muted}`}>برای تغییر عکس، روی آن بزنید</p>
          {f.avatar && <button type="button" onClick={() => { setF((x) => ({ ...x, avatar: "" })); setProfile((p) => ({ ...p, avatar: "" })); }} className="mt-1 text-[11px] font-bold text-rose-400">حذف عکس</button>}
          <h2 className={`${HEADING} mt-3 text-lg font-black ${t.heading}`}>{profile.name}</h2>
          <p className={`flex items-center gap-1 text-xs font-bold ${t.accent}`}><Icon name="crown" size={13} fill="currentColor" />{profile.member}</p>
          <div className={`mt-5 grid w-full grid-cols-3 divide-x divide-x-reverse rounded-2xl py-3 ${t.cardSoft} ${t.divide}`}>
            {stats.map(([k, v]) => <div key={k}><p className={`text-lg font-black ${t.heading}`}>{toFa(v)}</p><p className={`text-[10px] ${t.muted}`}>{k}</p></div>)}
          </div>
        </Card>
        <Card t={t} as="form" onSubmit={save} className="space-y-4 p-5 sm:p-6" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field t={t} label="نام و نام خانوادگی" required error={errors.name}><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" className={inputCls(t, errors.name)} /></Field>
            <Field t={t} label="شماره موبایل" required error={errors.phone}><input dir="ltr" inputMode="tel" value={toFa(onlyDigits(f.phone))} onChange={(e) => setF({ ...f, phone: onlyDigits(e.target.value).slice(0, 11) })} autoComplete="tel" className={`${inputCls(t, errors.phone)} text-left`} /></Field>
            <Field t={t} label="ایمیل" error={errors.email}><input dir="ltr" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" className={`${inputCls(t, errors.email)} text-left`} /></Field>
            <Field t={t} label="شهر محل سکونت"><select value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} className={inputCls(t)}>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></Field>
          </div>
          <Field t={t} label="درباره من" hint="مثلاً به دنبال آپارتمان ۲ خواب در غرب مشهد هستم"><textarea rows={3} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} className={inputCls(t)} /></Field>
          <div className="flex gap-2">
            <Btn t={t} type="submit" disabled={!dirty}><Icon name="check" size={17} />ذخیره تغییرات</Btn>
            {dirty && <Btn t={t} variant="secondary" onClick={() => { setF(profile); setErrors({}); }}>انصراف</Btn>}
          </div>
        </Card>
      </div>
    </>
  );
}

function SettingsView({ t, theme, setTheme, settings, setSettings, toast, confirm, onLogout, onReset }) {
  const [pw, setPw] = useState({ current: "", next: "", repeat: "" });
  const [show, setShow] = useState(false);
  const [pwErr, setPwErr] = useState({});
  const strength = [/.{8,}/, /[A-Z]/, /[a-z]/, /\d/, /[^\w\s]/].filter((r) => r.test(pw.next)).length;
  const changePw = (e) => {
    e.preventDefault();
    const er = {};
    if (!pw.current) er.current = "رمز فعلی را وارد کنید";
    if (pw.next.length < 8) er.next = "رمز جدید حداقل ۸ کاراکتر باشد";
    if (pw.next !== pw.repeat) er.repeat = "تکرار رمز یکسان نیست";
    setPwErr(er);
    if (Object.keys(er).length) return;
    setPw({ current: "", next: "", repeat: "" });
    toast("رمز عبور با موفقیت تغییر کرد");
  };
  const rows = [
    ["sms", "پیامک", "یادآوری بازدید و تأیید آگهی"],
    ["email", "ایمیل", "خلاصه هفتگی و رسید پرداخت"],
    ["push", "اعلان مرورگر", "پیام‌های جدید مشاوران"],
    ["priceAlerts", "تغییر قیمت", "وقتی قیمت ملک موردعلاقه تغییر کند"],
    ["newsletter", "خبرنامه", "پیشنهادهای ویژه و اخبار بازار مسکن"],
  ];
  return (
    <>
      <PageHead t={t} title="تنظیمات حساب" />
      <div className="grid gap-5 xl:grid-cols-2">
        <Card t={t} className="p-5 sm:p-6">
          <SectionHead t={t} title="ظاهر" icon="sun" />
          <div className="grid grid-cols-2 gap-3">
            {[["light", "روشن", "sun"], ["dark", "تیره", "moon"]].map(([id, l, ic]) => (
              <button key={id} type="button" onClick={() => setTheme(id)} aria-pressed={theme === id} className={`flex items-center justify-center gap-2 rounded-2xl border py-4 text-sm font-bold transition ${theme === id ? t.selected : t.unselected}`}><Icon name={ic} size={18} />{l}</button>
            ))}
          </div>
          <div className="mt-7"><SectionHead t={t} title="اطلاع‌رسانی" icon="bell" /></div>
          <div className={`divide-y ${t.divide}`}>
            {rows.map(([k, l, d]) => (
              <div key={k} className="flex items-center justify-between gap-4 py-3">
                <div><p className={`text-sm font-bold ${t.heading}`}>{l}</p><p className={`text-[11px] ${t.muted}`}>{d}</p></div>
                <Toggle t={t} label={l} checked={settings[k]} onChange={async (v) => {
                  if (k === "push" && v && "Notification" in window && Notification.permission !== "granted") {
                    const p = await Notification.requestPermission();
                    if (p !== "granted") return toast("اجازه اعلان مرورگر داده نشد", "error");
                  }
                  setSettings((s) => ({ ...s, [k]: v }));
                }} />
              </div>
            ))}
          </div>
        </Card>
        <div className="space-y-5">
          <Card t={t} as="form" onSubmit={changePw} className="space-y-4 p-5 sm:p-6" noValidate>
            <SectionHead t={t} title="تغییر رمز عبور" icon="lock" />
            {[["current", "رمز فعلی", "current-password"], ["next", "رمز جدید", "new-password"], ["repeat", "تکرار رمز جدید", "new-password"]].map(([k, l, ac]) => (
              <Field key={k} t={t} label={l} error={pwErr[k]}>
                <div className="relative">
                  <input dir="ltr" type={show ? "text" : "password"} autoComplete={ac} value={pw[k]} onChange={(e) => setPw({ ...pw, [k]: e.target.value })} className={`${inputCls(t, pwErr[k])} pl-12 text-left`} />
                  {k === "current" && <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "پنهان کردن رمز" : "نمایش رمز"} className={`absolute left-3 top-1/2 -translate-y-1/2 ${t.muted}`}><Icon name={show ? "eyeOff" : "eye"} size={18} /></button>}
                </div>
              </Field>
            ))}
            {pw.next && (
              <div>
                <div className="flex gap-1">{[1, 2, 3, 4, 5].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= strength ? (strength < 3 ? "bg-rose-500" : strength < 5 ? "bg-amber-400" : "bg-emerald-500") : "bg-zinc-500/25"}`} />)}</div>
                <p className={`mt-1 text-[11px] ${t.muted}`}>قدرت رمز: {["", "خیلی ضعیف", "ضعیف", "متوسط", "خوب", "عالی"][strength]}</p>
              </div>
            )}
            <Btn t={t} type="submit"><Icon name="shield" size={17} />تغییر رمز</Btn>
          </Card>
          <Card t={t} className="space-y-3 p-5 sm:p-6">
            <SectionHead t={t} title="حساب کاربری" icon="user" />
            <Btn t={t} variant="secondary" className="w-full justify-between" onClick={onLogout}>خروج از حساب<Icon name="logout" size={17} /></Btn>
            <Btn t={t} variant="danger" className="w-full justify-between" onClick={() => confirm({ title: "بازنشانی داده‌ها", text: "همه علاقه‌مندی‌ها، آگهی‌ها، پیام‌ها و تنظیمات ذخیره‌شده در این مرورگر پاک می‌شوند. ادامه می‌دهید؟", confirm: "پاک کردن همه", danger: true, onConfirm: onReset })}>
              پاک کردن داده‌های ذخیره‌شده<Icon name="trash" size={17} />
            </Btn>
          </Card>
        </div>
      </div>
    </>
  );
}

/* ================= Page ================= */
const VIEWS = NAV.map((n) => n.id);
const viewFromHash = () => {
  if (typeof window === "undefined") return "dashboard";
  const h = window.location.hash.replace("#", "");
  return VIEWS.includes(h) ? h : "dashboard";
};

export default function User() {
  const [theme, setTheme] = useTheme();
  const t = THEMES[theme];
  const [view, setView] = useState(viewFromHash);
  const [drawer, setDrawer] = useState(false);

  const [profile, setProfile] = usePersisted("profile", SEED.profile);
  const [favorites, setFavorites] = usePersisted("favorites", SEED.favorites);
  const [visits, setVisits] = usePersisted("visits", SEED.visits);
  const [history, setHistory] = usePersisted("history", SEED.history);
  const [searches, setSearches] = usePersisted("searches", SEED.searches);
  const [notifications, setNotifications] = usePersisted("notifications", SEED.notifications);
  const [conversations, setConversations] = usePersisted("conversations", SEED.conversations);
  const [listings, setListings] = usePersisted("listings", SEED.listings);
  const [settings, setSettings] = usePersisted("settings", SEED.settings);

  const [property, setProperty] = useState(null);
  const [booking, setBooking] = useState(null);
  const [tour, setTour] = useState(null);
  const [wizard, setWizard] = useState(null); // { editing }
  const [confirmState, setConfirm] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [chatId, setChatId] = useState(null);

  /* hash routing — browser back button works */
  useEffect(() => {
    const onHash = () => { setView(viewFromHash()); window.scrollTo({ top: 0 }); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const navigate = useCallback((v) => {
    if (v === "dashboard") history_replace("");
    else window.location.hash = v;
    setView(v);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const toast = useCallback((text, type = "success", action) => {
    const id = uid();
    setToasts((x) => [...x.slice(-2), { id, text, type, action }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), action ? 6000 : 3500);
  }, []);
  const dismiss = useCallback((id) => setToasts((x) => x.filter((y) => y.id !== id)), []);

  const notify = useCallback((n) => setNotifications((x) => [{ id: uid(), at: Date.now(), read: false, ...n }, ...x]), [setNotifications]);

  /* demo: approve pending listings after a few seconds */
  useEffect(() => {
    if (!DEMO_AUTO_APPROVE) return;
    const pending = listings.filter((l) => l.status === "pending");
    if (!pending.length) return;
    const id = setTimeout(() => {
      setListings((ls) => ls.map((l) => (l.status === "pending" ? { ...l, status: "active" } : l)));
      pending.forEach((l) => notify({ type: "success", title: "آگهی شما تأیید و منتشر شد", text: l.title, view: "listings" }));
      toast("آگهی شما تأیید و منتشر شد 🎉");
    }, 8000);
    return () => clearTimeout(id);
  }, [listings, setListings, notify, toast]);

  const allProperties = useMemo(() => [...PROPERTIES, ...listings.filter((l) => l.status === "active").map((l) => ({ ...l, mine: true }))], [listings]);
  const badges = {
    messages: conversations.reduce((s, c) => s + (c.unread || 0), 0),
    notifications: notifications.filter((n) => !n.read).length,
  };

  /* actions */
  const toggleFav = useCallback((id) => {
    setFavorites((f) => {
      const on = f.includes(id);
      toast(on ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد", "success",
        on ? { label: "بازگردانی", onClick: () => setFavorites((x) => (x.includes(id) ? x : [...x, id])) } : undefined);
      return on ? f.filter((x) => x !== id) : [...f, id];
    });
  }, [setFavorites, toast]);

  const openProperty = useCallback((p) => {
    setProperty(p);
    if (!p.mine && p.id !== "preview") setHistory((h) => [{ id: uid(), propertyId: p.id, at: Date.now() }, ...h.filter((x) => x.propertyId !== p.id)].slice(0, 50));
  }, [setHistory]);

  const submitVisit = ({ property: p, visit, at, note }) => {
    if (visit) {
      setVisits((vs) => vs.map((v) => (v.id === visit.id ? { ...v, at, note, status: "pending" } : v)));
      toast("زمان بازدید تغییر کرد و برای مشاور ارسال شد");
    } else {
      setVisits((vs) => [...vs, { id: uid(), propertyId: p.id, at, note, status: "pending" }]);
      notify({ type: "calendar", title: "درخواست بازدید ثبت شد", text: p.title, view: "visits" });
      toast("درخواست بازدید ثبت شد. مشاور به‌زودی تأیید می‌کند.");
    }
    setBooking(null); setProperty(null);
  };

  const messageAdvisor = (p) => {
    const advisor = p.advisor || "a1";
    let c = conversations.find((x) => x.propertyId === p.id);
    if (!c) {
      c = { id: uid(), advisor, propertyId: p.id, unread: 0, messages: [{ id: uid(), from: "them", text: `سلام! درباره «${p.title}» در خدمتم. سؤالی دارید؟`, at: Date.now() }] };
      setConversations((cs) => [c, ...cs]);
    }
    setProperty(null); setChatId(c.id); navigate("messages");
  };

  const saveListing = (l, isEdit) => {
    setListings((ls) => (isEdit ? ls.map((x) => (x.id === l.id ? l : x)) : [l, ...ls]));
    setWizard(null);
    navigate("listings");
    if (!isEdit) notify({ type: "home", title: "آگهی شما ثبت شد", text: `«${l.title}» در صف بررسی است.`, view: "listings" });
    toast(isEdit ? "تغییرات آگهی ذخیره شد" : "آگهی ثبت شد و پس از بررسی منتشر می‌شود");
  };

  const logout = () => setConfirm({
    title: "خروج از حساب", text: "آیا می‌خواهید از حساب کاربری خود خارج شوید؟", confirm: "خروج", danger: true,
    onConfirm: () => { try { localStorage.removeItem("khanehnegar-session"); } catch { /* ignore */ } window.location.href = HOME_PAGE; },
  });

  const resetAll = () => { localStorage.removeItem(STORE); localStorage.removeItem(DRAFT_KEY); window.location.reload(); };

  const openAdd = () => setWizard({ editing: null });

  const common = { t, listings, openProperty, favorites, toggleFav };
  let content;
  switch (view) {
    case "favorites": content = <FavoritesView {...common} />; break;
    case "listings":
      content = <MyListingsView {...common} onAdd={openAdd} onEdit={(l) => setWizard({ editing: l })}
        onDelete={(l) => setConfirm({ title: "حذف آگهی", text: `آگهی «${l.title}» برای همیشه حذف شود؟`, confirm: "حذف آگهی", danger: true, onConfirm: () => { setListings((x) => x.filter((y) => y.id !== l.id)); toast("آگهی حذف شد"); } })}
        onToggle={(l) => { setListings((x) => x.map((y) => (y.id === l.id ? { ...y, status: y.status === "paused" ? "active" : "paused" } : y))); toast(l.status === "paused" ? "آگهی دوباره فعال شد" : "آگهی متوقف شد و دیگر نمایش داده نمی‌شود"); }}
        onFeature={(l) => setConfirm({ title: "ویژه کردن آگهی", text: "آگهی ویژه به مدت ۷ روز در بالای نتایج و صفحه اصلی نمایش داده می‌شود.", confirm: "ویژه کن", onConfirm: () => { setListings((x) => x.map((y) => (y.id === l.id ? { ...y, featured: true } : y))); toast("آگهی شما ویژه شد ✨"); } })} />;
      break;
    case "visits":
      content = <VisitsView {...common} visits={visits}
        onReschedule={(v) => setBooking({ property: getProperty(v.propertyId, listings), visit: v })}
        onCancel={(v) => setConfirm({ title: "لغو بازدید", text: "این قرار بازدید لغو شود؟ مشاور مطلع خواهد شد.", confirm: "لغو بازدید", danger: true, onConfirm: () => { setVisits((x) => x.map((y) => (y.id === v.id ? { ...y, status: "cancelled" } : y))); toast("بازدید لغو شد"); } })} />;
      break;
    case "history":
      content = <HistoryView {...common} history={history} onRemove={(id) => setHistory((h) => h.filter((x) => x.id !== id))}
        onClear={() => setConfirm({ title: "پاک کردن تاریخچه", text: "همه تاریخچه بازدید شما پاک می‌شود.", confirm: "پاک کن", danger: true, onConfirm: () => setHistory([]) })} />;
      break;
    case "searches": content = <SavedSearchesView t={t} searches={searches} setSearches={setSearches} toast={toast} confirm={setConfirm} />; break;
    case "messages": content = <MessagesView {...common} conversations={conversations} setConversations={setConversations} activeId={chatId} setActiveId={setChatId} />; break;
    case "notifications": content = <NotificationsView t={t} notifications={notifications} setNotifications={setNotifications} onNavigate={navigate} />; break;
    case "profile": content = <ProfileView t={t} profile={profile} setProfile={setProfile} toast={toast} stats={[["آگهی", listings.length], ["علاقه‌مندی", favorites.length], ["بازدید", visits.length]]} />; break;
    case "settings": content = <SettingsView t={t} theme={theme} setTheme={setTheme} settings={settings} setSettings={setSettings} toast={toast} confirm={setConfirm} onLogout={logout} onReset={resetAll} />; break;
    default:
      content = <DashboardView {...common} profile={profile} visits={visits} history={history} conversations={conversations} notifications={notifications}
        rating={SEED.rating} onNavigate={navigate} onAdd={openAdd} onTour={setTour}
        onManageVisit={(v) => setBooking({ property: getProperty(v.propertyId, listings), visit: v })} />;
  }

  const navProps = { view, onNavigate: navigate, badges, profile, onLogout: logout, onAdd: openAdd };

  return (
    <div dir="rtl" className={`min-h-screen font-['Vazirmatn',system-ui,sans-serif] antialiased transition-colors duration-300 ${t.page}`}>
      <style>{css}</style>
      <a href="#un-main" className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[200] focus:rounded-xl focus:bg-[#e2b27a] focus:px-4 focus:py-2 focus:text-[#21170f]">پرش به محتوا</a>

      <Sidebar t={t} {...navProps} />
      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} t={t} {...navProps} />

      <div className="lg:pr-[248px]">
        <Topbar t={t} theme={theme} setTheme={setTheme} view={view} onNavigate={navigate} onMenu={() => setDrawer(true)}
          notifications={notifications} onReadNotif={(id) => setNotifications((x) => x.map((n) => (n.id === id ? { ...n, read: true } : n)))}
          onReadAll={() => setNotifications((x) => x.map((n) => ({ ...n, read: true })))}
          allProperties={allProperties} onOpenProperty={openProperty} />

        <main id="un-main" className="mx-auto max-w-[1400px] px-4 pb-32 pt-2 sm:px-5 lg:px-7 lg:pb-8">
          {view !== "dashboard" && (
            <nav aria-label="مسیر" className={`mb-3 flex items-center gap-1 text-xs ${t.muted}`}>
              <button type="button" onClick={() => navigate("dashboard")} className="hover:underline">داشبورد</button>
              <Icon name="chevronLeft" size={13} />
              <span className={t.body}>{VIEW_TITLES[view]}</span>
            </nav>
          )}
          <div key={view} className="un-rise">{content}</div>
        </main>
      </div>

      <BottomNav t={t} view={view} onNavigate={navigate} onAdd={openAdd} badges={badges} />

      <PropertyModal p={property} t={t} onClose={() => setProperty(null)} fav={property ? favorites.includes(property.id) : false}
        onFav={toggleFav} onBook={(p) => setBooking({ property: p })} onMessage={messageAdvisor} onTour={(p) => setTour(p)} toast={toast} />
      <BookVisitModal state={booking} onClose={() => setBooking(null)} onSubmit={submitVisit} t={t} />
      <TourModal property={tour} onClose={() => setTour(null)} t={t} />
      <ListingWizard open={!!wizard} editing={wizard?.editing} onClose={() => setWizard(null)} onSave={saveListing} profile={profile} t={t} theme={theme} toast={toast} />
      <Confirm state={confirmState} onClose={() => setConfirm(null)} t={t} />
      <Toasts items={toasts} onDismiss={dismiss} />
    </div>
  );
}

function history_replace(hash) {
  const url = window.location.pathname + window.location.search + (hash ? `#${hash}` : "");
  window.history.pushState(null, "", url);
}

/* ---------------- CSS Tailwind can't do cleanly ---------------- */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;600;700;800;900&display=swap');
@keyframes unRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes unFade{from{opacity:0}to{opacity:1}}
@keyframes unSheet{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
@keyframes unPop{from{opacity:0;transform:translateY(-6px) scale(.97)}to{opacity:1;transform:none}}
@keyframes unToast{from{opacity:0;transform:translateY(-14px) scale(.96)}to{opacity:1;transform:none}}
@keyframes unDot{0%,80%,100%{transform:scale(.6);opacity:.4}40%{transform:scale(1);opacity:1}}
.un-rise{animation:unRise .45s cubic-bezier(.2,.8,.2,1) both}
.un-fade{animation:unFade .2s ease both}
.un-sheet{animation:unSheet .32s cubic-bezier(.2,.8,.2,1) both}
.un-pop{animation:unPop .18s cubic-bezier(.2,.8,.2,1) both;transform-origin:top}
.un-toast{animation:unToast .3s cubic-bezier(.2,.8,.2,1) both}
.un-dot{animation:unDot 1.2s infinite ease-in-out}
@media(max-height:720px) and (min-width:1024px){.un-sidebar-promo,.un-sidebar-skyline{display:none!important}.un-sidebar{padding-top:.5rem;padding-bottom:.5rem}}
@media(max-height:620px) and (max-width:1023px){.un-mobile-drawer-profile{display:none!important}}
.leaflet-container{font-family:'Vazirmatn',system-ui,sans-serif;cursor:crosshair}
.un-map-dark .leaflet-tile-pane{filter:grayscale(.6) invert(1) brightness(.8) contrast(.9) hue-rotate(180deg)}
.un-map-light .leaflet-tile-pane{filter:saturate(.7)}
.leaflet-control-zoom a{border-radius:12px!important;margin:2px}
.leaflet-bar{border:none!important;box-shadow:0 6px 16px rgba(0,0,0,.2)!important}
select{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23a8977f' stroke-width='2'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:left 14px center;padding-left:38px!important}
::-webkit-scrollbar{width:8px;height:8px}::-webkit-scrollbar-thumb{background:rgba(160,130,100,.3);border-radius:8px}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;
